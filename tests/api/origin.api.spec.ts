import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { Project } from '../utils/project.ts';
import { lintProject } from '../utils/project.ts';

const PACKAGE = '@honeyglass/utils/ts';
const RULES = ['refusalthrow', 'tryawait', 'trycause', 'tryimport'];

// The first function loses the error of a helper and its `await`, the second is right for one.
const use = (callee: string) => `
declare const read: () => Promise<string>;
export const lost = () => {
  const { data, error } = ${callee}(read());
  return [data, error];
};
export const kept = async () => {
  const { data, error } = await ${callee}(read());
  if (error !== null) throw error;
  return data;
};
`;

const useInJs = (callee: string) => `
export const lost = read => {
  const { data, error } = ${callee}(read());
  return [data, error];
};
`;

const TAKEN = ['tryawait', 'trycause'];
const OWN = ['refusalthrow', 'tryimport'];
const NAMED = ['tryimport'];

const COPY = `export async function $try(work: unknown): Promise<{ data: unknown; error: Error | null }> {
  return { data: await work, error: null };
}
`;

const COPY_TYPES = `export declare function $try(work: unknown): Promise<{ data: unknown; error: Error | null }>;\n`;

const manifestOf = (name: string) => ({
  name,
  version: '1.0.0',
  type: 'module',
  exports: { types: './index.d.ts', default: './index.js' },
});

const SHARED = {
  'core/index.ts': `export { $try, trySync$, anyError } from '${PACKAGE}';
export { $try as attempt } from '${PACKAGE}';
export * as utils from '${PACKAGE}';
`,
  'core/try.ts': `export { $try } from '${PACKAGE}';\n`,
  'core/star.ts': `export * from '${PACKAGE}';\n`,
  'core/two.ts': `import { $try } from '${PACKAGE}';\nexport { $try };\nexport default $try;\n`,
  'core/back.ts': `import { attempt } from './index.ts';\nexport { attempt as $try };\n`,
  'core/common.cts': `import utils = require('${PACKAGE}');\nexport import $try = utils.$try;\n`,
  'lib/try.ts': `export { $try } from '${PACKAGE}';\n`,
  'chain/a.ts': `export { $try, step } from './b.ts';\n`,
  'chain/b.ts': `export * from './c.ts';\n`,
  'chain/c.ts': `import { $try } from '${PACKAGE}';\nexport { $try, $try as step };\n`,
};

const FOREIGN = {
  'node_modules/other-package/package.json': manifestOf('other-package'),
  'node_modules/other-package/index.d.ts': `${COPY_TYPES}export declare const attempt: typeof $try;\n`,
  'node_modules/hands-on/package.json': manifestOf('hands-on'),
  'node_modules/hands-on/index.d.ts': `export { $try } from '${PACKAGE}';\n`,
};

const COPIES = {
  'copy/copy.ts': COPY,
  'copy/hands.ts': `export { $try } from './copy.ts';\n`,
  'copy/star.ts': `export * from './copy.ts';\n`,
  'copy/swap.ts': `export { trySync$ as $try } from '${PACKAGE}';\n`,
};

type Case = { file: string; code: string; rules: string[] };

const CREATE_REQUIRE = `import module, { createRequire } from 'node:module';\n`;

const WAYS: Record<string, Case[]> = {
  'a helper straight from the package': [
    { file: 'a1.ts', code: `import { $try } from '${PACKAGE}';${use('$try')}`, rules: TAKEN },
    { file: 'a2.cts', code: `import { $try } from '${PACKAGE}';${use('$try')}`, rules: TAKEN },
    {
      file: 'a3.ts',
      code: `import { $try, trySync$, anyError } from '${PACKAGE}';\nexport const all = [$try, trySync$, anyError];`,
      rules: [],
    },
  ],
  'a helper renamed at the import': [
    {
      file: 'b1.ts',
      code: `import { $try as attempt } from '${PACKAGE}';${use('attempt')}`,
      rules: TAKEN,
    },
  ],
  'a helper an own file hands on, by a relative path': [
    './core/try.ts',
    './core/try.js',
    './core/star.ts',
    './core/two.ts',
  ].map((path, i) => ({
    file: `c${i}.ts`,
    code: `import { $try } from '${path}';${use('$try')}`,
    rules: TAKEN,
  })),
  'a helper an own file hands on, by an entry of imports': ['#core', '#try', '#parts/try.ts'].map(
    (path, i) => ({
      file: `d${i}.ts`,
      code: `import { $try } from '${path}';${use('$try')}`,
      rules: TAKEN,
    }),
  ),
  'a helper an own file hands on, by an alias of the tsconfig.json': [
    { file: 'e1.ts', code: `import { $try } from '$lib/try';${use('$try')}`, rules: TAKEN },
  ],
  'a helper handed on under another name': [
    { file: 'f1.ts', code: `import { attempt } from '#core';${use('attempt')}`, rules: TAKEN },
    { file: 'f2.ts', code: `import { attempt as $try } from '#core';${use('$try')}`, rules: TAKEN },
    { file: 'f3.ts', code: `import { $try } from './core/back.ts';${use('$try')}`, rules: TAKEN },
    { file: 'f4.ts', code: `import attempt from './core/two.ts';${use('attempt')}`, rules: TAKEN },
  ],
  'a helper handed on through several files': [
    { file: 'g1.ts', code: `import { $try } from './chain/a.ts';${use('$try')}`, rules: TAKEN },
    { file: 'g2.ts', code: `import { step } from './chain/a.ts';${use('step')}`, rules: TAKEN },
  ],
  'a helper of a require or an import()': [
    ...[PACKAGE, '#core', '$lib/try', './core/common.cts'].flatMap((path, i) => [
      {
        file: `h${i}.ts`,
        code: `const { $try } = await import('${path}');${use('$try')}`,
        rules: TAKEN,
      },
      {
        file: `i${i}.cts`,
        code: `const { $try: attempt } = require('${path}');${use('attempt')}`,
        rules: TAKEN,
      },
    ]),
    {
      file: 'j1.ts',
      code: `const $try = (await import('${PACKAGE}')).$try;${use('$try')}`,
      rules: TAKEN,
    },
    {
      file: 'j2.ts',
      code: `const { utils: { $try } } = await import('#core');${use('$try')}`,
      rules: TAKEN,
    },
    {
      file: 'j3.ts',
      code: `const path = '#core';\nconst { $try } = await import(path);${use('$try')}`,
      rules: TAKEN,
    },
    { file: 'j4.cts', code: use(`require('${PACKAGE}').$try`), rules: TAKEN },
    {
      file: 'j5.ts',
      code: `${CREATE_REQUIRE}const require = createRequire(import.meta.url);\nconst { $try } = require('${PACKAGE}');${use('$try')}`,
      rules: TAKEN,
    },
    {
      file: 'j6.ts',
      code: `${CREATE_REQUIRE}const require = module.createRequire(import.meta.url);\nconst { $try } = require('#core');${use('$try')}`,
      rules: TAKEN,
    },
    {
      file: 'j7.cts',
      code: `import utils = require('${PACKAGE}');\nimport $try = utils.$try;${use('$try')}`,
      rules: TAKEN,
    },
  ],
  'a helper on a namespace': [
    {
      file: 'k1.ts',
      code: `import * as utils from '${PACKAGE}';${use('utils.$try')}`,
      rules: TAKEN,
    },
    {
      file: 'k2.ts',
      code: `import * as utils from '${PACKAGE}';${use(`utils['$try']`)}`,
      rules: TAKEN,
    },
    { file: 'k3.ts', code: `import { utils } from '#core';${use('utils.$try')}`, rules: TAKEN },
    { file: 'k4.ts', code: `import * as core from '#core';${use('core.attempt')}`, rules: TAKEN },
    {
      file: 'k5.ts',
      code: `import * as core from '#core';${use('core.utils.$try')}`,
      rules: TAKEN,
    },
    {
      file: 'k6.ts',
      code: `const utils = await import('${PACKAGE}');${use('utils.$try')}`,
      rules: TAKEN,
    },
  ],
  'a copy in an own file': [
    ...['./copy/copy.ts', './copy/hands.ts', './copy/star.ts'].map((path, i) => ({
      file: `l${i}.ts`,
      code: `import { $try } from '${path}';${use('$try')}`,
      rules: OWN,
    })),
    {
      file: 'm1.ts',
      code: `import { $try as attempt } from './copy/copy.ts';${use('attempt')}`,
      rules: OWN,
    },
    {
      file: 'm2.ts',
      code: `const { $try } = await import('./copy/copy.ts');${use('$try')}`,
      rules: OWN,
    },
    {
      file: 'm3.cts',
      code: `const { $try } = require('./copy/copy.ts');${use('$try')}`,
      rules: OWN,
    },
    {
      file: 'm4.ts',
      code: `import type { $try } from './copy/copy.ts';\nexport type Run = typeof $try;`,
      rules: NAMED,
    },
  ],
  'a self-written value': [
    `export const $try = async (work: unknown) => work;`,
    `export function $try() {}`,
    `export const anyError = () => true;`,
    `export const trySync$ = (work: () => unknown) => work();`,
    `declare const $try: unknown;\nexport const run = $try;`,
    `const own = async (work: unknown) => work;\nexport { own as $try };`,
    `export const run = ($try: () => string) => $try();`,
    `import * as utils from '${PACKAGE}';\nexport const { $try } = utils;`,
    `import { $try as attempt } from '${PACKAGE}';\nexport const $try = attempt;`,
    `const require = (path: string) => ({ $try: path });\nexport const { $try } = require('#core');`,
    `export const load = (require: (path: string) => { $try: string }) => {\n  const { $try } = require('#core');\n  return $try;\n};`,
    `declare module '${PACKAGE}' {\n  export function $try(work: string): string;\n}\nexport {};`,
  ].map((code, i) => ({ file: `n${i}.ts`, code, rules: NAMED })),
  'another value of the package': [
    `import { parseJson as $try } from '${PACKAGE}';\nexport const run = $try;`,
    `import { trySync$ as $try } from '${PACKAGE}';\nexport const run = $try;`,
    `import { $try as trySync$ } from '${PACKAGE}';\nexport const run = trySync$;`,
    `import * as $try from '${PACKAGE}';\nexport const run = $try;`,
    `import { $try } from './copy/swap.ts';\nexport const run = $try;`,
    `export { parseJson as $try } from '${PACKAGE}';`,
    `export * as $try from '${PACKAGE}';`,
    `const { parseJson: $try } = await import('${PACKAGE}');\nexport const run = $try;`,
  ].map((code, i) => ({ file: `o${i}.ts`, code, rules: NAMED })),
  'a value of a foreign package': [
    { file: 'p1.ts', code: `import { $try } from 'other-package';${use('$try')}`, rules: OWN },
    {
      file: 'p2.ts',
      code: `import { attempt as $try } from 'other-package';${use('$try')}`,
      rules: OWN,
    },
    {
      file: 'p3.ts',
      code: `const { $try } = await import('other-package');${use('$try')}`,
      rules: OWN,
    },
    {
      file: 'p4.cts',
      code: `const { $try } = require('other-package');${use('$try')}`,
      rules: OWN,
    },
    { file: 'p5.ts', code: `export { $try } from 'other-package';`, rules: NAMED },
  ],
  'a helper a foreign package hands on': [
    { file: 'q1.ts', code: `import { $try } from 'hands-on';${use('$try')}`, rules: TAKEN },
  ],
  'a file that hands a helper on': Object.entries(SHARED).map(([file, code]) => ({
    file,
    code,
    rules: [],
  })),
  'a file without types, by the direct import alone': [
    { file: 'r1.mjs', code: `import { $try } from '${PACKAGE}';${useInJs('$try')}`, rules: TAKEN },
    {
      file: 'r2.mjs',
      code: `import { $try as attempt } from '${PACKAGE}';${useInJs('attempt')}`,
      rules: TAKEN,
    },
    {
      file: 'r3.cjs',
      code: `const { $try } = require('${PACKAGE}');\nexports.run = $try;`,
      rules: [],
    },
    {
      file: 'r4.mjs',
      code: `import { $try } from './core/try.ts';\nexport const run = $try;`,
      rules: NAMED,
    },
    {
      file: 'r5.mjs',
      code: `import { $try } from '#core';\nexport const run = $try;`,
      rules: NAMED,
    },
    { file: 'r6.mjs', code: `export { $try } from '${PACKAGE}';`, rules: NAMED },
    { file: 'r7.mjs', code: `import { $try } from '${PACKAGE}';\nexport { $try };`, rules: NAMED },
    { file: 'r8.mjs', code: `export const $try = () => 1;`, rules: NAMED },
  ],
};

const found = await lintProject(RULES, {
  manifest: {
    imports: { '#core': './core/index.ts', '#try': './core/try.ts', '#parts/*': './core/*' },
  },
  options: { paths: { '$lib/*': ['./lib/*.ts'] } },
  files: {
    ...FOREIGN,
    ...COPIES,
    ...Object.fromEntries(
      Object.values(WAYS).flatMap(cases => cases.map(({ file, code }) => [file, code])),
    ),
  },
});

const rulesIn = (findings: typeof found, file: string) => {
  const rules = findings.get(file)?.map(({ rule }) => rule);
  return rules === undefined ? 'not linted' : [...new Set(rules)].sort();
};

for (const [way, cases] of Object.entries(WAYS)) {
  it(`judges ${way}`, () => {
    assert.deepEqual(
      cases.map(({ file, code }) => ({ file, code, rules: rulesIn(found, file) })),
      cases,
    );
  });
}

const NAMED_ORIGINS = [
  { file: 'l0.ts', origin: 'copy/copy.ts:1' },
  { file: 'l2.ts', origin: 'copy/copy.ts:1' },
  { file: 'm3.cts', origin: 'copy/copy.ts:1' },
  { file: 'n0.ts', origin: 'n0.ts:1' },
  { file: 'n5.ts', origin: 'n5.ts:1' },
  { file: 'o1.ts', origin: "the helper 'trySync$' of that package" },
  { file: 'p5.ts', origin: 'node_modules/other-package/index.d.ts:1' },
];

for (const { file, origin } of NAMED_ORIGINS) {
  it(`names the origin '${origin}' in the message for ${file}`, () => {
    const messages = found
      .get(file)
      ?.flatMap(finding => (finding.rule === 'tryimport' ? [finding.message] : []));
    assert.ok(
      messages?.some(message => message.includes(`${origin}.`)),
      messages?.join('\n'),
    );
  });
}

const DIRECT = `import { $try } from '${PACKAGE}';${use('$try')}`;
const REQUIRED = `const { $try } = require('${PACKAGE}');${use('$try')}`;

/** `unresolved` holds the files whose message says that an import from the package gives no helper. */
type Setup = Project & { rules: Record<string, string[]>; unresolved?: Record<string, string> };

const NOWHERE = 'the compiler finds no declaration of it.';

const SETUPS: Record<string, Setup> = {
  'the package as a folder in node_modules': {
    utils: 'folder',
    files: { 'use.ts': DIRECT },
    rules: { 'use.ts': TAKEN },
  },
  'the package linked to a checkout': {
    utils: 'linked',
    files: { 'use.ts': DIRECT },
    rules: { 'use.ts': TAKEN },
  },
  'the package in a project that only requires it': {
    files: {
      'use.cts': REQUIRED,
      'other.cts': `const { parseJson: $try } = require('${PACKAGE}');\n$try;`,
    },
    rules: { 'use.cts': TAKEN, 'other.cts': NAMED },
  },
  'no package at all': {
    utils: 'missing',
    files: {
      'use.ts': DIRECT,
      'use.cts': REQUIRED,
      'core.ts': `export { $try } from '${PACKAGE}';`,
      'far.ts': `import { $try } from './core.ts';\nexport const run = $try;`,
    },
    rules: { 'use.ts': OWN, 'use.cts': OWN, 'core.ts': NAMED, 'far.ts': NAMED },
    unresolved: { 'use.ts': NOWHERE, 'use.cts': NOWHERE, 'core.ts': NOWHERE, 'far.ts': NOWHERE },
  },
  'a version of the package that lacks one of the names': {
    utils: 'missing',
    files: {
      'use.ts': DIRECT,
      'any.ts': `import { anyError } from '${PACKAGE}';\nexport const run = anyError;`,
      'node_modules/@honeyglass/utils/package.json': {
        ...manifestOf('@honeyglass/utils'),
        exports: { './ts': './index.d.ts' },
      },
      'node_modules/@honeyglass/utils/index.d.ts': COPY_TYPES,
    },
    rules: { 'use.ts': TAKEN, 'any.ts': NAMED },
    unresolved: { 'any.ts': NOWHERE },
  },
  'the package as any, by a declaration without a body': {
    utils: 'missing',
    files: { 'use.ts': DIRECT, 'types.d.ts': `declare module '${PACKAGE}';` },
    rules: { 'use.ts': OWN },
    unresolved: { 'use.ts': 'types.d.ts:1.' },
  },
  'the package as any, although it is installed': {
    files: { 'use.ts': DIRECT, 'types.d.ts': `declare module '${PACKAGE}';` },
    rules: { 'use.ts': OWN },
    unresolved: { 'use.ts': 'types.d.ts:1.' },
  },
  'the package only in the folder of the file that hands it on': {
    home: 'packages/core',
    files: {
      'packages/core/index.ts': `export { $try } from '${PACKAGE}';`,
      'packages/app/use.ts': `import { $try } from '../core/index.ts';${use('$try')}`,
    },
    rules: { 'packages/core/index.ts': [], 'packages/app/use.ts': OWN },
    unresolved: { 'packages/app/use.ts': 'dist/ts/try-catch/api.d.ts:' },
  },
  'the package declared by hand': {
    files: {
      'use.ts': DIRECT,
      'types.d.ts': `declare module '${PACKAGE}' {\n  export function $try(work: unknown): Promise<{ data: unknown; error: Error | null }>;\n}`,
    },
    rules: { 'use.ts': OWN },
    unresolved: { 'use.ts': 'types.d.ts:2.' },
  },
  'a name another file declares for all': {
    files: {
      'use.ts': `export const run = $try;`,
      'types.ts': `declare global {\n  var trySync$: unknown;\n}\nexport {};`,
      'sync.ts': `export const run = trySync$;`,
      'handed.ts': `export type { trySync$ };`,
      'gone.ts': `export type Run = $try;`,
    },
    rules: { 'use.ts': NAMED, 'sync.ts': NAMED, 'handed.ts': NAMED, 'gone.ts': NAMED },
  },
  'a type another file declares for all': {
    files: {
      'types.ts': `declare global {\n  interface anyError { message: string }\n  type trySync$ = string;\n}\nexport {};`,
      'interface.ts': `export const read = (error: anyError) => error.message;`,
      'alias.ts': `export const name: trySync$ = 'read';`,
    },
    rules: { 'types.ts': [], 'interface.ts': [], 'alias.ts': [] },
  },
  'an own file that paths gives the name of the package': {
    options: { paths: { [PACKAGE]: ['./own.ts'] } },
    files: { 'use.ts': DIRECT, 'use.cts': REQUIRED, 'own.ts': COPY },
    rules: { 'use.ts': OWN, 'use.cts': OWN },
    unresolved: { 'use.ts': 'own.ts:1.', 'use.cts': 'own.ts:1.' },
  },
  'a copy in a foreign package that paths gives the name of the package': {
    options: { paths: { [PACKAGE]: ['./node_modules/other-package/index.d.ts'] } },
    files: { 'use.ts': DIRECT, 'node_modules/other-package/index.d.ts': COPY_TYPES },
    rules: { 'use.ts': OWN },
    unresolved: { 'use.ts': 'node_modules/other-package/index.d.ts:1.' },
  },
  'a copy that baseUrl gives the name of the package': {
    options: {
      module: 'esnext',
      moduleResolution: 'bundler',
      baseUrl: './node_modules/other-package',
      ignoreDeprecations: '6.0',
    },
    files: {
      'use.ts': DIRECT,
      'node_modules/other-package/@honeyglass/utils/ts.d.ts': COPY_TYPES,
    },
    rules: { 'use.ts': OWN },
    unresolved: { 'use.ts': 'node_modules/other-package/@honeyglass/utils/ts.d.ts:1.' },
  },
  'an own folder with the manifest of the package': {
    files: {
      'use.ts': `import { $try } from './core/try.ts';${use('$try')}`,
      'core/try.ts': COPY,
      'core/self.ts': `export { $try } from '${PACKAGE}';`,
      'core/package.json': {
        name: '@honeyglass/utils',
        type: 'module',
        exports: { './ts': './try.ts' },
      },
    },
    rules: { 'use.ts': OWN, 'core/self.ts': NAMED },
    unresolved: { 'core/self.ts': 'core/try.ts:1.' },
  },
  'a foreign package with a forged copy of the package inside': {
    files: {
      'use.ts': `import { $try } from 'other-package';${use('$try')}`,
      'node_modules/other-package/package.json': manifestOf('other-package'),
      'node_modules/other-package/index.d.ts': `export { $try } from './utils/index.d.ts';`,
      'node_modules/other-package/utils/package.json': {
        ...manifestOf('@honeyglass/utils'),
        exports: { './ts': './index.d.ts' },
      },
      'node_modules/other-package/utils/index.d.ts': COPY_TYPES,
    },
    rules: { 'use.ts': OWN },
  },
};

const messageIn = (findings: typeof found, file: string) =>
  findings.get(file)?.find(({ messageId }) => messageId === 'unresolved')?.message;

for (const [name, { rules, unresolved = {}, ...project }] of Object.entries(SETUPS)) {
  it(`judges a helper by its origin with ${name}`, async () => {
    const findings = await lintProject(RULES, project);
    const answers = Object.keys(rules).map(file => [file, rulesIn(findings, file)]);
    assert.deepEqual(Object.fromEntries(answers), rules);
    const named = Object.keys(rules).filter(file => messageIn(findings, file) !== undefined);
    assert.deepEqual(named, Object.keys(unresolved));
    for (const [file, origin] of Object.entries(unresolved))
      assert.ok(messageIn(findings, file)?.includes(origin), messageIn(findings, file));
  });
}

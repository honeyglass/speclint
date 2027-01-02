import assert from 'node:assert/strict';
import { it } from 'node:test';
import { EXPORT_KEY } from '#core';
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

const TAKEN = ['tryawait', 'trycause'];
const RENAMED = ['tryawait', 'trycause', 'tryimport'];
const OWN = ['refusalthrow', 'tryimport'];
const NAMED = ['tryimport'];
// No rule sees the helper: `refusalthrow` takes the error for one of no helper.
const UNSEEN = ['refusalthrow'];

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
  'core/named.ts': `export { $try as default } from '${PACKAGE}';\n`,
  'core/rich.ts': `export { $try } from '${PACKAGE}';
export const __own = 1;
export const größe = 1;
export default __own;
declare global {
  interface Rich { size: number }
}
`,
  'core/back.ts': `import { attempt } from './index.ts';\nexport { attempt as $try };\n`,
  'commonjs/common.ts': `export { $try } from '${PACKAGE}';\n`,
  'lib/try.ts': `export { $try } from '${PACKAGE}';\n`,
  'chain/a.ts': `export { $try, step } from './b.ts';\n`,
  'chain/b.ts': `export * from './c.ts';\n`,
  'chain/c.ts': `import { $try } from '${PACKAGE}';\nexport { $try, $try as step };\n`,
};

/** Those of SHARED that hand a helper on without `from`, or under another name. */
const HANDED_OTHERWISE = new Set([
  'core/index.ts',
  'core/two.ts',
  'core/named.ts',
  'core/back.ts',
  'chain/c.ts',
]);

const FOREIGN = {
  'declared.d.ts': `declare module 'declared' {\n  export { $try } from '${PACKAGE}';\n}\n`,
  'node_modules/other-package/package.json': manifestOf('other-package'),
  'node_modules/other-package/index.d.ts': `${COPY_TYPES}export declare const attempt: typeof $try;\n`,
  'node_modules/hands-on/package.json': manifestOf('hands-on'),
  'node_modules/hands-on/index.d.ts': `export { $try, $try as attempt } from '${PACKAGE}';\n`,
};

const COPIES = {
  'copy/copy.ts': COPY,
  'copy/hands.ts': `export { $try } from './copy.ts';\n`,
  'copy/star.ts': `export * from './copy.ts';\n`,
  'copy/swap.ts': `export { trySync$ as $try } from '${PACKAGE}';\n`,
};

const REQUIRED = `import utils = require('${PACKAGE}');\n`;
const NAMESPACE = `import * as utils from '${PACKAGE}';\n`;
const COPIED = `import * as utils from '../copy/copy.ts';\n`;

const KEYS = `enum Step { Try = '$try', Sync = 'trySync$' }
const names = { run: '$try', text: 'try' as string } as const;
const key = '$try' as const;
const text: string = '$try';
const plain = '$try';
declare const step: Step;
declare const isOpen: boolean;
`;

/** Files that hand a helper on by a link that is no import or export of an ES module. */
const LINKS: Record<string, string> = {
  'link/alias.ts': `${REQUIRED}export import attempt = utils.$try;\n`,
  'link/alias.mts': `${REQUIRED}export import attempt = utils.$try;\n`,
  'link/alias.cts': `${REQUIRED}export import attempt = utils.$try;\n`,
  'link/member.ts': `${NAMESPACE}export import attempt = utils.$try;\n`,
  'link/kept.ts': `${REQUIRED}export { utils };\n`,
  'link/default.ts': `${REQUIRED}export default utils.$try;\n`,
  'link/equals.cts': `${REQUIRED}export = utils;\n`,
  'link/merged.cts': `namespace tools {\n  export const $try = 1;\n}\nexport = tools;\n`,
  'link/star.ts': `export * from './equals.cts';\nexport * from './merged.cts';\n`,
  'link/space.ts': `import { $try } from '${PACKAGE}';\nexport declare namespace tools {\n  export { $try };\n}\n`,
  'link/bare.ts': `import { $try } from '${PACKAGE}';\nexport default $try;\n`,
  'link/text.ts': `export { $try } from '${PACKAGE}';\nconst run = 1;\nexport { run as 'a-b' };\n`,
};

const CIRCLES = {
  'circle/a.ts': `export { $try } from './b.ts';\n`,
  'circle/b.ts': `export { $try } from './a.ts';\n`,
  'circle/star.ts': `export * from './back.ts';\n`,
  'circle/back.ts': `export * from './star.ts';\nexport { $try } from '${PACKAGE}';\n`,
};

type Case = { file: string; code: string; rules: string[] };

/** The ways to a `require`: the file, what it writes before the call, and the function it calls. */
const LOADERS = [
  { folder: 'commonjs', file: 'global.ts', before: '', load: 'require' },
  { folder: 'esm', file: 'global.ts', before: '', load: 'require' },
  {
    folder: 'esm',
    file: 'const.mts',
    before: `import { createRequire } from 'node:module';\nconst require = createRequire(import.meta.url);\n`,
    load: 'require',
  },
  {
    folder: 'esm',
    file: 'let.ts',
    before: `import module from 'node:module';\nlet load = module.createRequire(import.meta.url);\n`,
    load: 'load',
  },
  {
    folder: 'commonjs',
    file: 'var.ts',
    before: `import { createRequire as create } from 'node:module';\nvar load = create(__filename);\n`,
    load: 'load',
  },
  { folder: 'commonjs', file: 'module.ts', before: '', load: 'module.require' },
  {
    folder: 'esm',
    file: 'own.ts',
    before: `const require = (path: string): any => path;\n`,
    load: 'require',
  },
];

const WAYS: Record<string, Case[]> = {
  'a helper straight from the package': [
    { file: 'a1.ts', code: `import { $try } from '${PACKAGE}';${use('$try')}`, rules: TAKEN },
    {
      file: 'commonjs/a2.ts',
      code: `import { $try } from '${PACKAGE}';${use('$try')}`,
      rules: TAKEN,
    },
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
      rules: RENAMED,
    },
  ],
  'a helper an own file hands on, by a relative path': [
    './core/try.ts',
    './core/try.js',
    './core/star.ts',
    './core/two.ts',
    './core/rich.ts',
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
    {
      file: 'f2.ts',
      code: `import { attempt as $try } from '#core';${use('$try')}`,
      rules: RENAMED,
    },
    { file: 'f3.ts', code: `import { $try } from './core/back.ts';${use('$try')}`, rules: TAKEN },
    {
      file: 'f4.ts',
      code: `import attempt from './core/named.ts';${use('attempt')}`,
      rules: TAKEN,
    },
    {
      file: 'f5.ts',
      code: `import $try from './core/named.ts';${use('$try')}`,
      rules: RENAMED,
    },
    {
      file: 'f6.ts',
      code: `const { attempt } = await import('#core');${use('attempt')}`,
      rules: TAKEN,
    },
  ],
  'a helper handed on through several files': [
    { file: 'g1.ts', code: `import { $try } from './chain/a.ts';${use('$try')}`, rules: TAKEN },
    { file: 'g2.ts', code: `import { step } from './chain/a.ts';${use('step')}`, rules: TAKEN },
  ],
  'a helper of an import()': [
    ...[PACKAGE, '#core', '$lib/try', './commonjs/common.ts'].flatMap((path, i) => [
      {
        file: `h${i}.ts`,
        code: `const { $try } = await import('${path}');${use('$try')}`,
        rules: TAKEN,
      },
      {
        file: `i${i}.mts`,
        code: `const { $try: attempt } = await import('${path}');${use('attempt')}`,
        rules: OWN,
      },
    ]),
    {
      file: 'j1.ts',
      code: `const attempt = (await import('${PACKAGE}')).$try;${use('attempt')}`,
      rules: OWN,
    },
    {
      file: 'j5.ts',
      code: `export const load = async () => {
  const { $try } = await import('${PACKAGE}');
  const { data } = $try(1);
  return data;
};`,
      rules: TAKEN,
    },
    {
      file: 'j2.ts',
      code: `const { utils: { $try } } = await import('#core');${use('$try')}`,
      rules: OWN,
    },
    { file: 'j4.ts', code: use(`(await import('${PACKAGE}')).$try`), rules: OWN },
    {
      file: 'j6.ts',
      code: `export const { $try } = await import('${PACKAGE}');${use('$try')}`,
      rules: OWN,
    },
  ],
  'an import() with brackets around it': [
    `const { $try } = (await import('${PACKAGE}'));${use('$try')}`,
    `const { $try } = await (import('${PACKAGE}'));${use('$try')}`,
  ].map((code, i) => ({ file: `brackets${i}.ts`, code, rules: OWN })),
  'an import() of a module that only a declaration names': [
    { file: 'declared.ts', code: `const { $try } = await import('declared');`, rules: NAMED },
  ],
  'a helper under another name that a member or a pattern reads': [
    `import * as core from '#core';${use('core.attempt')}`,
    `import * as core from '#core';\nconst key = 'attempt';${use('core[key]')}`,
    use(`(await import('#core')).attempt`),
    `const { attempt: run } = await import('#core');${use('run')}`,
  ].map((code, i) => ({ file: `unseen${i}.ts`, code, rules: UNSEEN })),
  'an import() that a declaration without const holds': [
    ...['let', 'var', 'using', 'await using'].map((kind, i) => ({
      file: `held${i}.ts`,
      code: `${kind} utils = await import('${PACKAGE}');${use('utils.$try')}`,
      rules: OWN,
    })),
    ...['let', 'var'].flatMap(kind => [
      {
        file: `${kind}/name.ts`,
        code: `${kind} { $try } = await import('${PACKAGE}');${use('$try')}`,
        rules: OWN,
      },
      {
        file: `${kind}/renamed.ts`,
        code: `${kind} { $try: attempt } = await import('${PACKAGE}');${use('attempt')}`,
        rules: OWN,
      },
      {
        file: `${kind}/handed.ts`,
        code: `${kind} { attempt } = await import('#core');\nexport { attempt as $try };`,
        rules: NAMED,
      },
      {
        file: `${kind}/space.ts`,
        code: `${NAMESPACE}${kind} { $try: attempt } = utils;\nexport { attempt };`,
        rules: NAMED,
      },
    ]),
    {
      file: 'let/key.ts',
      code: `for (const { $try: attempt } = await import('${PACKAGE}'); ; ) await attempt(1);`,
      rules: NAMED,
    },
    {
      file: 'let/loop.ts',
      code: `for (const utils of [await import('${PACKAGE}')]) await utils.$try(1);`,
      rules: NAMED,
    },
    {
      file: 'let/head.ts',
      code: `for (const utils = await import('${PACKAGE}'); ; ) await utils.$try(1);`,
      rules: NAMED,
    },
  ],
  'a pattern that holds more than names and patterns of objects': [
    { code: `const { $try = copy } = await import('${PACKAGE}');${use('$try')}`, rules: OWN },
    {
      code: `const { $try: attempt = copy } = await import('${PACKAGE}');${use('attempt')}`,
      rules: OWN,
    },
    {
      code: `const { attempt = copy } = await import('#core');\nexport { attempt as $try };`,
      rules: NAMED,
    },
    { code: `const { utils = copy } = await import('#core');${use('utils.$try')}`, rules: OWN },
    {
      code: `const { utils: { $try } = copy } = await import('#core');${use('$try')}`,
      rules: OWN,
    },
    {
      code: `const { utils: { $try: attempt } = copy } = await import('#core');\nexport { attempt };`,
      rules: NAMED,
    },
    {
      code: `${NAMESPACE}const { $try: attempt = copy } = utils;\nexport { attempt };`,
      rules: NAMED,
    },
    { code: `const { ...utils } = await import('${PACKAGE}');${use('utils.$try')}`, rules: OWN },
    { code: `const [utils] = await import('${PACKAGE}');${use('utils.$try')}`, rules: OWN },
    {
      code: `const { $try: [attempt] } = await import('${PACKAGE}');\nexport { attempt };`,
      rules: NAMED,
    },
  ].map(({ code, rules }, i) => ({
    file: `parts${i}.ts`,
    code: `declare const copy: any;\n${code}`,
    rules,
  })),
  'a key in brackets that leads to the name': [
    `'$try'`,
    '`$try`',
    'plain',
    'text',
    `'$try' as const`,
    `'$try' as '$try'`,
    `names.text as '$try'`,
    `'$try' satisfies string`,
    `'$try'!`,
    'key',
    'step',
    'Step.Try',
    'names.run',
    `isOpen ? '$try' : 'parseJson'`,
  ].flatMap((key, i) => [
    { file: `key${i}/real.ts`, code: `${NAMESPACE}${KEYS}${use(`utils[${key}]`)}`, rules: OWN },
    { file: `key${i}/copy.ts`, code: `${COPIED}${KEYS}${use(`utils[${key}]`)}`, rules: OWN },
    {
      file: `key${i}/pattern.ts`,
      code: `${KEYS}const { [${key}]: attempt } = await import('${PACKAGE}');${use('attempt')}`,
      rules: OWN,
    },
    {
      file: `key${i}/own.ts`,
      code: `${KEYS}export const own = { [${key}]: 1 };`,
      rules: NAMED,
    },
    {
      file: `key${i}/class.ts`,
      code: `${KEYS}export class Own { [${key}]() {} }`,
      rules: NAMED,
    },
  ]),
  'a key in brackets on the way to the name': [
    `import * as core from '#core';${use(`core['utils'].$try`)}`,
    `import * as core from '#core';\nconst key = 'utils';${use('core[key].$try')}`,
  ].map((code, i) => ({ file: `way${i}.ts`, code, rules: OWN })),
  'a key in brackets whose type names no text': [
    {
      file: 'open/string.ts',
      code: `${COPIED}${KEYS}${use('utils[names.text]')}`,
      rules: UNSEEN,
    },
  ],
  'an import() without await': [
    `const { $try } = import('${PACKAGE}');\nexport const run = $try;`,
    `export const run = import('${PACKAGE}').$try;`,
    `const utils = import('${PACKAGE}');\nexport const run = (await utils).$try;`,
  ].map((code, i) => ({ file: `pending${i}.ts`, code, rules: NAMED })),
  'an import = require() and an alias, also of the package itself': [
    ...[
      { folder: 'equals', ending: 'ts' },
      { folder: 'equals', ending: 'mts' },
      { folder: 'commonjs', ending: 'ts' },
    ].flatMap(({ folder, ending }) => [
      { file: `${folder}/member.${ending}`, code: `${REQUIRED}${use('utils.$try')}`, rules: OWN },
      {
        file: `${folder}/key.${ending}`,
        code: `${REQUIRED}const { $try: attempt } = utils;${use('attempt')}`,
        rules: OWN,
      },
      {
        file: `${folder}/alias.${ending}`,
        code: `${REQUIRED}import $try = utils.$try;${use('$try')}`,
        rules: OWN,
      },
    ]),
    {
      file: 'commonjs/renamed.ts',
      code: `import tools = require('../core/index.ts');${use('tools.attempt')}`,
      rules: ['refusalthrow'],
    },
    {
      file: 'equals/namespace.ts',
      code: `${NAMESPACE}import $try = utils.$try;${use('$try')}`,
      rules: OWN,
    },
  ],
  'a helper a file hands on by such a link': [
    ...['alias.ts', 'alias.mts', 'alias.cts', 'member.ts'].flatMap((path, i) => [
      {
        file: `handed/called${i}.ts`,
        code: `import { attempt } from '../link/${path}';${use('attempt')}`,
        rules: ['refusalthrow'],
      },
      {
        file: `handed/named${i}.ts`,
        code: `import { attempt as $try } from '../link/${path}';${use('$try')}`,
        rules: OWN,
      },
    ]),
    {
      file: 'handed/kept.ts',
      code: `import { utils } from '../link/kept.ts';${use('utils.$try')}`,
      rules: OWN,
    },
    {
      file: 'handed/default.ts',
      code: `import $try from '../link/default.ts';${use('$try')}`,
      rules: OWN,
    },
    {
      file: 'handed/bare.ts',
      code: `import $try from '../link/bare.ts';${use('$try')}`,
      rules: OWN,
    },
    {
      file: 'handed/text.ts',
      code: `import { $try } from '../link/text.ts';${use('$try')}`,
      rules: OWN,
    },
    {
      file: 'handed/merged.ts',
      code: `import { $try as attempt } from '${PACKAGE}';\ninterface attempt { size: number }${use('attempt')}`,
      rules: OWN,
    },
    {
      file: 'handed/beside.ts',
      code: `interface $try { size: number }\nconst { $try } = await import('${PACKAGE}');${use('$try')}`,
      rules: OWN,
    },
    {
      file: 'handed/space.ts',
      code: `import { tools } from '../link/space.ts';${use('tools.$try')}`,
      rules: OWN,
    },
    {
      file: 'handed/equals.ts',
      code: `import { $try } from '../link/equals.cts';${use('$try')}`,
      rules: OWN,
    },
    {
      file: 'handed/equalsstar.ts',
      code: `import { $try } from '../link/star.ts';${use('$try')}`,
      rules: OWN,
    },
    {
      file: 'commonjs/equalsspace.ts',
      code: `import * as all from '../link/equals.cts';${use('all.$try')}`,
      rules: OWN,
    },
    {
      file: 'handed/equalsload.ts',
      code: `const { $try } = await import('../link/equals.cts');${use('$try')}`,
      rules: OWN,
    },
  ],
  'a name that files hand on in a circle': [
    { file: 'round1.ts', code: `export { $try } from './circle/a.ts';`, rules: NAMED },
    {
      file: 'round2.ts',
      code: `import { $try } from './circle/star.ts';${use('$try')}`,
      rules: TAKEN,
    },
  ],
  'a helper of a require(), also of the package itself': LOADERS.flatMap(
    ({ folder, file, before, load }) => {
      const call = `${load}('${PACKAGE}')`;
      return [
        { form: 'pattern', code: `const { $try } = ${call};${use('$try')}` },
        { form: 'renamed', code: `const { $try: attempt } = ${call};${use('attempt')}` },
        { form: 'kept', code: `const utils = ${call};${use('utils.$try')}` },
        { form: 'called', code: use(`${call}.$try`) },
      ].map(({ form, code }) => ({
        file: `${folder}/${form}/${file}`,
        code: `${before}${code}`,
        rules: OWN,
      }));
    },
  ),
  'an import() of a path the compiler does not read': [
    {
      file: 'path.ts',
      code: `const path = '#core';\nconst { $try } = await import(path);${use('$try')}`,
      rules: OWN,
    },
    {
      file: 'namespace.ts',
      code: `import * as utils from '${PACKAGE}';\nconst { $try } = await import(utils);${use('$try')}`,
      rules: OWN,
    },
  ],
  'a helper on a namespace': [
    `import * as utils from '${PACKAGE}';${use('utils.$try')}`,
    `import { utils } from '#core';${use('utils.$try')}`,
    `import * as core from '#core';${use('core.utils.$try')}`,
    `const utils = await import('${PACKAGE}');${use('utils.$try')}`,
  ].map((code, i) => ({ file: `space${i}.ts`, code, rules: OWN })),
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
      file: 'm3.ts',
      code: `import type { $try } from './copy/copy.ts';\nexport type Run = typeof $try;`,
      rules: NAMED,
    },
    {
      file: 'm4.ts',
      code: `import * as copies from './copy/copy.ts';${use('copies.$try')}`,
      rules: OWN,
    },
    { file: 'm5.ts', code: use(`(await import('./copy/copy.ts')).$try`), rules: OWN },
  ],
  'a helper that the code hands around': [
    `const tools = {\n  $try: async (work: unknown) => work,\n};\nexport const run = tools.$try(1);`,
    `import type * as utils from '${PACKAGE}';\nexport const run = (tools: typeof utils) => tools.$try(1);`,
    `import * as utils from '${PACKAGE}';\nconst tools = utils;\nexport const run = tools.$try(1);`,
  ].map((code, i) => ({ file: `around${i}.ts`, code, rules: NAMED })),
  'a name in JSX': [
    { code: `import * as copies from './copy/copy.ts';\nexport const view = <copies.$try />;` },
    { code: `import * as utils from '${PACKAGE}';\nexport const view = <utils.$try />;` },
    { code: `import { $try } from '${PACKAGE}';\nexport const view = <$try />;` },
    { code: `export const view = <a $try="open" />;` },
  ].map(({ code }, i) => ({ file: `view${i}.tsx`, code, rules: NAMED })),
  'a use in JSX of a name that an import gives': [
    {
      file: 'view.tsx',
      code: `import { $try } from '${PACKAGE}';\nexport const view = <a run={$try} {...$try} />;`,
      rules: [],
    },
  ],
  'a file that hands a helper on by an alias': ['alias.ts', 'alias.mts', 'member.ts'].map(path => ({
    file: `link/${path}`,
    code: LINKS[`link/${path}`] ?? '',
    rules: NAMED,
  })),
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
    `export { undefined as $try, globalThis as anyError };`,
    `import text from './text.json' with { $try: 'json' };\nexport { text };`,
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
    { file: 'p4.ts', code: `export { $try } from 'other-package';`, rules: NAMED },
  ],
  'a helper a foreign package hands on': [
    { file: 'q1.ts', code: `import { $try } from 'hands-on';${use('$try')}`, rules: TAKEN },
    { file: 'q2.ts', code: `import { attempt } from 'hands-on';${use('attempt')}`, rules: TAKEN },
  ],
  'a file that hands a helper on': Object.entries(SHARED).map(([file, code]) => ({
    file,
    code,
    rules: HANDED_OTHERWISE.has(file) ? NAMED : [],
  })),
};

const found = await lintProject(RULES, {
  manifest: {
    imports: { '#core': './core/index.ts', '#try': './core/try.ts', '#parts/*': './core/*' },
  },
  options: { paths: { '$lib/*': ['./lib/*.ts'] } },
  files: {
    ...FOREIGN,
    ...COPIES,
    ...LINKS,
    ...CIRCLES,
    'commonjs/package.json': { type: 'commonjs' },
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
  { file: 'm2.ts', origin: 'copy/copy.ts:1' },
  { file: 'b1.ts', origin: 'b1.ts:1' },
  { file: 'space0.ts', origin: 'space0.ts:4' },
  { file: 'n0.ts', origin: 'n0.ts:1' },
  { file: 'n5.ts', origin: 'n5.ts:2' },
  { file: 'o4.ts', origin: "the helper 'trySync$' of that package" },
  { file: 'p4.ts', origin: 'node_modules/other-package/index.d.ts:1' },
  { file: 'commonjs/pattern/global.ts', origin: 'commonjs/pattern/global.ts:1' },
  { file: 'handed/text.ts', origin: 'handed/text.ts:1' },
  { file: 'view1.tsx', origin: 'view1.tsx:2' },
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

/** `unresolved` holds the files whose message says that an import from the package gives no helper. */
type Setup = Project & { rules: Record<string, string[]>; unresolved?: Record<string, string> };

const NOWHERE = 'the compiler finds no declaration of it.';

/** The package itself, as its repository holds it: the source, the build and the two projects. */
const OWN_PACKAGE = {
  utils: 'missing',
  manifest: {
    name: '@honeyglass/utils',
    exports: { './ts': { types: './dist/ts/index.d.ts', default: './dist/ts/index.js' } },
  },
  options: { rootDir: 'ts', outDir: 'dist/ts' },
  files: {
    'tests/tsconfig.json': {
      extends: '../tsconfig.json',
      compilerOptions: { rootDir: '..' },
      include: ['.'],
    },
    // For a file of no project typescript-eslint reloads every project, which takes seconds here.
    'dist/tsconfig.json': { extends: '../tsconfig.json', include: ['.'], exclude: [] },
    'ts/index.ts': `export { $try, trySync$ } from './api.ts';\n`,
    'ts/api.ts': `${COPY}export const trySync$ = (work: () => unknown) => work();\nexport const run = trySync$(() => $try(1));\n`,
    'ts/use.ts': `import { $try } from './index.ts';${use('$try')}`,
    'ts/name.ts': DIRECT,
    'tests/use.ts': DIRECT,
    'tests/load.ts': `const { $try } = await import('${PACKAGE}');${use('$try')}`,
    'dist/ts/index.d.ts': `export { $try, trySync$ } from './api.ts';\n`,
    'dist/ts/api.d.ts': `${COPY_TYPES}export declare const trySync$: (work: () => unknown) => unknown;\n`,
  },
} satisfies Project;

/** A folder with the manifest of the package, in a project with the `package.json` of each case. */
const folderBelow = (manifest: unknown): Project => ({
  files: {
    'package.json': manifest,
    'core/package.json': {
      name: '@honeyglass/utils',
      type: 'module',
      exports: { './ts': './try.ts' },
    },
    'core/try.ts': COPY,
    'core/self.ts': `export { $try } from '${PACKAGE}';`,
  },
});

const SETUPS: Record<string, Setup> = {
  'the package itself': {
    ...OWN_PACKAGE,
    // `refusalthrow` takes the error for one of no helper: only `tryimport` counts the own helper.
    rules: {
      'ts/index.ts': [],
      'ts/api.ts': [],
      'ts/use.ts': UNSEEN,
      'ts/name.ts': UNSEEN,
      'tests/use.ts': UNSEEN,
      'tests/load.ts': UNSEEN,
    },
  },
  'the package itself and what is no helper in it': {
    ...OWN_PACKAGE,
    files: {
      ...OWN_PACKAGE.files,
      'ts/value.ts': `export const $try = 1;`,
      'ts/copy.ts': COPY,
      'ts/taken.ts': `import { $try } from './copy.ts';\nexport const run = $try;`,
      'ts/space.ts': `import * as utils from './index.ts';\nexport const run = utils.$try(1);`,
      'ts/renamed.ts': `import { $try as attempt } from './index.ts';\nexport const run = attempt;`,
      'ts/swapped.ts': `import { trySync$ as $try } from './index.ts';\nexport const run = $try;`,
      'ts/any.ts': `export const anyError = () => true;`,
      'tests/source.ts': `import { $try } from '../ts/index.ts';\nexport const run = $try;`,
      'tests/copy.ts': COPY,
    },
    rules: {
      'ts/value.ts': NAMED,
      'ts/copy.ts': NAMED,
      'ts/taken.ts': NAMED,
      'ts/space.ts': NAMED,
      'ts/renamed.ts': NAMED,
      'ts/swapped.ts': NAMED,
      'ts/any.ts': NAMED,
      'tests/source.ts': NAMED,
      'tests/copy.ts': NAMED,
    },
  },
  'the package itself and a declaration that merges with the helper': {
    ...OWN_PACKAGE,
    files: {
      ...OWN_PACKAGE.files,
      'ts/more.ts': `declare module './api.ts' {\n  export function $try(work: string): string;\n}\nexport {};`,
    },
    rules: { 'ts/more.ts': NAMED, 'ts/api.ts': NAMED, 'ts/use.ts': UNSEEN },
  },
  'the package itself and a declaration that adds a helper it lacks': {
    ...OWN_PACKAGE,
    files: {
      ...OWN_PACKAGE.files,
      'ts/more.ts': `declare module '${PACKAGE}' {\n  export function anyError(): boolean;\n}\nexport {};`,
      'tests/more.ts': `declare module '${PACKAGE}' {\n  export const anyError: () => boolean;\n}\nexport {};`,
      'ts/taken.ts': `import { anyError } from './index.ts';\nexport const run = anyError;`,
      'tests/taken.ts': `import { anyError } from '${PACKAGE}';\nexport const run = anyError;`,
    },
    rules: {
      'ts/more.ts': NAMED,
      'tests/more.ts': NAMED,
      'ts/taken.ts': NAMED,
      'tests/taken.ts': NAMED,
    },
  },
  'the package itself and a declaration that hands on a value as a helper it lacks': {
    ...OWN_PACKAGE,
    files: {
      ...OWN_PACKAGE.files,
      'ts/more.ts': `const anyError = () => true;\ndeclare module '${PACKAGE}' {\n  export { anyError };\n}\nexport const run = anyError;`,
      'tests/more.ts': `const own = () => true;\ndeclare module '${PACKAGE}' {\n  export { own as anyError };\n}\nexport {};`,
      'ts/taken.ts': `import { anyError } from './index.ts';\nexport const run = anyError;`,
      'ts/handed.ts': `export { anyError } from '${PACKAGE}';`,
      'tests/taken.ts': `import { anyError } from '${PACKAGE}';\nexport const run = anyError;`,
    },
    rules: {
      'ts/more.ts': NAMED,
      'tests/more.ts': NAMED,
      'ts/taken.ts': NAMED,
      'ts/handed.ts': NAMED,
      'tests/taken.ts': NAMED,
    },
  },
  'the package itself and a declaration that gives a type of it a value': {
    ...OWN_PACKAGE,
    files: {
      ...OWN_PACKAGE.files,
      'ts/index.ts': `export { $try } from './api.ts';\nexport { anyError, trySync$ } from './types.ts';\n`,
      'ts/types.ts': `export interface anyError { message: string }\nexport interface trySync$ { message: string }\n`,
      'ts/more.ts': `const own = () => true;\ndeclare module './types.ts' {\n  export function anyError(): boolean;\n  export { own as trySync$ };\n}\nexport {};`,
      'ts/any.ts': `import { anyError } from './index.ts';\nexport const run = anyError;`,
      'ts/sync.ts': `import { trySync$ } from './index.ts';\nexport const run = trySync$;`,
    },
    rules: { 'ts/more.ts': NAMED, 'ts/any.ts': NAMED, 'ts/sync.ts': NAMED, 'ts/use.ts': UNSEEN },
  },
  'the package itself and a declaration that merges in the file of the helper': {
    ...OWN_PACKAGE,
    files: {
      ...OWN_PACKAGE.files,
      'ts/api.ts': `${COPY}export const trySync$ = (work: () => unknown) => work();\ndeclare module './api.ts' {\n  export function $try(work: string): string;\n}\n`,
    },
    rules: { 'ts/api.ts': NAMED },
  },
  'the package itself with helpers that are no function and no const': {
    ...OWN_PACKAGE,
    files: {
      ...OWN_PACKAGE.files,
      'ts/index.ts': `export { $try } from './let.ts';\nexport { trySync$ } from './class.ts';\nexport { anyError } from './pattern.ts';\n`,
      'ts/let.ts': `export let $try = 1;\n`,
      'ts/class.ts': `export class trySync$ {}\n`,
      'ts/pattern.ts': `export const [anyError] = [1];\n`,
    },
    rules: { 'ts/let.ts': NAMED, 'ts/class.ts': NAMED, 'ts/pattern.ts': NAMED },
  },
  'the files of the package under another name': {
    ...OWN_PACKAGE,
    manifest: { ...OWN_PACKAGE.manifest, name: 'other-utils' },
    rules: {
      'ts/index.ts': NAMED,
      'ts/api.ts': NAMED,
      'ts/use.ts': OWN,
      'ts/name.ts': OWN,
      'tests/use.ts': OWN,
      'tests/load.ts': OWN,
    },
    unresolved: {
      'ts/index.ts': 'ts/api.ts:1.',
      'ts/use.ts': 'ts/api.ts:1.',
      'ts/name.ts': NOWHERE,
      'tests/use.ts': NOWHERE,
      'tests/load.ts': NOWHERE,
    },
  },
  'the files of the package in a package named by its scope alone': {
    ...OWN_PACKAGE,
    manifest: {
      name: '@honeyglass',
      exports: { './utils/ts': OWN_PACKAGE.manifest.exports['./ts'] },
    },
    rules: { 'tests/use.ts': OWN },
    unresolved: { 'tests/use.ts': 'dist/ts/api.d.ts:1.' },
  },
  'a checkout of the package inside another one': {
    ...folderBelow({ name: '@honeyglass/utils', type: 'module' }),
    rules: { 'core/self.ts': [], 'core/try.ts': [] },
  },
  'a folder with the manifest of the package below a package.json without a name': {
    ...folderBelow({ type: 'module' }),
    rules: { 'core/self.ts': NAMED, 'core/try.ts': NAMED },
    unresolved: { 'core/self.ts': 'core/try.ts:1.' },
  },
  'a folder with the manifest of the package below a package.json that is no JSON': {
    ...folderBelow('{ "name": "@honeyglass/utils", "type" }'),
    rules: { 'core/self.ts': NAMED, 'core/try.ts': NAMED },
    unresolved: { 'core/self.ts': 'core/try.ts:1.' },
  },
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
    manifest: { type: 'commonjs' },
    files: { 'use.ts': `const { $try } = require('${PACKAGE}');${use('$try')}` },
    rules: { 'use.ts': OWN },
  },
  'no package at all': {
    utils: 'missing',
    files: {
      'use.ts': DIRECT,
      'core.ts': `export { $try } from '${PACKAGE}';`,
      'far.ts': `import { $try } from './core.ts';\nexport const run = $try;`,
    },
    rules: { 'use.ts': OWN, 'core.ts': NAMED, 'far.ts': NAMED },
    unresolved: { 'use.ts': NOWHERE, 'core.ts': NOWHERE, 'far.ts': NOWHERE },
  },
  'an installed package without type declarations': {
    utils: 'missing',
    files: {
      'use.ts': DIRECT,
      'node_modules/@honeyglass/utils/package.json': {
        ...manifestOf('@honeyglass/utils'),
        exports: { './ts': './index.js' },
      },
      'node_modules/@honeyglass/utils/index.js': `export const $try = async work => ({ data: await work, error: null });\n`,
    },
    rules: { 'use.ts': OWN },
    unresolved: { 'use.ts': NOWHERE },
  },
  'an installed package whose type declarations are no module': {
    utils: 'missing',
    files: {
      'use.ts': DIRECT,
      'node_modules/@honeyglass/utils/package.json': {
        ...manifestOf('@honeyglass/utils'),
        exports: { './ts': './index.d.ts' },
      },
      'node_modules/@honeyglass/utils/index.d.ts': `declare function trySync$(work: unknown): unknown;\n`,
    },
    rules: { 'use.ts': OWN },
    unresolved: { 'use.ts': NOWHERE },
  },
  'an installed package with types for CommonJS that no file imports': {
    utils: 'missing',
    files: {
      'use.ts': `import { $try } from './copy.ts';\nexport const run = $try;`,
      'copy.ts': COPY,
      'node_modules/@honeyglass/utils/package.json': {
        ...manifestOf('@honeyglass/utils'),
        exports: { './ts': './index.d.cts' },
      },
      'node_modules/@honeyglass/utils/index.d.cts': COPY_TYPES,
    },
    rules: { 'use.ts': NAMED },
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
      'inside.ts': `export type Run = typeof trySync$;`,
    },
    rules: { 'use.ts': NAMED, 'sync.ts': NAMED, 'handed.ts': NAMED, 'inside.ts': [] },
  },
  'a type another file declares for all': {
    files: {
      'types.ts': `declare global {\n  interface anyError { message: string }\n  type trySync$ = string;\n  interface Given { message: string }\n}\nexport {};`,
      'interface.ts': `export const read = (error: anyError) => error.message;`,
      'alias.ts': `export const name: trySync$ = 'read';`,
      'given.ts': `export type { Given as anyError };`,
    },
    rules: { 'types.ts': [], 'interface.ts': [], 'alias.ts': [], 'given.ts': [] },
  },
  'a value or a namespace another file declares for all': {
    files: {
      'types.ts': `declare global {\n  class Runner {}\n  enum Step { Open }\n  namespace Tools {\n    type Own = string;\n  }\n}\nexport {};`,
      'space.ts': `export { Tools as $try };`,
      'builtin.ts': `export { Error as anyError };`,
      'class.ts': `export { Runner as $try };`,
      'enum.ts': `export { Step as trySync$ };`,
    },
    rules: { 'space.ts': NAMED, 'builtin.ts': NAMED, 'class.ts': NAMED, 'enum.ts': NAMED },
  },
  'a type an export gives the name of a helper': {
    files: {
      'alias.ts': `type Own = string;\nexport type { Own as anyError };`,
      'interface.ts': `interface Own { message: string }\nexport { type Own as $try };`,
      'merged.ts': `interface Own { message: string }\nconst Own = 1;\nexport { Own as $try };`,
      'imported.ts': `import type { Own } from './types.ts';\nexport type { Own as anyError };`,
      'from.ts': `export type { Own as anyError } from './types.ts';`,
      'types.ts': `export type Own = string;`,
    },
    rules: {
      'alias.ts': [],
      'interface.ts': [],
      'merged.ts': NAMED,
      'imported.ts': NAMED,
      'from.ts': NAMED,
    },
  },
  'an own file that paths gives the name of the package': {
    options: { paths: { [PACKAGE]: ['./own.ts'] } },
    files: { 'use.ts': DIRECT, 'own.ts': COPY },
    rules: { 'use.ts': OWN },
    unresolved: { 'use.ts': 'own.ts:1.' },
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

it('takes no entry the compiler writes by itself for an export of a module', () => {
  const names = ['$try', 'default', 'größe', '___own'];
  const entries = ['__later', 'export=', 'a-b', '1st', ''];
  assert.deepEqual(
    [...names, ...entries].filter(key => EXPORT_KEY.test(key)),
    names,
  );
});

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

import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { Spec } from '#tester';
import { runSpec } from '#tester';
import { tryimport } from '#try';

const NAMES = ['$try', 'trySync$', 'anyError'];

const typed = {
  tsconfigRootDir: `${import.meta.dirname}/../..`,
  filename: 'tests/api/tryimport.sample.ts',
};

const VALID = [
  ...NAMES.map(name => `import { ${name} } from '@honeyglass/utils/ts';`),
  `import { $try, trySync$, anyError, RefusalError } from '@honeyglass/utils/ts';`,
  `import type { $try } from '@honeyglass/utils/ts';`,
  `import { type $try } from '@honeyglass/utils/ts';`,
  `export { $try } from '@honeyglass/utils/ts';`,
  `export { $try, trySync$, parseJson as read } from '@honeyglass/utils/ts';`,
  `export type { $try } from '@honeyglass/utils/ts';`,
  `import { $try } from '@honeyglass/utils/ts';\nconst run = $try;\nexport default $try;`,
  `const { $try } = await import('@honeyglass/utils/ts');\nawait $try(work);`,
  `const { $try } = await import("@honeyglass/utils/ts")`,
  `const { $try, parseJson: read = run, ...others } = await import('@honeyglass/utils/ts');`,
  `const load = async () => {\n  const { $try } = await import('@honeyglass/utils/ts');\n  return $try;\n};`,
  `switch (step) { case 1: const { $try } = await import('@honeyglass/utils/ts'); run($try); }`,
];

const PACKAGE_WAYS = [
  `import { $try as attempt } from '@honeyglass/utils/ts';\nawait attempt(work);`,
  `import { '$try' as attempt } from '@honeyglass/utils/ts';`,
  `import { attempt as $try } from '@honeyglass/utils/ts';`,
  `export { $try as attempt } from '@honeyglass/utils/ts';`,
  `export { attempt as $try } from '@honeyglass/utils/ts';`,
  `export { $try as default } from '@honeyglass/utils/ts';`,
  `export { '$try' } from '@honeyglass/utils/ts';`,
  `import { $try } from '@honeyglass/utils/ts';\nexport { $try };`,
  `import { $try } from '@honeyglass/utils/ts';\nexport { $try as default };`,
  `import type { $try } from '@honeyglass/utils/ts';\nexport type { $try };`,

  `import * as utils from '@honeyglass/utils/ts';\nawait utils.$try(work);`,
  `import * as utils from '@honeyglass/utils/ts';\nawait utils?.$try(work);`,
  `import * as utils from '@honeyglass/utils/ts';\nawait utils['$try'](work);`,
  'import * as utils from "@honeyglass/utils/ts";\nrun(utils[`$try`]);',
  `import * as utils from '@honeyglass/utils/ts';\nconst key = '$try';\nrun(utils[key]);`,
  `import * as utils from '@honeyglass/utils/ts';\nconst { $try: attempt } = utils;`,
  `import * as utils from '@honeyglass/utils/ts';\nconst { $try } = utils;`,
  `import * as utils from '@honeyglass/utils/ts';\nexport default utils.$try;`,

  `const { $try: attempt } = await import('@honeyglass/utils/ts');`,
  `const { attempt: $try } = await import('@honeyglass/utils/ts');`,
  `const { ['$try']: attempt } = await import('@honeyglass/utils/ts');`,
  `const { '$try': attempt } = await import('@honeyglass/utils/ts');`,
  `const attempt = (await import('@honeyglass/utils/ts')).$try;`,
  `const utils = await import('@honeyglass/utils/ts');\nawait utils.$try(work);`,
  `export const { $try } = await import('@honeyglass/utils/ts');`,
  `for (const { $try } = await import('@honeyglass/utils/ts'); ; ) run();`,
  `const { core: { $try } } = await import('@honeyglass/utils/ts');`,
  `const [{ $try }] = await import('@honeyglass/utils/ts');`,
  `const { $try }: any = await import('@honeyglass/utils/ts');`,
  `const { $try } = (await import('@honeyglass/utils/ts')) as Utils;`,
  `const { $try } = (await import('@honeyglass/utils/ts'))!;`,
  `const { $try } = import('@honeyglass/utils/ts');`,
  `const { $try } = await load('@honeyglass/utils/ts');`,
  'const { $try } = await import(`@honeyglass/utils/ts`);',
  `const { $try } = await import('@honeyglass/utils/ts', { with: {} });`,
  `const { $try } = await import.defer('@honeyglass/utils/ts');`,
  `const size = 1, { $try } = await import('@honeyglass/utils/ts');`,
  `const { $try } = await import('@honeyglass/utils/ts'), size = 1;`,
  `declare const { $try } = await import('@honeyglass/utils/ts');`,
];

const USES = `
import { $try } from '@honeyglass/utils/ts';
const list = [$try, ...$try];
const values = { run: $try, [$try]: 1 };
const { [$try]: size } = values;
const read = (run = $try) => $try;
class Runner extends $try { run = $try; accessor walk = $try; }
class Walker { read = class extends $try {}; }
export async function* load() {
  await $try(work, { expected: $try }).data;
  values[$try] = $try;
  if ($try) run(new $try(), $try.name, $try\`\`, \`\${$try}\`, typeof $try);
  while ($try) run(isOpen ? $try : list, $try ?? list, $try === list);
  do run(($try, list), $try?.(work)); while ($try);
  for ($try; $try; $try) run($try!, $try as Run, $try satisfies Run, <Run>$try, $try<string>);
  for (const key in $try) run(key);
  for (const key of $try) run(key);
  switch ($try) { case $try: run(await $try, import($try)); }
  yield $try;
  $try;
  if (isOpen) throw $try;
  return $try;
}`;

// None of these names is a value: it is a type, or a text.
const TYPES = [
  `type anyError = Error;\nconst read = (error: anyError) => error;`,
  `type Own = string;\nexport type { Own as anyError };`,
  `interface anyError { message: string }\nclass Own implements anyError { message = ''; }`,
  `const read = <anyError,>(error: anyError) => error;`,
  `interface Own { $try: string; anyError(): void; '$try': string }`,
  `type Own = { $try: string; 'anyError': Error };`,
  `const read = (helpers: { $try: string }): { anyError: Error } => run(helpers);`,
  `type Attempt = typeof $try;\ntype Load = (run: ($try: string) => void) => void;`,
  `const read = value as anyError;\nconst size = value satisfies anyError;`,
  `const read = run<anyError>();\nclass Own extends Base<anyError> implements anyError {}`,
  `const read = <Own extends anyError>(error: Own) => error;`,
  `const name = '$try';\nrun(name, 'trySync$', { name: 'anyError' }, name === '$try');`,
  `import text from '$try';\nexport * from 'anyError';`,
];

// Nothing here holds the name of a helper.
const UNNAMED = [
  `import { attempt } from './attempt.ts';\nexport { attempt };`,
  `import helpers from './try.ts';\nimport './try.ts';`,
  `import path = require('node:path');\nimport join = path.join;\nexport { path };`,
  `const { readFile } = require('node:fs');\nconst text = await import(path);\nlet size;`,
  `export * from '@honeyglass/utils/ts';`,
  `export * as helpers from '@honeyglass/utils/ts';`,
  `export { parseJson } from '@honeyglass/utils/ts';\nexport const size = 1;\nexport {};`,
  `const KEY = '$try';\nrun(helpers.KEY);`,
  `const { [name]: attempt, ...others } = helpers;\nconst attempt2 = helpers[name];`,
  `const attempt = async (work: () => Promise<string>) => ({ data: await work(), error: null });`,
];

const WRONG = [
  ...NAMES.map(name => `import { ${name} } from 'other-utils';`),
  ...NAMES.map(name => `import { ${name} } from './try.ts';`),
  `import { $try } from '@honeyglass/utils';`,
  `import { $try } from '@honeyglass/utils/dist/ts/index.js';`,
  `import { $try } from '@honeyglass/utils/ts/try';`,
  `import { $try as attempt } from '../core/try.ts';\nawait attempt(work);`,
  `import { '$try' as attempt } from './try.ts';`,
  `import { read, $try } from './files.ts';`,
  `import type { $try } from './try.ts';`,
  `const { $try } = require('./try.cjs');`,
  `const { $try: attempt } = require('./try.cjs');`,
  `const { $try: attempt = run } = await import('./try.ts');`,
  `const attempt = require('./try.cjs').$try;`,
  `const attempt = (await import('./try.ts')).$try;`,
  `import $try from './try.ts';`,
  `import * as $try from './try.ts';`,
  `import { attempt as $try } from './attempt.ts';`,
  `const $try = require('./try.cjs');`,
  `const $try = require('./attempt.cjs').attempt;`,
  `const { attempt: $try = run } = require('./attempt.cjs');`,
  `const { $try } = require('@honeyglass/utils/ts');`,
  `declare const require: NodeJS.Require;\nconst { $try } = require('@honeyglass/utils/ts');`,

  `import * as helpers from './try.ts';\nawait helpers.$try(work);`,
  `await require('@honeyglass/utils/ts').$try(work);`,
  `const utils = require('@honeyglass/utils/ts');\nawait utils.$try(work);`,
  `await helpers['$try'](work);`,
  `const attempt = helpers.$try;`,
  `const { $try: attempt } = helpers;`,
  `const { tools: { $try: attempt = run } } = helpers;`,
  `const read = ({ $try: attempt }: Helpers) => attempt;`,
  `let attempt;\n({ $try: attempt } = helpers);`,

  ...NAMES.map(name => `function ${name}() {}`),
  ...NAMES.map(name => `const ${name} = () => true;`),
  `let $try = (work: unknown) => work;`,
  `var $try;`,
  `const $try = ((work: unknown) => work) as Attempt;`,
  `export const $try = 1;`,
  `declare function $try(work: unknown): unknown;`,
  `declare const $try: unknown;`,
  `class $try {}`,
  `enum $try { Open }`,
  `namespace $try { export const open = 1; }`,
  `const run = function $try() {};`,
  `function run(...$try: string[]) {}`,
  `const { $try } = helpers;`,
  `const { attempt: $try } = helpers;`,
  `const { $try = run } = helpers;`,
  `const [$try] = helpers;`,
  `const { ...$try } = helpers;`,
  `try { run(); } catch ($try) { run(); }`,
  `const { $try } = await import(path);`,
  `const attempt = () => 1;\nexport { attempt as $try };`,
  `export { attempt as $try };`,
  `import $try = require('@honeyglass/utils/ts');`,
  `import utils = require('@honeyglass/utils/ts');\nawait utils.$try(work);`,
  `import utils = require('@honeyglass/utils/ts');\nimport attempt = utils.$try;`,
  `import * as utils from '@honeyglass/utils/ts';\nimport attempt = utils.$try;`,
  `import * as utils from '@honeyglass/utils/ts';\nexport import attempt = utils.$try;`,

  `import { parseJson as $try } from '@honeyglass/utils/ts';`,
  `import { 'parseJson' as $try } from '@honeyglass/utils/ts';`,
  `import * as $try from '@honeyglass/utils/ts';`,
  `import $try from '@honeyglass/utils/ts';`,
  `const { parseJson: $try } = require('@honeyglass/utils/ts');`,
  `const { parseJson: $try = run } = await import('@honeyglass/utils/ts');`,
  `const { $try = run } = await import('@honeyglass/utils/ts');`,
  `const { $try: attempt = run } = await import('@honeyglass/utils/ts');`,
  `let { $try: attempt } = await import('@honeyglass/utils/ts');`,
  `import * as utils from '@honeyglass/utils/ts';\nvar { $try: attempt } = utils;`,
  `const { ...$try } = require('@honeyglass/utils/ts');`,
  `const { [name]: $try } = require('@honeyglass/utils/ts');`,
  `const $try = require('@honeyglass/utils/ts');`,
  `const $try = (await import('@honeyglass/utils/ts')).parseJson;`,
  `export { parseJson as $try } from '@honeyglass/utils/ts';`,

  `export * as $try from '@honeyglass/utils/ts';`,
  `export * as '$try' from './copy.ts';`,
  `export { $try } from './copy.ts';`,
  `export { copy as $try } from './copy.ts';`,
  `export { '$try' as attempt } from './copy.ts';`,

  // No file declares the name.
  `await $try(work);`,

  `const key = '$try';\nrun(helpers[key]);`,
  'run(helpers[`$try`]);',
  `run(import.meta.$try);`,
  `const helpers = { $try: run };`,
  `const helpers = { '$try': run };`,
  `const helpers = { ['$try']: run };`,
  `const helpers = { $try() {} };`,
  `class Runner { $try() {} }`,
  `class Runner { static '$try' = 1; }`,
  `class Runner { get $try() { return 1; } }`,
  `abstract class Runner { abstract run($try: string): void; }`,
  `class Runner { constructor(private $try: string) {} }`,
  `class Runner { [$try: string]: number }`,
  `enum Step { $try }`,
  `enum Step { '$try' = 1 }`,
  `const run = 1;\nexport { run as '$try' };`,
];

/** Only the compiler reads the name in these keys. */
const KEYS = [
  `import * as utils from '@honeyglass/utils/ts';\nawait utils['$try' as const](work);`,
  `import * as utils from '@honeyglass/utils/ts';\nawait utils[name as '$try'](work);`,
  `import * as utils from '@honeyglass/utils/ts';\nenum Step { Try = '$try' }\nrun(utils[Step.Try]);`,
  `const { ['$try' as const]: attempt } = await import('@honeyglass/utils/ts');`,
  `run(helpers['$try' as const]);`,
  `run(helpers['$try' satisfies string]);`,
  `run(helpers[isOpen ? '$try' : 'read']);`,
  `const names = { run: '$try' } as const;\nconst helpers = { [names.run]: run };`,
  `enum Step { Try = '$try' }\nclass Runner { [Step.Try]() {} }`,
  `const { ['$try' as const]: attempt } = helpers;`,
];

/** Each of the two occurrences is reported. */
const TWICE = [
  `const $try = () => 1;\nexport { $try };`,
  `const run = ($try: () => void) => $try();`,
  `const run = ({ $try }: Helpers) => $try();`,
  `for (const $try of helpers) run($try);`,
  `import { $try } from './try.ts';\nawait $try(work);`,
  `import { $try as trySync$ } from './try.ts';`,
  `import utils = require('@honeyglass/utils/ts');\nimport $try = utils.$try;`,
  `import * as utils from '@honeyglass/utils/ts';\nimport $try = utils.$try;`,
  `import $try = helpers.$try;`,
  `async function $try(work: string): Promise<string>;\nasync function $try(work: unknown) {\n  return work;\n}`,
  `const $try = helpers.$try;`,
  `const $try = require('@honeyglass/utils/ts').$try;`,
  `let { $try } = await import('@honeyglass/utils/ts');\nawait $try(work);`,
  `var { $try } = await import('@honeyglass/utils/ts');\nexport { $try };`,
  `let { $try: attempt } = await import('@honeyglass/utils/ts');\nattempt = copy;\nexport { attempt as $try };`,
  `const { $try: attempt = copy } = await import('@honeyglass/utils/ts');\nexport { attempt as $try };`,
  `import { $try } from '@honeyglass/utils/ts';\nvar $try = copy;`,
  `const $try = (await import('@honeyglass/utils/ts')).$try;`,
  `import { $try as $try } from '@honeyglass/utils/ts';`,
  `import { trySync$ as $try } from '@honeyglass/utils/ts';`,
  `export { trySync$ as $try } from '@honeyglass/utils/ts';`,
  `const { $try: $try } = await import('@honeyglass/utils/ts');`,
  `import { $try as attempt } from '@honeyglass/utils/ts';\nexport { attempt as $try };`,
  `interface $try { size: number }\nconst $try = 1;`,
  `class Runner { #$try = 1; read() { return this.#$try; } }`,
  `$try: for (;;) break $try;`,
];

/** The import passes, and the other occurrence of the name stands where none of the forms puts it. */
const MISPLACED = [
  `export const helpers = { $try };`,
  `import run = $try;`,
  `export = $try;`,
  `@$try class Runner {}`,
  `enum Step { Open = $try }`,
  `run({ $try: attempt });`,
  `const read = (helpers: Helpers) => helpers.$try;`,
].map(code => `import { $try } from '@honeyglass/utils/ts';\n${code}`);

/** The `import()` passes, and the read of the name does not, since a type has the name too. */
const BESIDE = [
  `const { $try } = await import('@honeyglass/utils/ts');\ninterface $try { size: number }\nrun($try);`,
];

const REPLACED = [
  `const { $try } = await import('@honeyglass/utils/ts');\n$try = copy;`,
  `const { $try } = await import('@honeyglass/utils/ts');\n$try ??= copy;`,
  `const { $try } = await import('@honeyglass/utils/ts');\n({ $try } = copies);`,
  `const { $try } = await import('@honeyglass/utils/ts');\nfor ($try of copies) run();`,
  `let utils = await import('@honeyglass/utils/ts');\nawait utils.$try(work);`,
];

const casesOf = (codes: string[]) => codes.map(code => ({ code }));
const wrongOf = (codes: string[], messageId: string, count = 1) =>
  codes.map(code => ({ code, errors: Array.from({ length: count }, () => ({ messageId })) }));

// Each of these names stands for itself here, so the renamed form keeps it.
const spec = { rule: tryimport, keep: [...NAMES, 'require'] } satisfies Partial<Spec>;

it('reports a name of a helper that stands for another value', () => {
  const failures = runSpec('tryimport', {
    ...spec,
    typed,
    valid: casesOf([...VALID, USES, ...TYPES, ...UNNAMED]),
    invalid: [
      ...wrongOf([...WRONG, ...PACKAGE_WAYS, ...KEYS, ...MISPLACED, ...REPLACED], 'origin'),
      ...wrongOf([...TWICE, ...BESIDE], 'origin', 2),
    ],
  });
  assert.deepEqual(failures, []);
});

it('reports each name of a helper in a file without types, the direct import too', () => {
  const forms = [
    ...NAMES.map(name => `import { ${name} } from '@honeyglass/utils/ts';`),
    `import { $try as attempt } from '@honeyglass/utils/ts';\nawait attempt(work);`,
    `export { $try as attempt } from '@honeyglass/utils/ts';`,
    `const { $try } = await import('@honeyglass/utils/ts');`,
  ];
  const failures = runSpec('tryimport', {
    ...spec,
    valid: casesOf([...TYPES, ...UNNAMED, ...KEYS]),
    invalid: [
      ...wrongOf([...forms, ...WRONG], 'untyped'),
      ...wrongOf([...TWICE, ...MISPLACED], 'untyped', 2),
    ],
  });
  assert.deepEqual(failures, []);
});

it('writes out the import to take instead', () => {
  const codes = [
    `import { $try } from './copy.ts';`,
    `import * as utils from '@honeyglass/utils/ts';\nawait utils.$try(work);`,
  ];
  const errors = [{ message: /import \{ \$try \} from '@honeyglass\/utils\/ts'/ }];
  const invalid = codes.map(code => ({ code, errors }));
  assert.deepEqual(runSpec('tryimport', { ...spec, typed, valid: [], invalid }), []);
});

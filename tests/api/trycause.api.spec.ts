import assert from 'node:assert/strict';
import { it } from 'node:test';
import { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import type { Spec } from '#tester';
import { runSpec } from '#tester';
import { trycause } from '#try';

const sample = (body: string) => `
import { $try, trySync$, refusal, RefusalError } from '@honeyglass/utils/ts';
import { $try as attempt, trySync$ as attemptSync } from '@honeyglass/utils/ts';
declare const work: () => Promise<string>;
declare const isMissing: (error: Error) => boolean;
export const load = async () => {
${body}
};`;

const errors = [{ messageId: 'cause' }];

const typed = {
  tsconfigRootDir: `${import.meta.dirname}/../..`,
  filename: 'tests/api/trycause.sample.ts',
};

const spec = {
  rule: trycause,
  typed,
  valid: [
    `const { data, error } = await $try(work());\nif (error !== null) throw error;\nreturn data;`,
    `const { error } = await $try(work());\nif (error !== null) return refusal({ kind: 'bug', step: 'work', reason: 'it threw', next: 'tell the person', cause: error });`,
    `const run = await $try(work());\nif (run.data === null) throw new RefusalError({ kind: 'bug', step: 'work', reason: 'it threw', next: 'tell the person', cause: run.error });`,
    `const { data, error: failed } = await $try(work());\nif (data === null) throw failed;`,
    `const { error } = await $try(work());\nconst failed = error;\nif (failed !== null) return refusal({ kind: 'bug', step: 'work', reason: 'it threw', next: 'tell the person', cause: failed });`,
    `const { error: cause } = await $try(work());\nif (cause !== null) throw new RefusalError({ kind: 'bug', step: 'work', reason: 'it threw', next: 'tell the person', cause });`,
    `const { error } = await $try(work());\nif (error !== null) throw <Error>error;`,
    `return $try(work(), { or: '', expected: isMissing });`,

    `const run = await $try(work());\nconst { error } = run;\nif (error !== null) throw error;`,
    `const { data, error } = trySync$(work);\nif (error !== null) throw error;\nreturn data;`,
    `const run = trySync$(work);\nif (run.error !== null) throw new Error('work failed', { cause: run.error });`,
    `const { error } = await attempt(work());\nif (error !== null) throw error;`,
    `const { error } = attemptSync(work);\nif (error !== null) throw error;`,
    `const key = 'cause';\nconst { error } = await $try(work());\nif (error !== null) return { [key]: error };`,

    `var run = await $try(work());\nvar run = run;\nthrow run.error;`,
    `const run = (await $try(work())) ?? run;\nthrow run.error;`,
    `const { error } = await $try(work());\nvar failed = error;\nvar failed = failed;\nthrow failed;`,

    `let last;\nfor (const wait of [1, 2]) {\n  const { data, error } = await $try(work(wait));\n  if (error === null) return data;\n  last = error;\n}\nthrow new RefusalError({ kind: 'retry', step: 'work', reason: 'it threw twice', next: 'call again later', cause: last });`,
    `let run = await $try(work());\nif (run.error !== null) run = await $try(work());\nif (run.error !== null) throw run.error;`,
    `let data, error;\n({ data, error } = await $try(work()));\nif (error !== null) throw error;\nreturn data;`,
    `let first;\nfor (const wait of [1, 2]) {\n  const { error } = await $try(work(wait));\n  if (error !== null) first ??= error;\n}\nthrow first;`,
    `let last, failed;\nconst { error } = await $try(work());\nfailed = last = error;\nthrow failed;`,
    `const failure = new Error('work failed');\nconst { error } = await $try(work());\nfailure.cause = error;\nthrow failure;`,

    `const { data } = await files.$try(work());\n(() => work())();\nreturn import('./work.ts');`,
    `let { $try: run } = await import('@honeyglass/utils/ts');\nconst { data } = await run(work());\nreturn data;`,
    `var utils = await import('@honeyglass/utils/ts');\nconst { data } = await utils.$try(work());\nreturn data;`,
    `const utils = await import('@honeyglass/utils/ts');\nconst key = '$try';\nconst { data } = await utils[key](work());\nreturn data;`,
    `const { $try: run = work } = await import('@honeyglass/utils/ts');\nconst { data } = await run(work());\nreturn data;`,
    `const $try = (run: unknown) => ({ data: run });\nfunction trySync$(run: unknown) {\n  return { data: run };\n}\nreturn [$try(work), trySync$(work)];`,
  ].map(body => ({ code: sample(body) })),
  invalid: [
    `const { $try: run } = await import('@honeyglass/utils/ts');\nconst { data } = await run(work());\nreturn data;`,
    `const utils = await import('@honeyglass/utils/ts');\nconst { data } = await utils.$try(work());\nreturn data;`,
    `const utils = await import('@honeyglass/utils/ts');\nconst { data } = await utils['$try'](work());\nreturn data;`,
    `const { data } = await $try(work());\nreturn data;`,
    `await $try(work());`,
    `return (await $try(work())).data ?? '';`,
    `const { error } = await $try(work());\nreturn error === null;`,
    `const { data, error } = await $try(work());\nif (error !== null) return \`work failed: \${error}\`;\nreturn data;`,
    `const { error } = await $try(work());\nif (error !== null) return { result: error.message };`,
    `const run = await $try(work());\nif (run.data === null) return refusal({ kind: 'bug', step: 'work', reason: run.error.message, next: 'tell the person' });`,
    `const { error } = await $try(work());\nif (error !== null) return refusal({ kind: 'bug', step: 'work', reason: 'it threw', next: 'tell the person', cause: error.message });`,
    `void $try(work());`,

    `const { data } = trySync$(work);\nreturn data;`,
    `trySync$(work);`,
    `const { data } = await attempt(work());\nreturn data;`,
    `const { data } = attemptSync(work);\nreturn data;`,
    `const { data: error } = await $try(work());\nthrow error;`,
    `const { error: { message } } = await $try(work());\nthrow message;`,
    `const { data, ...others } = await $try(work());\nreturn data;`,
    `const [error] = await $try(work());\nthrow error;`,
    `const { length } = 'cause';\nconst { error } = await $try(work());\nif (error !== null) return { [length]: error };`,
    `const run = (await $try(work())) ?? run;\nreturn run.data;`,

    `let last;\nfor (const wait of [1, 2]) {\n  const { data, error } = await $try(work(wait));\n  if (error === null) return data;\n  last = error;\n}\nreturn last === null;`,
    `let run;\nif (work.length === 0) run = await $try(work());\nreturn run.data;`,
    `let data, error;\n({ data, error } = await $try(work()));\nif (error !== null) return '';\nreturn data;`,
    `let first;\nfor (const wait of [1, 2]) {\n  const { error } = await $try(work(wait));\n  if (error !== null) first ??= error;\n}\nreturn first?.message;`,
    `let last, failed;\nconst { error } = await $try(work());\nfailed = last = error;\nreturn failed === null;`,
    `const failure = new Error('work failed');\nconst { error } = await $try(work());\nfailure.reason = error;\nthrow failure;`,
    `let text = 'work failed: ';\nconst { error } = await $try(work());\ntext += error;\nthrow text;`,
    `const run = await $try(work());\nconst cleared = (run.error = null);\nthrow cleared;`,
    `let last, other;\nconst { error } = await $try(work());\nlast = error;\nother = last;\nlast = other;\nreturn other === null;`,
  ].map(body => ({ code: sample(body), errors })),
} satisfies Spec;

it('reports the error of a $try call that reaches no cause and is not thrown', () => {
  assert.deepEqual(runSpec('trycause', spec), []);
});

it('sees no helper in a file without types', () => {
  const valid = spec.invalid.map(({ code }) => ({ code }));
  assert.deepEqual(runSpec('trycause', { rule: trycause, valid, invalid: [] }), []);
});

const { tsconfigRootDir, filename } = typed;
const projectService = { allowDefaultProject: [filename], defaultProject: 'tsconfig.json' };

const PARSED = {
  files: ['**'],
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { projectService, tsconfigRootDir },
  },
} satisfies Linter.Config;

const CONFIG = {
  ...PARSED,
  plugins: { try: { rules: { trycause } } },
  rules: { 'try/trycause': 'error' },
} satisfies Linter.Config;

const linterOf = (code: string) => {
  const linter = new Linter({ cwd: tsconfigRootDir });
  linter.verify(code, PARSED, { filename });
  return linter;
};

const CALLS = 200;
const LIMIT_MS = 500;

it('stays below a fixed time where many $try calls write their error into one variable', () => {
  const step = `({ data, error } = await $try(work()));\nlast = error;\nif (last === null) last = other;\n`;
  const code = sample(`let data, error, last, other;\n${step.repeat(CALLS)}return data;`);
  const linter = linterOf(code);
  // The time of the processor, since the time on the clock grows with what else the machine runs.
  const start = process.cpuUsage();
  const messages = linter.verify(linter.getSourceCode(), CONFIG, { filename });
  const { user, system } = process.cpuUsage(start);
  const ms = Math.round((user + system) / 1000);
  assert.equal(messages.length, CALLS);
  assert.ok(ms < LIMIT_MS, `${ms} ms, limit ${LIMIT_MS} ms`);
});

it('follows the error into a global that a second run on the same parsed file adds', () => {
  const code = sample(`const { error } = await $try(work());\nlast = error;\nthrow last;`);
  const linter = linterOf(code);
  const languageOptions = { ...CONFIG.languageOptions, globals: { last: 'writable' as const } };
  const config = { ...CONFIG, languageOptions };
  assert.equal(linter.verify(linter.getSourceCode(), CONFIG, { filename }).length, 1);
  assert.deepEqual(linter.verify(linter.getSourceCode(), config, { filename }), []);
});

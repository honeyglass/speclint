import assert from 'node:assert/strict';
import { it } from 'node:test';
import { runSpec, type Spec } from '#tester';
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

const spec = {
  rule: trycause,
  valid: [
    `const { data, error } = await $try(work());\nif (error !== null) throw error;\nreturn data;`,
    `const { error } = await $try(work());\nif (error !== null) return refusal({ kind: 'bug', step: 'work', reason: 'it threw', next: 'tell the person', cause: error });`,
    `const run = await $try(work());\nif (run.data === null) throw new RefusalError({ kind: 'bug', step: 'work', reason: 'it threw', next: 'tell the person', cause: run.error });`,
    `const { data, error: failed } = await $try(work());\nif (data === null) throw failed;`,
    `const { error } = await $try(work());\nconst failed = error;\nif (failed !== null) return refusal({ kind: 'bug', step: 'work', reason: 'it threw', next: 'tell the person', cause: failed });`,
    `const { error: cause } = await $try(work());\nif (cause !== null) throw new RefusalError({ kind: 'bug', step: 'work', reason: 'it threw', next: 'tell the person', cause });`,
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

    `const { data } = await files.$try(work());\n(() => work())();\nreturn import('./work.ts');`,
  ].map(body => ({ code: sample(body) })),
  invalid: [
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
  ].map(body => ({ code: sample(body), errors })),
} satisfies Spec;

it('reports the error of a $try call that reaches no cause and is not thrown', () => {
  assert.deepEqual(runSpec('trycause', spec), []);
});

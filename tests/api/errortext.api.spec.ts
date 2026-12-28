import assert from 'node:assert/strict';
import { it } from 'node:test';
import { errortext } from '#errors';
import type { Spec } from '#tester';
import { runSpec } from '#tester';

const sample = (body: string) => `
import { AssertionError as Mismatch } from 'node:assert';
import { Missing } from './missing.ts';
declare const say: (text: string) => void;
declare const error: Error;
declare const maybe: Error | undefined;
declare const stderr: string;
declare const count: number;
class RefusalError extends Error {}
class HttpError<Body> extends Error { body?: Body }
${body}`;

const errors = [{ messageId: 'text' }];

const spec = {
  rule: errortext,
  typed: {
    tsconfigRootDir: `${import.meta.dirname}/../..`,
    filename: 'tests/api/errortext.sample.ts',
  },
  valid: [
    `throw new RefusalError('refresh failed', { cause: error });`,
    `const answer = { result: \`\${count} files committed\` };`,
    `say(\`git failed: \${stderr}\`);`,
    `say('Refresh failed: ' + error.name);`,

    `const total = count + count;\nconst isLate = count - 1 > 0;`,
    `say(\`Refresh failed\${maybe === undefined ? '' : ' again'}\`);`,
    `say(\`Refresh failed\${maybe && ' again'}\`);`,
    `say(\`Refresh failed\${maybe?.message && ' again'}\`);`,
    `declare const finding: { message: string };\nsay(\`line 1: \${finding.message}\`);`,
    `declare const log: (parts: TemplateStringsArray, ...values: unknown[]) => void;\nlog\`Refresh failed: \${error} \${error.message}\`;`,
    `class Failure extends Error { toText() { return \`\${this.name}: \${this.message} \${this}\`; } }`,
    `say(\`Throw a \${RefusalError}\`);`,

    `class Error { message = '' }\nconst own = new Error();\nsay(\`Refresh failed: \${own} \${own.message}\`);`,
    `declare const input: any;\ndeclare const value: unknown;\ndeclare const none: never;\nsay(\`\${input} \${input.message} \${value} \${none}\`);`,
    `declare const missing: Missing;\nsay(\`\${missing} \${missing.message} \${undeclared}\`);`,
    `const textOf = <Value, Key extends keyof Value>(value: Value, key: Key) => \`\${value} \${value[key]}\`;`,
    `const textOf = <First extends Second, Second extends First>(value: First) => \`\${value}\`;`,
    `interface First extends Second {}\ninterface Second extends First {}\ndeclare const first: First;\nsay(\`\${first}\`);`,
    `class Loop extends Loop {}\ndeclare const loop: Loop;\nsay(\`\${loop}\`);`,
    `class Box { #message = ''; toText() { return \`\${this.#message} \${super.toString()}\`; } }`,
    `type Path = \`/\${string}\`;\nconst isIn = 'message' in error;\nsay(\`\`);`,
  ].map(body => ({ code: sample(body) })),
  invalid: [
    `say(\`types: refresh failed: \${error}\`);`,
    `say('Refresh failed: ' + error);`,
    `const answer = { result: \`Could not close this tab: \${error.message}\` };`,
    `const noteOf = (answer: string) => \`\${answer} Could not close this tab: \${error.message}\`;`,
    `const failure = new RefusalError('refused');\nsay(\`\${failure}\`);`,
    `say(\`Refresh failed: \${maybe}\`);`,

    `say(error.message + ' Refresh failed');`,
    `say(\`Refresh failed: \${error['message']}\`);`,
    `const key = 'message';\nsay(\`Refresh failed: \${error[key]}\`);`,
    `say(\`Refresh failed: \${maybe?.message}\`);`,
    `say(\`Refresh failed: \${maybe?.message ?? 'no reason'}\`);`,
    `say(\`Refresh failed: \${maybe === undefined ? 'no reason' : maybe.message}\`);`,
    `say(\`Refresh failed\${maybe && maybe.message}\`);`,
    `let text = 'Refresh failed: ';\ntext += error.message;`,
    `say(\`Refresh failed: \${error.cause instanceof Error ? error.cause.message : ''}\`);`,

    `declare const failure: HttpError<string>;\nsay(\`Refresh failed: \${failure}\`);`,
    `declare const failure: Error & { code: string };\nsay(\`Refresh failed: \${failure.message}\`);`,
    `const textOf = <Failure extends Error>(failure: Failure) => \`Refresh failed: \${failure.message}\`;`,
    `declare const failure: NodeJS.ErrnoException;\nsay(\`Refresh failed: \${failure.message}\`);`,
    `declare const failure: Mismatch;\nsay(\`Refresh failed: \${failure}\`);`,
    `class Failure extends Error { toText() { return \`Refresh failed: \${error.message}\`; } }`,
  ].map(body => ({ code: sample(body), errors })),
} satisfies Spec;

it('reports an error, or its message, inside a text', () => {
  assert.deepEqual(runSpec('errortext', spec), []);
});

it('names what takes the error whole: RefusalError of @honeyglass/utils/ts', () => {
  const code = sample('say(`Refresh failed: ${error.message}`);');
  const failures = runSpec('errortext', {
    rule: errortext,
    typed: spec.typed,
    valid: [],
    invalid: [
      { code, errors: [{ message: /cause of a new RefusalError from '@honeyglass\/utils\/ts'/ }] },
    ],
  });
  assert.deepEqual(failures, []);
});

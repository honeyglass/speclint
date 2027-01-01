import assert from 'node:assert/strict';
import { it } from 'node:test';
import { Linter } from 'eslint';
import { refusalthrow } from '#errors';
import type { Spec } from '#tester';
import { runSpec } from '#tester';

const sample = (body: string) => `
import type { Refusal } from '@honeyglass/utils/ts';
import { $try, RefusalError, trySync$ } from '@honeyglass/utils/ts';
import { $try as attempt, RefusalError as Refused } from '@honeyglass/utils/ts';
import { build as buildMissing, RefusalError as MissingRefusal, HttpError as RefusalAlias } from './missing.ts';
declare const work: () => Promise<string>;
declare const isMissing: (error: Error) => boolean;
declare const refusal: Refusal;
declare const isLate: boolean;
declare const input: any;
class NotFound extends RefusalError {}
class Lost<Item> extends NotFound { item?: Item }
export const load = async () => {
${body}
};`;

const errors = [{ messageId: 'refusal' }];

const typed = {
  tsconfigRootDir: `${import.meta.dirname}/../..`,
  filename: 'tests/api/refusalthrow.sample.ts',
};

const spec = {
  rule: refusalthrow,
  typed,
  valid: [
    `throw new RefusalError(refusal);`,
    `try {\n  await work();\n} catch (failure) {\n  throw failure;\n}`,
    `const { error } = await $try(work());\nif (error !== null) throw error;`,
    `const run = await $try(work());\nif (run.data === null) throw run.error;`,
    `const failure = new RefusalError(refusal);\nthrow failure;`,

    `throw new Refused(refusal);`,
    `throw new MissingRefusal(refusal);`,
    `throw new NotFound(refusal);`,
    `throw new Lost<string>(refusal);`,

    `const refusedWith = (reason: string) => new RefusalError({ ...refusal, reason });\nthrow refusedWith('late');`,
    `declare const refusedWith: () => NotFound;\nthrow refusedWith();`,
    `declare const refusedWith: () => Lost<string>;\nthrow refusedWith();`,
    `declare const refusedWith: () => RefusalError | NotFound;\nthrow refusedWith();`,
    `declare const refusedWith: () => RefusalError & { path: string };\nthrow refusedWith();`,
    `const refusedWith = <Failure extends NotFound>(failure: Failure) => failure;\nthrow refusedWith(new NotFound(refusal));`,
    `const run = <Failure extends NotFound>(refusedWith: () => Failure) => { throw refusedWith(); };`,
    `interface Closed extends RefusalError { path: string }\ndeclare const issues: { closed(): Closed };\nthrow issues.closed();`,
    `const build = async () => new RefusalError(refusal);\nthrow await build();`,
    `const build = async () => new RefusalError(refusal);\nconst failure = await build();\nthrow failure;`,

    `declare const library: { run(): Promise<{ data: string; error: null } | { data: null; error: RefusalError }> };\nconst { error } = await library.run();\nif (error !== null) throw error;`,
    `declare const check: () => RefusalError | undefined;\nconst found: RefusalError | undefined = check();\nif (found !== undefined) throw found;`,
    `const fail = (failure: RefusalError) => { throw failure; };`,
    `const fail = (failure: Lost<string>) => { throw failure; };`,
    `const fail = (failure: RefusalError | NotFound) => { throw failure; };`,
    `const fail = (result: { error: RefusalError }) => { throw result.error; };`,
    `const fail = (failure: RefusalError & { path: string }) => { throw failure; };`,
    `const fail = <Failure extends NotFound>(failure: Failure) => { throw failure; };`,
    `const fail = (error: unknown) => { if (error instanceof RefusalError) throw error; };`,
    `let last;\nlast = new RefusalError(refusal);\nthrow last;`,
    `throw {} as RefusalError;`,
    `throw new Error('work failed') as RefusalError;`,
    `throw await (input as Promise<RefusalError>);`,
    `const fail = (failure: RefusalError) => { const refused = failure;\nthrow refused; };`,
    `const fail = (failure: RefusalError) => { throw failure as RefusalError; };`,
    `const failure: Error = new NotFound(refusal);\nif (failure instanceof RefusalError) throw failure;`,
    `const fail = (cached: RefusalError) => { const failure: Error = isLate ? cached : { ...cached };\nif (failure instanceof RefusalError) throw failure; };`,

    `class Gone extends Error { code = 1 }\nclass Coded extends Error { code = 2 }\ndeclare const isCoded: (value: unknown) => value is Coded;\nconst run = (find: () => RefusalError | Gone) => { const failure = find();\nif (failure instanceof RefusalError) throw failure; };`,
    `const fail = (failure: RefusalError) => { const found: RefusalError | 'late' = isLate ? failure : 'late';\nif (typeof found !== 'string') throw found; };`,
    `const fail = (failure: RefusalError | (RefusalError & { tag: 'a' } & { tag: 'b' })) => { throw failure; };`,

    `try { await work(); } catch (error) { throw error; }`,
    `try { await work(); } catch (error: unknown) { throw error; }`,
    `try { await work(); } catch (error) { const rethrow = () => { throw error; }; rethrow(); }`,
    `try { await work(); } catch (error) { const failed = error;\nthrow failed; }`,
    `let last: unknown;\ntry { await work(); } catch (error) { last = error; }\nthrow last;`,
    `let last: unknown;\ntry { await work(); } catch (error) { last ??= error; }\ntry { await work(); } catch (error) { last = last ?? error; }\nthrow last;`,
    `let last: unknown;\n({ error: last } = await $try(work()));\nif (last !== null) throw last;`,
    `let last: unknown = null;\ntry { await work(); } catch (error) { last = error; }\nthrow last!;`,
    `const stop = () => {};\nlet last: unknown = stop();\ntry { await work(); } catch (error) { last = error; }\nthrow last!;`,
    `let last: unknown = undefined;\ntry { await work(); } catch (error) { last = error; }\nconst kept: unknown = last, failed = kept!;\nthrow failed;`,
    `try { await work(); } catch (error) { const failed: unknown = error, last = failed;\nthrow last; }`,
    `let last;\ntry { await work(); } catch (error) { last = error; }\nthrow last;`,
    `try { await work(); } catch (error) { if (error instanceof RefusalError) throw error;\nthrow new RefusalError({ ...refusal, cause: error }); }`,
    `const { error } = trySync$(() => 1);\nif (error !== null) throw error;`,
    `const { error: failed } = await attempt(work());\nif (failed !== null) throw failed;`,
    `let last;\nconst { error } = await $try(work());\nlast = error;\nthrow last;`,

    // It reads no order: a throw of a variable counts for each error the variable takes.
    `const { error } = await $try(work());\nlet failed = error;\nfailed = 'text';\nthrow failed;`,
    `try { await work(); } catch (error) { error = new Error('late');\nthrow error; }`,

    `return Promise.reject(new Error('late'));`,
  ].map(body => ({ code: sample(body) })),
  invalid: [
    `throw new Error('work failed');`,
    `throw new Error('work failed', { cause: refusal });`,
    `throw 'work failed';`,
    `throw { kind: 'bug' };`,
    `throw new TypeError('work failed');`,
    `const failure = new Error('work failed');\nthrow failure;`,

    `throw new RefusalAlias(refusal);`,
    `throw RefusalError;`,
    `throw refusal;`,
    `throw () => new RefusalError(refusal);`,
    `throw undeclared;`,

    `const refusedWith = () => new Error('late');\nthrow refusedWith();`,
    `declare const refusedWith: () => RefusalError | undefined;\nthrow refusedWith();`,
    `declare const refusedWith: () => RefusalError | Error;\nthrow refusedWith();`,
    `declare const refusedWith: () => { name: string; message: string; kind: 'bug'; step: string };\nthrow refusedWith();`,
    `const classOf = () => RefusalError;\nthrow classOf();`,
    `throw input();`,
    `throw buildMissing();`,
    `declare const read: () => unknown;\nthrow read();`,
    `declare const read: () => void;\nthrow read();`,
    `const run = <Failure,>(build: () => Failure) => { throw build(); };`,
    `const build = async () => new RefusalError(refusal);\nthrow build();`,
    `declare const issues: { closed(): RefusalError } | undefined;\nthrow issues?.closed();`,
    `const build = async () => new Error('late');\nthrow await build();`,

    `const fail = (failure: RefusalError | undefined) => { throw failure; };`,
    `const fail = (result: { error: RefusalError | null }) => { throw result.error; };`,
    `const fail = (failure: RefusalError | Error) => { throw failure; };`,
    `const fail = (error: unknown) => { throw error; };`,
    `const fail = (error: any) => { throw error; };`,
    `const fail = (error: Error) => { throw error; };`,
    `const fail = (result: { error: Error }) => { throw result.error; };`,
    `class Foreign extends Error {}\nconst fail = (failure: Foreign) => { throw failure; };`,
    `const fail = (failure: Error & { path: string }) => { throw failure; };`,
    `const fail = <Failure,>(failure: Failure) => { throw failure; };`,
    `const run = (found: RefusalError) => { const failure = found;\nif (failure instanceof RefusalError) return;\nthrow failure; };`,
    `const { error } = await $try(work());\nif (error === null || error instanceof Error) return;\nthrow error;`,
    `declare const isOdd: (value: unknown) => value is { tag: 'b' };\nconst run = (found: RefusalError & { tag: 'a' }) => { const failure = found;\nif (isOdd(failure)) throw failure; };`,
    `const fail = (failure: RefusalError & { tag: 'a' } & { tag: 'b' }) => { throw failure; };`,

    `throw new RefusalError(refusal) as Error;`,
    `throw <Error>new RefusalError(refusal);`,
    `throw new NotFound(refusal) as Error;`,
    `const failure: Error = new RefusalError(refusal);\nthrow failure;`,
    `const failure: Error = new NotFound(refusal);\nthrow failure;`,
    `const failure: Error = new NotFound(refusal), last = failure;\nthrow last;`,
    `try { await work(); } catch (error) { throw error as Error; }`,
    `try { await work(); } catch (error) { throw <Error>error; }`,
    `try { await work(); } catch (error) { const failed = error;\nthrow failed as Error; }`,
    `try { await work(); } catch (error) { const failed = error as Error;\nthrow failed; }`,
    `const { error } = await $try(work());\nthrow error as Error;`,
    `const { error } = trySync$(() => 1);\nconst failed: Error | null = error;\nthrow failed;`,
    `let last;\ntry { await work(); } catch (error) { last = error as Error; }\nthrow last;`,
    `let last: Error | undefined;\ntry { await work(); } catch (error) { throw (last = error as Error); }`,
    `let last: any;\ntry { await work(); } catch (error) { last = error; }\nthrow last;`,
    `let last: Error | null;\n({ error: last } = await $try(work()));\nthrow last;`,
    `let last: unknown;\ntry { await work(); } catch (error) { last = error; }\nif (isLate) last = new Error('late');\nthrow last;`,
    `let last: unknown;\ntry { await work(); } catch (error) { last = error as Error; }\nthrow last;`,
    `let last: unknown;\ntry { await work(); } catch (error) { last = isLate ? error : 'late'; }\nthrow last;`,
    `const last: unknown = null;\nthrow last!;`,
    `declare const given: unknown;\nlet last: unknown;\ntry { await work(); } catch (error) { last = given ?? error; }\nthrow last;`,
    `let nothing: unknown;\nlet last: unknown = nothing;\ntry { await work(); } catch (error) { last = error; }\nthrow last;`,
    `let last: unknown;\ntry { await work(); } catch (error) { last = error ?? null; }\nthrow last!;`,
    `const none = isLate ? null : undefined;\nlet last: unknown = none;\ntry { await work(); } catch (error) { last = error; }\nthrow last!;`,
    `let last: unknown = null;\ntry { await work(); } catch (error) { last = error; }\nconst again: unknown = last;\nlet kept: unknown = last!;\nkept = again;\nthrow kept;`,
    `let last: unknown;\ntry { await work(); } catch (error) { const failed = last ?? error;\nlast = failed; }\nthrow last;`,
    `const run = async (last: unknown) => { if (isLate) throw last;\ntry { await work(); } catch (error) { last = error; } };`,
    `const run = async ({ last }: { last: unknown }) => { if (isLate) throw last;\ntry { await work(); } catch (error) { last = error; } };`,
    `const run = async ([last]: unknown[] = []) => { if (isLate) throw last;\ntry { await work(); } catch (error) { last = error; } };`,

    `const fail = (failure: RefusalError) => { throw failure as Error; };`,
    `const fail = (failure: RefusalError) => { throw <unknown>failure; };`,
    `const fail = (failure: RefusalError) => { throw failure as any; };`,
    `const fail = (failure: RefusalError) => { throw failure as RefusalError | null; };`,
    `const fail = (failure: RefusalError) => { const error: Error = failure;\nthrow error; };`,
    `const fail = (failure: RefusalError) => { const error: unknown = failure, last = error;\nthrow last; };`,
    `const fail = (failure: RefusalError) => { const error: any = failure;\nthrow error; };`,
    `const fail = (failure: RefusalError) => { let error: Error = failure;\nthrow error; };`,
    `declare const refusedWith: () => RefusalError;\nthrow refusedWith() as Error;`,
    `declare const refusedWith: () => NotFound;\nthrow refusedWith() as Error;`,
    `throw new TypeError('late') as Error;`,

    `try { await work(); } catch (error) { throw new Error('late', { cause: error }); }`,
    `try { await work(); } catch (error) { const { cause } = input;\nthrow cause; }`,
    `try { await work(); } catch (error) { if (error instanceof Error) throw error.cause; }`,
    `try { await work(); } catch (error) { const cause = error.cause;\nthrow cause; }`,
    `try { await work(); } catch ({ message }) { throw message; }`,
    `const { data } = await $try(work());\nthrow data;`,
    `const { error } = await $try(work(), { or: input, expected: isMissing });\nthrow error;`,
    `const { message } = new RefusalError(refusal);\nthrow message;`,

    `const a = a;\nthrow a;`,
    `const a = b, b = a;\nthrow a;`,
    `const a = b, b = a!;\nif (a instanceof RefusalError) throw a;`,
    `let a = b, b;\nb = a;\nthrow a;`,
  ].map(body => ({ code: sample(body), errors })),
} satisfies Spec;

it('reports a throw of anything but a RefusalError or an error the code caught', () => {
  assert.deepEqual(runSpec('refusalthrow', spec), []);
});

const finding = (body: string) =>
  sample(`declare const findRefusal: () => RefusalError | null;
declare const cached: RefusalError;
try { await work(); } catch (error) {
${body}
}`);

it('reports a branch behind a throw, and names an if instead', () => {
  const failures = runSpec('refusalthrow', {
    rule: refusalthrow,
    typed,
    valid: [
      `const refusal = findRefusal();\nif (refusal !== null) throw refusal;\nthrow error;`,
      `throw new RefusalError(isLate ? refusal : { ...refusal });`,
      `declare const build: () => Promise<RefusalError>;\nthrow await (isLate ? build() : cached);`,
      `throw (isLate ? cached : new Error('late')) as RefusalError;`,
    ].map(body => ({ code: finding(body) })),
    invalid: [
      ...[
        `isLate ? new RefusalError(refusal) : new NotFound(refusal)`,
        `findRefusal() ?? error`,
        `findRefusal() || error`,
        `cached && error`,
      ].flatMap(value => [`throw ${value};`, `throw (${value});`]),
      `throw (findRefusal() ?? cached)!;`,
      `throw (findRefusal() ?? cached) satisfies Error;`,
    ].map(body => ({ code: finding(body), errors: [{ messageId: 'branch' }] })),
  });
  assert.deepEqual(failures, []);
});

it('reports a const that holds a branch, until it has an annotation', () => {
  const failures = runSpec('refusalthrow', {
    rule: refusalthrow,
    typed,
    valid: [
      `const found: RefusalError | null = isLate ? cached : null;\nif (found !== null) throw found;`,
      `const failed: unknown = findRefusal() ?? error;\nif (failed instanceof RefusalError) throw failed;`,
      `let last = isLate ? cached : new NotFound(refusal);\nthrow last;`,
      `const { failure } = isLate ? { failure: cached } : { failure: new NotFound(refusal) };\nthrow failure;`,
    ].map(body => ({ code: finding(body) })),
    invalid: [
      `const found = isLate ? cached : null;\nif (found !== null) throw found;`,
      `const found = findRefusal() ?? error;\nthrow found;`,
      `const found = findRefusal() || cached;\nthrow found;`,
      `const found = isLate && cached;\nif (found instanceof RefusalError) throw found;`,
      `const found = (isLate ? cached : null)!;\nthrow found;`,
      `const found = isLate ? cached : null, last = found;\nif (last !== null) throw last;`,
    ].map(body => ({ code: finding(body), errors: [{ messageId: 'const' }] })),
  });
  assert.deepEqual(failures, []);
});

const failing = (body: string) =>
  sample(
    `class HttpError extends Error {}\ndeclare const fail: (reason: string) => never;\n${body}`,
  );

it('reports a value typed never, also a call that returns it', () => {
  const failures = runSpec('refusalthrow', {
    rule: refusalthrow,
    typed,
    keep: ['HttpError'],
    valid: [],
    invalid: [
      `throw fail('late');`,
      `const failure = fail('late');\nthrow failure;`,
      `declare const failLater: () => Promise<never>;\nthrow await failLater();`,
      `const run = (left: never) => { throw left; };`,
      `const areaOf = (shape: { kind: 'circle' } | { kind: 'square' }) => { switch (shape.kind) { case 'circle': return 1; case 'square': return 2; default: throw shape; } };`,
      `const textOf = (value: string | number) => { if (typeof value === 'string') return value;\nif (typeof value === 'number') return 'number';\nthrow value; };`,
      `throw null!;`,
      `const run = (error: null) => { throw error!; };`,
      `const run = <Left extends never>(left: Left) => { throw left; };`,
    ].flatMap(body => [
      { code: failing(body), errors },
      {
        code: failing(body),
        options: [{ classes: ['HttpError'] }],
        errors: [{ messageId: 'classes' }],
      },
    ]),
  });
  assert.deepEqual(failures, []);
});

it('compares the name of a class, not the module it comes from', () => {
  const failures = runSpec('refusalthrow', {
    rule: refusalthrow,
    typed,
    keep: ['RefusalError'],
    valid: [
      { code: `class RefusalError extends Error {}\nthrow new RefusalError();` },
      {
        code: `class RefusalError extends Error {}\ndeclare const build: () => RefusalError;\nthrow build();`,
      },
    ],
    invalid: [
      {
        code: `const build = <RefusalError,>(run: () => RefusalError) => { throw run(); };`,
        errors,
      },
    ],
  });
  assert.deepEqual(failures, []);
});

it('compares the name a class is declared with', () => {
  const options = [{ classes: ['HttpError'] }];
  const byDefault = `export default class HttpError extends Error {}\nclass NotFound extends HttpError {}\ndeclare const httpFailed: () => HttpError;`;
  const byConst = `const HttpError = class extends Error {};\nclass NotFound extends HttpError {}\ndeclare const httpFailed: () => InstanceType<typeof HttpError>;`;
  const failures = runSpec('refusalthrow', {
    rule: refusalthrow,
    typed,
    keep: ['HttpError'],
    valid: [byDefault, byConst].flatMap(classes => [
      { code: `${classes}\nthrow httpFailed();`, options },
      { code: `${classes}\nthrow new NotFound();`, options },
    ]),
    invalid: [
      ...[byDefault, byConst].flatMap(classes => [
        `${classes}\nthrow new NotFound() as Error;`,
        `${classes}\nconst failure: Error = new NotFound();\nthrow failure;`,
      ]),
      `class Base extends Error {}\nexport { Base as HttpError };\ndeclare const httpFailed: () => Base;\nthrow httpFailed();`,
      `const classOf = () => class extends Error {};\nthrow new (classOf())();`,
    ].map(code => ({ code, options, errors: [{ messageId: 'classes' }] })),
  });
  assert.deepEqual(failures, []);
});

const ownClasses = (body: string) => `
import { RefusalError } from '@honeyglass/utils/ts';
import { HttpError as Failed } from './missing.ts';
class ExitError extends Error {}
class Stopped extends ExitError {}
${body}`;

it('takes the classes of the option in place of RefusalError, and names them', () => {
  const options = [{ classes: ['HttpError', 'ExitError'] }];
  const failures = runSpec('refusalthrow', {
    rule: refusalthrow,
    typed,
    keep: ['ExitError'],
    valid: [
      `throw new Failed();`,
      `throw new ExitError();`,
      `throw new Stopped();`,
      `const fail = (failure: Stopped | null) => { if (failure !== null) throw failure; };`,
      `declare const isLate: boolean;\nconst failure: Error = isLate ? new ExitError() : new Error('late');\nif (failure instanceof ExitError) throw failure;`,
    ].map(body => ({ code: ownClasses(body), options })),
    invalid: [
      `declare const build: () => RefusalError;\nthrow build();`,
      `const fail = (failure: RefusalError) => { throw failure; };`,
    ].map(body => ({
      code: ownClasses(body),
      options,
      errors: [{ message: /HttpError, ExitError/ }],
    })),
  });
  assert.deepEqual(failures, []);
});

const UNKNOWN =
  /declared without a value and annotated 'unknown' that takes nothing else, not even null/;

it('names what to throw instead: RefusalError of @honeyglass/utils/ts', () => {
  const failures = runSpec('refusalthrow', {
    rule: refusalthrow,
    typed,
    valid: [],
    invalid: [
      {
        code: `throw new Error('late');`,
        errors: [
          {
            message:
              /throw new RefusalError\(\{ kind, step, reason, next \}\) with RefusalError from '@honeyglass\/utils\/ts'/,
          },
        ],
      },
      {
        code: `const run = async (last: unknown) => { try { await work(); } catch (error) { last = error; }\nthrow last; };`,
        errors: [{ message: /a parameter annotated 'unknown' does not pass/ }],
      },
      {
        code: `let last: unknown = null;\ntry { await work(); } catch (error) { last = error; }\nthrow last;`,
        errors: [{ message: UNKNOWN }],
      },
      {
        code: `let last: unknown = null;\ntry { await work(); } catch (error) { last = error; }\nthrow last;`,
        options: [{ classes: ['HttpError'] }],
        errors: [{ message: UNKNOWN }],
      },
      {
        code: `const run = (cached: RefusalError) => { throw isLate ? cached : new NotFound(refusal); };`,
        errors: [{ message: /Write an 'if', and let each 'throw' throw one value/ }],
      },
      {
        code: `const run = (cached: RefusalError) => { const failure = isLate ? cached : { ...cached };\nif (failure instanceof RefusalError) throw failure; };`,
        errors: [{ message: /const failure: Error, and check it with instanceof/ }],
      },
      {
        code: `const run = (cached: RefusalError, plain: Error) => { const failure = isLate ? cached : plain;\nif (failure instanceof RefusalError) throw failure; };`,
        errors: [
          {
            message:
              /Where TypeScript infers that same type without the annotation, write an 'if' instead, and let each 'throw' throw one value/,
          },
        ],
      },
    ],
  });
  assert.deepEqual(failures, []);
});

const lint = (option: object) =>
  new Linter().verify('', {
    plugins: { own: { rules: { refusalthrow } } },
    rules: { 'own/refusalthrow': ['error', option] },
  });

it('refuses a wrong option before it lints', () => {
  assert.throws(() => lint({ classes: [] }), /NOT have fewer than 1 items/);
  assert.throws(() => lint({ classes: 'RefusalError' }), /should be array/);
  assert.throws(() => lint({ classes: [''] }), /NOT be shorter than 1 characters/);
  assert.throws(() => lint({ class: ['RefusalError'] }), /Unexpected property "class"/);
});

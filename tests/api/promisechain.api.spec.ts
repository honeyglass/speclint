import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { Spec } from '#tester';
import { runSpec } from '#tester';
import { promisechain } from '#try';

const sample = (body: string) => `
import { readFile as open } from 'node:fs/promises';
import { Missing } from './missing.ts';
declare const read: () => Promise<string>;
declare const say: (text: unknown) => void;
declare const maybe: Promise<string> | undefined;
class Task<Value> extends Promise<Value> {}
interface Schema<Value> { catch(value: Value): Schema<Value>; parse(input: unknown): Value }
interface Registration { catch(answer: (error: unknown) => string): Registration }
${body}`;

const MIXIN = `declare const named: <Base extends new (...run: any[]) => object>(base: Base) => Base & (new (...run: any[]) => { id: string });
class Plain extends Task<string> {}
class Job extends named(Plain) { override then(...run: any[]): any { return run; } }`;

const ALIAS = `type Base = Promise<string> & { id: string };
interface Work extends Base { then(...run: any[]): any }`;

const spec = {
  rule: promisechain,
  typed: {
    tsconfigRootDir: `${import.meta.dirname}/../..`,
    filename: 'tests/api/promisechain.sample.ts',
  },
  valid: [
    `const text = await read();\nsay(text);`,
    `import { $try } from '@honeyglass/utils/ts';\nconst { data, error } = await $try(read());\nif (error !== null) throw error;\nsay(data);`,
    `const { sep } = await import('node:path');\nsay(sep);`,
    `const texts = await Promise.all([read(), open('a.txt', 'utf8')]);\nsay(texts);`,
    `try { await read(); } catch (error) { say(error); }`,

    `declare const name: Schema<string>;\nsay(name.catch('').parse(1));`,
    `declare const on: (event: string, run: () => void) => Registration;\non('tool.call', () => {}).catch(() => 'denied');`,
    `declare const registration: Registration | undefined;\nregistration?.catch(() => 'denied');`,

    `await read().finally(() => { say('closed'); });`,
    `const next = read().then;\nconst { catch: failed } = read();\nsay([next, failed]);`,
    `declare const then: (run: () => void) => void;\nthen(() => {});\nsay(read().toString());`,
    `class Slow<Value> extends Task<Value> { override then(...run: Parameters<Promise<Value>['then']>): any { return super.then(...run); } }`,
    `class Steps { #then(run: () => void) { run(); } start() { this.#then(() => {}); } }`,

    `class Steps { then(yes: () => string, no: () => string) { return yes() + no(); } catch(no: () => string) { return no(); } }\nconst steps = new Steps();\nsteps.then(() => 'a', () => 'b');\nsteps.catch(() => 'b');`,
    `class Steps { then(...steps: (() => void)[]) { return steps; } }\nnew Steps().then(() => {}, () => {});`,
    `class Steps { then(done: () => void): void; then(done: () => void, failed: () => void): void; then() {} }\nnew Steps().then(() => {}, () => {});`,
    `const steps = { then: (yes: () => string, no: () => string) => yes() + no() };\nsteps.then(() => 'a', () => 'b');`,
    `declare class Wrap implements PromiseLike<string> { then: PromiseLike<string>['then'] }\ndeclare const wrap: Wrap;\nwrap.then(say, say);`,
    `declare const query: { then: PromiseLike<string>['then'] } | undefined;\nquery?.then(say, say);`,
    `namespace Own { export interface Promise { then(yes: () => string, no: () => string): string } }\ndeclare const own: Own.Promise;\nown.then(() => 'a', () => 'b');`,
    `declare const copy: Readonly<Promise<string>>;\ncopy.then(say);`,

    `class Job extends Task<string> { static then(...steps: (() => void)[]) { say(steps); } }\nJob.then(() => {});`,
    `class Job<Value> extends Task<Value> { static then(step: string) { say(step); } static catch(step: string) { say(step); } }\ndeclare const kind: typeof Job;\nkind.catch('build');`,

    `interface Steps extends Promise<string> {}\nnamespace Steps { export const then = (step: string) => step; }\nSteps.then('build');`,

    `declare const input: any;\ninput.then(say).catch(say);`,
    `declare const value: unknown;\ndeclare const none: never;\ndeclare const item: {};\nvalue.then(say);\nnone.then(say);\nitem.then(say);`,
    `declare const missing: Missing;\nmissing.then(say);\nundeclared.catch(say);`,
    `const run = <Value, Key extends string>(value: Value, steps: { [Name in Key]: Name }) => [value.then(say), steps.then(say)];`,
    `const run = <Value>(value: Value & Registration) => value.catch(() => 'denied');`,
    `const run = <First extends Second, Second extends First>(value: First) => value.then(say);`,
  ].map(body => ({ code: sample(body) })),
  invalid: [
    ...[
      `read().then(say);`,
      `read().then(say, say);`,
      `read()['then'](say);`,
      `const key = 'then';\nread()[key](say);`,
      `read().then?.(say);`,
      `open('a.txt', 'utf8').then(say);`,
      `const load = async () => 1;\nload().then(say);`,
      `Promise.resolve(1).then(say);`,
      `Promise.all([read(), read()]).then(say);`,
      `import('node:path').then(say);`,
      `import('./missing.ts').then(say);`,
      `new Promise<string>(resolve => { resolve(''); }).then(say);`,
      `const load = () => read().then(text => text.length);`,

      `maybe?.then(say);`,
      `if (maybe !== undefined) maybe.then(say);`,
      `declare const files: { read(): Promise<string> } | undefined;\n(files?.read()).then(say);`,
      `declare const work: Promise<string> | { then(step: string): void };\nwork.then(say);`,
      `declare const work: Promise<any>;\nwork.then(say);`,
      `declare const work: Promise<string> & { id: string };\nwork.then(say);`,
      `const run = <Work extends Promise<string>>(work: Work) => work.then(say);`,
      `const run = <Work extends Promise<string>>(work?: Work) => work?.then(say);`,
      `const run = <Work extends Promise<string>>(work: Work & { id: string }) => work.then(say);`,
      `const run = <Work extends Promise<string> | undefined>(start: () => Work) => start()?.then(say);`,

      `declare const task: Task<string>;\ntask.then(say);`,
      `class Job extends Task<string> { log() { return this.then(say); } }`,
      `class Slow extends Task<string> { override then(...run: any[]): any { return run; } }\nnew Slow(() => {}).then(say);`,
      `class Short<Value> extends Task<Value> { override then(run?: any): any { return run; } }\ndeclare const short: Short<string> & { id: string };\nshort.then(say);`,
      `interface Steps extends Promise<string> {}\nnamespace Steps { export const then = (step: string) => step; }\ndeclare const steps: Steps;\nsteps.then(say);`,
      `declare const work: PromiseLike<string>;\nwork.then(say);`,
      `interface Lazy extends PromiseLike<string> { then(...run: any[]): any }\ndeclare const work: Lazy;\nwork.then(say);`,
      `${MIXIN}\ndeclare const job: Job;\njob.then(say);`,
      `${ALIAS}\ndeclare const work: Work;\nwork.then(say);`,
      `const run = <Base extends Promise<string>>(base: new () => Base) => {\n  class Job extends base { override then(...run: any[]): any { return run; } }\n  return new Job().then(say);\n};`,
    ].map(body => ({ code: sample(body), errors: [{ messageId: 'then' }] })),
    ...[
      `read().catch(say);`,
      `void read().catch(say);`,
      `const text = await read().catch(() => '');`,
      `read()['catch'](say);`,
      `maybe?.catch(say);`,
      `declare const task: Task<string>;\ntask.catch(say);`,
      `declare const work: Promise<string> | Registration;\nwork.catch(() => '');`,
      `${MIXIN}\ndeclare const job: Job;\njob.catch(say);`,
      `${ALIAS}\ndeclare const work: Work;\nwork.catch(say);`,
    ].map(body => ({ code: sample(body), errors: [{ messageId: 'catch' }] })),
    {
      code: sample(`read().then(say).catch(say);`),
      errors: [{ messageId: 'then' }, { messageId: 'catch' }],
    },
    {
      code: sample(`read().then(say).finally(() => {}).then(say);`),
      errors: [{ messageId: 'then' }, { messageId: 'then' }],
    },
  ],
} satisfies Spec;

it('reports a .then or .catch call on a promise', () => {
  assert.deepEqual(runSpec('promisechain', spec), []);
});

it('names what to write instead: await, and $try of @honeyglass/utils/ts for the error', () => {
  const failures = runSpec('promisechain', {
    rule: promisechain,
    typed: spec.typed,
    valid: [],
    invalid: [
      {
        code: sample('read().then(say).catch(say);'),
        errors: [
          { message: /as in const text = await read\(\)/ },
          { message: /await \$try\(read\(\)\) with \$try from '@honeyglass\/utils\/ts'/ },
        ],
      },
      {
        code: sample(
          `interface Lazy extends PromiseLike<string> { catch(failed: () => string): Lazy }\ndeclare const work: Lazy;\nwork.then(say);\nwork.catch(() => '');`,
        ),
        errors: [
          { message: /such as a PromiseLike, goes in as \$try\(async \(\) => read\(\)\)/ },
          { message: /such as a PromiseLike, goes in as \$try\(async \(\) => read\(\)\)/ },
        ],
      },
    ],
  });
  assert.deepEqual(failures, []);
});

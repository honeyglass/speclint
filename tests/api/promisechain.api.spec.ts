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
interface Query { then(done: (rows: string[]) => unknown, failed?: (error: unknown) => unknown): Query; catch(failed: (error: unknown) => unknown): Query }
interface Schema<Value> { catch(value: Value): Schema<Value>; parse(input: unknown): Value }
interface Registration { catch(answer: (error: unknown) => string): Registration }
interface Plan { then(step: string): Plan; catch(step: string): Plan }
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

    `declare const plan: Plan;\nplan.then('build').catch('stop');`,
    `declare const plan: Plan | undefined;\nplan?.then('build');`,
    `declare const plan: { then(): void };\nplan.then();`,
    `declare const plan: { then: string; catch(step: string): void };\nplan.catch('stop');`,
    `declare const steps: { then(step: () => void): void };\nsteps.then(() => {});`,
    `class Builder { then(done: (rows: string[]) => unknown): this { done([]); return this; } }\nnew Builder().then(say);`,
    `declare const steps: { then(step: () => void, name: string): void };\nsteps.then(() => {}, 'build');`,
    `declare const steps: { then(name: string, step: () => void): void };\nsteps.then('build', () => {});`,
    `declare const steps: { then(name: string, step: (text: string) => void): void };\nsteps.then('build', say);`,
    `declare const steps: { then(step: () => void): void; catch(step: () => void): void } | undefined;\nsteps?.catch(() => {});`,

    `declare const steps: { then(name: string, yes: () => string, no: () => string): void };\nsteps.then('build', () => 'a', () => 'b');`,
    `declare const steps: { then(run: (() => void)[], done: () => void): void };\nsteps.then([], () => {});`,
    `declare const steps: { then(done: () => void, ...names: string[]): void };\nsteps.then(() => {}, 'build');`,
    `declare const steps: { then(done: any, failed: any): void };\nsteps.then(() => {}, () => {});`,

    `declare const pipe: { then(...steps: (() => void)[]): void; catch(...steps: (() => void)[]): void };\npipe.then(() => {});\npipe.then(() => {}, () => {});\npipe.then(() => {}, () => {}, () => {});\npipe.catch(() => {});`,
    `declare const pipe: { then<Steps extends (() => void)[]>(...steps: Steps): void };\npipe.then(() => {}, () => {});`,
    `declare const pipe: { then(step: () => void, ...steps: (() => void)[]): void };\npipe.then(() => {}, () => {});`,
    `declare const pipe: { then(...steps: [() => void, () => void]): void };\npipe.then(() => {}, () => {});`,
    `declare const pipe: { then(...steps: [() => void, () => void] | [string]): void };\npipe.then(() => {}, () => {});`,
    `declare const pipe: { then(...steps: Parameters<PromiseLike<string>['then']>): void };\npipe.then(say, say);`,
    `class Branch { then(yes: () => string, no: () => string) { return yes() + no(); } }\nclass Pipe extends Branch { override then(...steps: (() => string)[]) { return steps.join(''); } }\nnew Pipe().then(() => 'a', () => 'b');`,

    `interface Function { id: string }\ndeclare const steps: { then(first: Function, second: Function): void };\ndeclare const step: Function;\nsteps.then(step, step);`,
    `declare const steps: { then(first: CallableFunction, second: CallableFunction): void };\nsteps.then(say, say);`,
    `interface Step extends Function { id: string }\ndeclare const steps: { then(first: Step, second: Step): void };\ndeclare const step: Step;\nsteps.then(step, step);`,
    `class Job extends Task<string> { static then(step: string) { say(step); } }\nJob.then('build');`,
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
      `declare const work: Promise<string> | Query;\nwork.then(say);`,
      `declare const work: Promise<any>;\nwork.then(say);`,
      `declare const work: Promise<string> & { id: string };\nwork.then(say);`,
      `const run = <Work extends Promise<string>>(work: Work) => work.then(say);`,
      `const run = <Work extends Promise<string>>(work?: Work) => work?.then(say);`,
      `const run = <Work extends Promise<string>>(work: Work & { id: string }) => work.then(say);`,
      `const run = <Work extends Promise<string> | undefined>(start: () => Work) => start()?.then(say);`,

      `declare const work: Readonly<Promise<string>>;\nwork.then(say);`,

      `declare const task: Task<string>;\ntask.then(say);`,
      `class Job extends Task<string> { log() { return this.then(say); } }`,
      `class Slow extends Task<string> { override then(...run: any[]): any { return run; } }\nnew Slow(() => {}).then(say);`,
      `class Short<Value> extends Task<Value> { override then(run?: any): any { return run; } }\ndeclare const short: Short<string> & { id: string };\nshort.then(say);`,
      `interface Steps extends Promise<string> {}\nnamespace Steps { export const then = (step: string) => step; }\ndeclare const steps: Steps;\nsteps.then(say);`,
      `declare const work: PromiseLike<string>;\nwork.then(say);`,
      `declare const query: Query;\nquery.then(say);`,
      `declare const work: { then: PromiseLike<string>['then'] };\nwork.then(say);`,
      `declare const work: { then?: PromiseLike<string>['then'] };\nwork.then?.(say);`,
      `declare const work: { then<Done extends typeof say | null>(done: Done, failed: Done): void };\nwork.then(say, null);`,
      `declare const work: { then<Failed extends ((error: Error) => void) | null>(done: () => void, failed?: Failed): void };\nwork.then(() => {});`,
      `declare const work: { then(done: () => void): void; then(done: () => void, failed: (error: unknown) => void): void };\nwork.then(say);`,

      `declare const branch: { then(yes: () => string, no: () => string): string };\nbranch.then(() => 'a', () => 'b');`,
      `declare const branch: { then(yes: (() => string) | null, no?: () => string): string };\nbranch.then(null, () => 'b');`,
      `declare const branch: { then(yes: (() => string) | undefined, no: () => string): string } | undefined;\nbranch?.then(undefined, () => 'b');`,
      `class Branch { then(yes: () => string, no: () => string) { return yes() + no(); } }\nnew Branch().then(() => 'a', () => 'b');`,
      `interface Branch { then(yes: () => string, no: () => string): string }\ninterface Named extends Branch { name: string }\ndeclare const branch: Named;\nbranch.then(() => 'a', () => 'b');`,
      `declare const branch: { then(yes: () => string, no: () => string, ...rest: (() => string)[]): string };\nbranch.then(() => 'a', () => 'b', () => 'c');`,
      `declare const work: { then(done: Function, failed?: Function | null): void };\nwork.then(say, say);`,
      `interface Function { (text: string): void }\ndeclare const work: { then(done: Function, failed: Function): void };\nwork.then(say, say);`,
      `class Branch { then(yes: () => string, no: () => string) { return yes() + no(); } }\nclass Short extends Branch { override then(yes: () => string) { return yes(); } }\nnew Short().then(() => 'a');`,
      `class Pipe extends Task<string> { override then(...steps: (() => void)[]): any { return steps; } }\nnew Pipe(() => {}).then(() => {});`,
      `${MIXIN}\ndeclare const job: Job;\njob.then(say);`,
      `${ALIAS}\ndeclare const work: Work;\nwork.then(say);`,
      `const run = <Base extends Promise<string>>(base: new () => Base) => {\n  class Job extends base { override then(...run: any[]): any { return run; } }\n  return new Job().then(say);\n};`,
      `class Job extends Task<string> { static then(...steps: (() => void)[]) { say(steps); } }\nJob.then(() => {});`,
    ].map(body => ({ code: sample(body), errors: [{ messageId: 'then' }] })),
    ...[
      `read().catch(say);`,
      `void read().catch(say);`,
      `const text = await read().catch(() => '');`,
      `read()['catch'](say);`,
      `maybe?.catch(say);`,
      `declare const task: Task<string>;\ntask.catch(say);`,
      `declare const query: Query;\nquery.catch(say);`,
      `declare const work: Promise<string> | Registration;\nwork.catch(() => '');`,
      `declare const branch: { then(yes: () => string, no: () => string): string; catch(no: () => string): string };\nbranch.catch(() => 'b');`,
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
    ],
  });
  assert.deepEqual(failures, []);
});

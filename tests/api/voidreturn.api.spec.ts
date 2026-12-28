import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { Spec } from '#tester';
import { runSpec } from '#tester';
import { voidreturn } from '#types';

const errors = [{ messageId: 'returnType' }];

const spec = {
  rule: voidreturn,
  valid: [
    `type Done = () => void;`,
    `type Listener = new () => void;`,
    `const run = (done: () => void) => { done(); };`,
    `const done: () => void = () => {};`,
    `const make = (): (() => void) => () => {};`,
    `interface Job { run(): void }`,
    `interface Job { run: () => void; (): void }`,
    `type Job = { run(): void };`,
    `function load(): void; function load(path?: string) {}`,
    `class Job { run(): void; run(path?: string) {} }`,
    `abstract class Job { abstract run(): void; }`,
    `declare function load(): void;`,
    `declare class Job { run(): void; static stop(): void; }`,
    `declare namespace Jobs { function run(): void; }`,
    `declare module 'jobs' { export function run(): void; }`,

    `const load = async (): Promise<void> => {};`,
    `const load = (): Result<void> => save();`,
    `const load = (): void | undefined => {};`,
    `const load = (): void | Promise<void> => {};`,
    `function run(this: void) {}`,
    `const run = (value: void) => {};`,
    `const run = () => { void promise; };`,
    `const run = () => void promise;`,

    `function run() {}`,
    `const run = () => {};`,
    `const run = (): undefined => undefined;`,
    `const run = (): never => { throw error; };`,
    `const isText = (value: unknown): value is string => typeof value === 'string';`,
    `class Job { constructor() {} run() {} get name() { return ''; } set name(value: string) {} }`,
  ].map(code => ({ code })),
  invalid: [
    ...[
      `function run(): void {}`,
      `export function run(): void {}`,
      `export default function (): void {}`,
      `function run<Item>(item: Item): void {}`,
      `function load(): void; function load(path?: string): void {}`,
      `const run = function (): void {};`,
      `const run = (): void => {};`,
      `const run = (): void => save();`,
      `const run = (): (void) => {};`,
      `export const run = <Item,>(item: Item): void => {};`,
      `const run: () => void = (): void => {};`,
      `list.forEach((item): void => { save(item); });`,

      `class Job { run(): void {} }`,
      `class Job { static run(): void {} }`,
      `class Job { #run(): void {} }`,
      `class Job { run(): void; run(path?: string): void {} }`,
      `class Job { run = (): void => {}; }`,
      `class Job { get name(): void {} }`,
      `const Job = class { run(): void {} };`,
      `abstract class Job { abstract stop(): void; run(): void {} }`,
      `const job = { run(): void {} };`,
      `const job = { run: (): void => {} };`,

      `const outer = () => { function inner(): void {} };`,
      `const outer = (): (() => void) => (): void => {};`,
    ].map(code => ({ code, errors })),
    {
      code: `function outer(): void { const inner = (): void => {}; }`,
      errors: [...errors, ...errors],
    },
  ],
} satisfies Spec;

it("reports 'void' as the return type of a function with a body", () => {
  assert.deepEqual(runSpec('voidreturn', spec), []);
});

it('says what to write instead', () => {
  const failures = runSpec('voidreturn', {
    rule: voidreturn,
    valid: [],
    invalid: [
      {
        code: `const run = (): void => save();`,
        errors: [{ message: /^This function .* Leave ': void' out\. .* in braces, as in / }],
      },
    ],
  });
  assert.deepEqual(failures, []);
});

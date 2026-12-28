import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { Spec } from '#tester';
import { runSpec } from '#tester';
import { privatefield } from '#types';

const field = { messageId: 'field' };
const parameter = { messageId: 'parameter' };

const spec = {
  rule: privatefield,
  valid: [
    `class User { #name = ''; }`,
    `class User { static #count = 0; }`,
    `class User { private #name = ''; }`,
    `class User { readonly #id: string; constructor(id: string) { this.#id = id; } }`,
    `class User { name = ''; }`,
    `class User { public name = ''; }`,
    `class User { protected name = ''; }`,
    `class User { readonly name = ''; }`,
    `class User { declare name: string; }`,
    `class User { private = true; }`,
    `class User { static private = true; }`,
    `class User { 'private' = true; }`,

    `class User { private constructor() {} }`,
    `class User { private load() {} }`,
    `class User { private static load() {} }`,
    `class User { private async *['load']() {} }`,
    `class User { private load(): void; private load(path?: string): void {} }`,
    `class User { private get name() { return ''; } }`,
    `class User { private set name(value: string) {} }`,
    `class User { private accessor name = ''; }`,
    `abstract class User { private abstract name: string; }`,

    `class User { constructor(name: string) {} }`,
    `class User { constructor(public name: string) {} }`,
    `class User { constructor(protected name: string) {} }`,
    `class User { constructor(readonly name: string) {} }`,
    `class User { constructor(public readonly name = '') {} }`,

    `const user = { private: true };`,
    `interface User { private: boolean }`,
  ].map(code => ({ code })),
  invalid: [
    { code: `class User { private name: string; }`, errors: [field] },
    { code: `class User { private name = ''; }`, errors: [field] },
    { code: `class User { private name?: string; }`, errors: [field] },
    { code: `class User { private name; }`, errors: [field] },
    { code: `class User { private static count = 0; }`, errors: [field] },
    { code: `class User { static private count = 0; }`, errors: [field] },
    { code: `class User { private readonly id = 1; }`, errors: [field] },
    { code: `class User { private static readonly id = 1; }`, errors: [field] },
    { code: `class User { private declare name: string; }`, errors: [field] },
    { code: `class User { private load = () => {}; }`, errors: [field] },
    { code: `class User { private private = true; }`, errors: [field] },
    { code: `class User { private 'full name' = ''; }`, errors: [field] },
    { code: `class User { private 0 = ''; }`, errors: [field] },
    { code: `class User { private ['name'] = ''; }`, errors: [field] },
    { code: `class User { @logged private name = ''; }`, errors: [field] },
    { code: `class Admin extends User { private level = 1; }`, errors: [field] },
    { code: `const User = class { private name = ''; };`, errors: [field] },
    { code: `abstract class User { private name = ''; }`, errors: [field] },
    { code: `declare class User { private name: string; }`, errors: [field] },
    { code: `class User { private name = ''; private age = 0; }`, errors: [field, field] },

    { code: `class User { constructor(private name: string) {} }`, errors: [parameter] },
    { code: `class User { constructor(private readonly name: string) {} }`, errors: [parameter] },
    { code: `class User { constructor(private name?: string) {} }`, errors: [parameter] },
    { code: `class User { constructor(private name = '') {} }`, errors: [parameter] },
    { code: `class User { constructor(private name = other) {} }`, errors: [parameter] },
    { code: `class User { constructor(@logged private name: string) {} }`, errors: [parameter] },
    { code: `class User { private constructor(private name: string) {} }`, errors: [parameter] },
    { code: `const User = class { constructor(private name: string) {} };`, errors: [parameter] },
    {
      code: `class User { constructor(private name: string, public age: number, private id = 0) {} }`,
      errors: [parameter, parameter],
    },
    {
      code: `class User { private age = 0; constructor(private name: string) {} }`,
      errors: [field, parameter],
    },
  ],
} satisfies Spec;

it("reports 'private' on a field and on a parameter that declares one", () => {
  assert.deepEqual(runSpec('privatefield', spec), []);
});

it('says what to write instead', () => {
  const rewritten =
    /^The parameter 'name' .* declare the field '#name' in the class, with 'readonly' if the parameter has it\. .* this\.#name = name, and use '#name' wherever/;
  const failures = runSpec('privatefield', {
    rule: privatefield,
    valid: [],
    invalid: [
      {
        code: `class User { private name = ''; }`,
        errors: [{ message: /^This field .* Name it '#name' instead,/ }],
      },
      {
        code: `class User { private [name] = ''; }`,
        errors: [{ message: /^This field .* Name it with a word that starts with '#' instead,/ }],
      },
      {
        code: `class User { constructor(private name = '') {} }`,
        errors: [{ message: rewritten }],
      },
      {
        code: `class User { constructor(private readonly name: string) {} }`,
        errors: [{ message: rewritten }],
      },
    ],
  });
  assert.deepEqual(failures, []);
});

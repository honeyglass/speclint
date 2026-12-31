# tester

The door behind `@honeyglass/speclint/rule-tester`: it runs the cases of a rule in the
[three forms](../forms/README.md), and measures the time a rule takes.

## Run the cases of a rule

```ts
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { runSpec } from '@honeyglass/speclint/rule-tester';

it('reports a call of open', () => {
  const failures = runSpec('noopen', {
    rule,
    valid: [{ code: 'read();' }],
    invalid: [{ code: 'open();', errors: [{ messageId: 'open' }] }],
  });
  assert.deepEqual(failures, []);
});
```

- A case is a case of ESLint's `RuleTester`. A place such as `line`, and an `output`, fit one form
  only, so a case names neither.
- `keep` lists the names the rule itself reads, such as `['open']`. The renamed form leaves them.
- A failure shows the `form`, its `code` and the `cause`, the first line of what `RuleTester` threw.
  Its `error` is a `RefusalError` whose `cause` is the thrown value itself.

> [!WARNING]
> `error` is no field a comparison prints, and belongs in none. A failed `assert.deepEqual` prints
> both sides, what a rule threw can hold a whole syntax tree, and the memory Node takes for the
> printout grows with the square of its lines.

## A typed rule

```ts
typed: { tsconfigRootDir: import.meta.dirname, filename: 'sample.ts' },
```

`tsconfigRootDir` is the folder of the `tsconfig.json`. `filename` is a path in it at which no file
stands: the cases are linted under that path. A case with a `filename` of its own, in the same
folder, names a file the project covers. Its code stands in for that file in this case only.

> [!WARNING]
> typescript-eslint keeps the first project of a process. A second `Spec` with another
> `tsconfigRootDir` or `filename` belongs in another process, such as a test file of its own.

## Measure the time of a rule

```ts
const times = await measureRules({ cwd: import.meta.dirname, files: ['.'], config });
times.get('@honeyglass/speclint/leadingnot'); // milliseconds, summed over all files
```

A rule that did not run has no entry, so a caller that holds a rule to a ceiling reports
`undefined` too. The first typed rule that asks for a type pays for the work of the type checker.

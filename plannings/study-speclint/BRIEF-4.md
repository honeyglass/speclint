# Follow-up to the third pass: one bar for all groups

## Why this follow-up

The third pass asked for a declaration that refuses no statement the real rule allows. The six
groups read "allowed" differently, and both readings had a point:

- Some gave a rule up because the declaration refused `const depth = 1; rows.flat(depth);`.
  The ESLint rule does not report that line: it looks at the syntax and sees a name, not `1`.
  But the line does exactly what the rule is against. The compiler follows the value where the
  rule cannot. That is no false report, it is the compiler seeing further.
- Some gave a rule up because the declaration refused `array.sort?.()`,
  `Array.prototype.sort.call(array)` or `ReturnType<typeof array.sort>`. Such forms exist, but
  hardly any project writes them.
- Others left such forms out of `near2.ts` and kept the rule.

So the results of the groups cannot be compared yet. This follow-up puts one bar under all of
them. It sorts every refused statement into one of three kinds:

- `same`: the statement does the very thing the rule reports, and the rule misses it only
  because the value arrives through a `const`, a variable with a literal type, a parameter
  with a literal type or a wrapper. A developer who gets this error learns the same lesson as
  from the rule. Counts FOR the declaration.
- `rare`: correct code in a form that is unusual: an optional call on a method that always
  exists (`node.appendChild?.(x)`), a borrowed method (`Array.prototype.sort.call(a)`,
  `.apply`, `.bind`), `ReturnType<typeof f>` or `Parameters<typeof f>` of the changed function,
  a built-in constructor passed around as a value, a subclass that overrides the changed method.
  Tolerated, and named.
- `wrong`: correct code in a form projects write every day. One such statement rules the
  declaration out. Examples from the second pass: `new Date(time)`, `new Error(reason)`,
  `JSON.stringify(state)`, `names.map(String)`, a result kept in a variable and used later.

When you are unsure between `rare` and `wrong`, it is `wrong`.

## What you do

Only for the rules of your group whose `tight.d.ts` is empty or catches less than it could
BECAUSE of statements that are `same` or `rare`. For a rule you gave up for a `wrong` statement,
or because the needed fact is not in the types at all, nothing changes and you write no file.

For each such rule write **`practical.d.ts`** in its probe folder: the declaration that catches
as much of what the rule reports as it can, refuses no `wrong` statement, and may refuse `same`
and `rare` ones. Usually this is an earlier attempt of yours that you narrowed further only for
those forms. All rules of the third pass for writing a declaration still hold (the advice inline
in `Refused<'unicorn/<name>: …'>`, the real return type in every allowed branch, no mark that
stays on a variable, no signature that breaks `class X extends Date`).

Then make sure the probes show what it refuses:

- If `near.ts` and `near2.ts` hold no `same` statement yet, add one or two to `near2.ts` (the
  reported form through a `const` with a literal value, and through a parameter with a literal
  type). The real rule must not report them; check with `lint-typed.mjs`.
- Keep every `rare` and every ordinary statement that is already there. Remove nothing.
- If you left a form out of `near2.ts` in the third pass because your declaration refuses it
  (for example `declare const x: 0`), put it back now.

Measure with `node U/verify3.mjs practical <name>` and `node U/verify3.mjs practical <G>`. The
line shows which file was measured (`practical.d.ts`, or `tight.d.ts` for a rule without one).
`OVER` is no defect here: it lists the refused statements, and each of them must be `same` or
`rare`. `FLAG` is a defect to repair, as before.

## Shell commands

Unchanged from the third pass, and strict: only `node` with the scripts `verify3.mjs`,
`compile.mjs`, `lint-typed.mjs`, `lint.mjs`, `probe.mjs` under
`plannings/study-speclint` (written out in full, called `U`
above), each with literal arguments, and `mkdir -p <literal absolute path>`. No script of your
own, no variable, no `cd`, no loop, no `node -e`. Read, Grep, Glob, Write and Edit for files.
Delete nothing. You write only `practical.d.ts` and `near2.ts` in the probe folders of your
rules, and your result file.

## The result file

Write `U/out4/group-<G>.json` (create `U/out4` with `mkdir -p`): a JSON array with one object for
EVERY rule of your group, in the group's order:

```json
{
  "name": "no-unnecessary-array-flat-depth",
  "practical": true,
  "catches": "flat(1) on an array whose result is used",
  "refused": [
    { "statement": "const b: number[] = rows.flat(one);", "kind": "same", "why": "one is a const with the value 1; the rule sees only a name" },
    { "statement": "const c: number[] = rows.flat?.(1);", "kind": "rare", "why": "an optional call on a method that always exists" }
  ],
  "note": ""
}
```

- `practical`: `true` when you wrote a `practical.d.ts` for the rule, `false` when the rule
  keeps its `tight.d.ts` as the final answer.
- `catches`: for `true`, which reported forms `practical.d.ts` refuses, in plain words.
- `refused`: for `true`, EVERY statement the measure lists as refused for the rule, copied from
  its output, each with `kind` (`same` or `rare`) and `why` in a few words. Empty for `false`.
- `note`: for `false`, one sentence on why the rule stays as it is (a `wrong` statement, with
  the statement, or the fact that is not in the types).

Be strict with yourself in `kind`: the reader will check each `refused` entry by hand, and one
entry that is ordinary code turns the rule's answer into "cannot be done".

## Your reply

Under 8 lines: for how many rules you wrote a `practical.d.ts`, their names each with what it
catches (`bad-used x/y` from the measure), anything that surprised you, and the path of the
result file.

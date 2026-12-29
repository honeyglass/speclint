
What holds for every rule of the first two rows:

- A declaration catches a call only where its result is used. `list.reverse();` as a statement of
  its own compiles. Two rules catch the docs' examples as they are written, without that limit:
  `no-instanceof-builtins` and `no-prevent-default-in-passive-listener`. So a declaration file adds
  to ESLint and does not replace it.
- Where it catches, it sees further than the rule: the compiler follows a constant, an alias and a
  literal type, such as `rows.flat(depth)` with `const depth = 1`, which the rule lets through.
- "Refuses nothing the rule allows" is measured, not proven: 15 to 30 allowed statements a rule,
  written around the docs' examples.
- The 12 rules of the fourth row are of no use in a TypeScript project: the compiler reports the
  same without them.
- Two rules of the first two rows depend on one judgement, see "Borrowed methods" below. Without
  them the first row holds 35 rules and the second 30.

## How it was measured

- Every rule got a folder of probe files: the docs' failing examples as written (`bad.ts`), the
  same with the result used (`bad-used.ts`), the docs' passing examples (`good.ts`,
  `good-used.ts`) and two files of allowed code close to the reported forms (`near.ts`,
  `near2.ts`).
- Per statement three answers stand beside each other: what the real rule reports, what the
  compiler refuses without the declaration, and what it refuses with it.
- A first pass over all 386 rules gave each a verdict. The 99 rules with a chance got a
  declaration. The first drafts refused allowed code in 98 of the 99, mostly ordinary code such as
  `new Date(time)` or `names.map(String)`; the declarations of the tables below are the narrowed
  ones.
- The goals, in this order: refuse nothing the rule allows, then catch as much as that leaves. An
  empty declaration is a valid result.
- An allowed statement that a declaration refuses was sorted by hand into one of three kinds. One
  `wrong` statement rules the declaration out.

| Kind | What it is |
|---|---|
| `same` | the fault the rule reports, reaching the call through a constant, an alias or a literal type |
| `rare` | an optional call on a method that always exists, `.call` or `.apply` on the changed method, `ReturnType` of it, a built-in constructor passed as a value, a subclass that overrides the changed method, a stand-in for the changed function |
| `wrong` | ordinary correct code |

Sonnet subagents wrote the probe files and the declarations. Every number in this note comes from
the measure run over their files, none from their reports.

The columns of the next two tables:

| Column | Meaning |
|---|---|
| Caught | of the statements the real rule reports in `bad-used.ts`, how many the declaration refuses; `+n tsc` are refused by TypeScript without it |
| As written | the same for `bad.ts`, where a result is often unused |
| Strict | the same for the declaration written to refuse nothing the rule allows; "Caught" is measured with the one that may refuse `same` and `rare` statements |
| Refused | allowed statements of the probe files that the declaration refuses, and how many of them are `same` and `rare` |


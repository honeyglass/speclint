# Third pass: narrow each declaration until it refuses no allowed code

## Where this stands

Your second pass measured the first drafts (`base.d.ts`) against the real ESLint rule. The
result over all six groups: 95 of 99 drafts refuse code the rule allows, and most of that code
is ordinary (`new Date(time)`, `new Error(reason)`, `JSON.stringify(state)`, `names.map(String)`).
So the drafts as they stand are of no use to a project.

That says the drafts were too coarse. It does not yet say the method is. This pass finds out:
for each rule of your group you write a narrowed declaration, `tight.d.ts`, and the question
is how much of what the rule reports it can still catch once it refuses NO allowed code.

A declaration file that refuses allowed code is worthless, because a developer cannot switch
one compiler error off the way they switch a lint rule off. So the order is fixed: first no
false report, then as many true ones as that leaves. A `tight.d.ts` that catches a third of the
rule and refuses nothing allowed is a good result. One that catches all of it and refuses one
ordinary statement is a failed one.

## The technique that makes a declaration narrow (compiled and confirmed)

The first drafts added a signature that matches the bad form and returns `Refused<…>`. Such a
signature also matches every argument typed `any`, every spread, every wider type, and it
changes `ReturnType<typeof f>`. The narrow form decides in the RETURN type instead:

```ts
type IsAny<T> = 0 extends 1 & T ? true : false;

declare function parseInt<R extends number | undefined = undefined>(
  string: string,
  radix?: R,
): IsAny<R> extends true ? number : undefined extends R ? Refused<'radix: pass the radix, as in parseInt(text, 10).'> : number;
```

The signature matches every call and returns the real type for every form the rule allows.
Only the reported form, here "no radix", resolves to the refusal. Read the two files
`U/t2/tight.d.ts` and `U/t2/use.ts`: with them the compiler refuses the two reported lines and
none of the eleven allowed ones, among them an argument typed `any`, one typed `number`, a
callback, `ReturnType<typeof parseInt>` and an optional call.

Rules of thumb that follow from it:

- Capture the argument in a type parameter (`D extends number`) and test the LITERAL type
  (`D extends 1`). A wide type (`number extends D`) and `any` (`IsAny<D>`) get the real return type.
- Return the real type in every allowed branch, exactly as the library declares it. Copy it
  from the library's own declaration; do not approximate it.
- A mark on a return type (a branded `string & {…}`) leaks into variables. Drop the mark, unless
  you can show with `near.ts` and `near2.ts` that it leaks nowhere. Most chains (`a().b()`) can
  then not be caught: say so, that is a result.
- Do not add a constructor or call signature to a class that code may extend (`Array`, `Date`,
  `Error`, `Buffer`, `Promise`): `class X extends Date {}` stops compiling.
- Whatever needs the content of a non-literal string, a callback's body, a regular expression
  or the name of the receiver stays uncaught. Do not approximate it with a wider signature.

## What you write, per rule

In the rule's probe folder, `U/out/chunk-<chunk>/<name>/`. You change no existing file there:
`base.d.ts`, `bad.ts`, `bad-used.ts`, `good.ts`, `good-used.ts` and `near.ts` stay as they are.

**`tight.d.ts`**: the narrowed declaration for this rule, with the advice in the message in the
form `'unicorn/<name>: <what to write instead>.'`, written inline (`Refused<'…'>`, never behind
a type alias, or the compiler prints the alias name instead of the advice).

- If `base.d.ts` already refuses nothing allowed (the measure shows `ok` for it), `tight.d.ts`
  has the same content.
- If nothing can be caught without a false report, `tight.d.ts` holds only the line `export {};`.
  That is a valid result: the rule cannot be done this way.

**`near2.ts`**: at least 3 more statements of allowed code, aimed at YOUR new declaration: the
forms it could still match by mistake (a wider argument type, a literal next to the refused
one, a union, a generic caller, a `readonly` receiver, `any`, a spread, the method taken as a
value and passed on). Same rules as for `near.ts`: one statement per line, the file compiles
without any declaration file, the real rule reports none of it, and it ends with `export {};`
when it has no import. Do not soften it after you see the result: if your declaration refuses
one of its statements, narrow the declaration further, or give that form up.

At most four attempts at `tight.d.ts` for one rule. After the fourth, keep the narrowest
version that refuses nothing allowed, even if that is the empty one.

## How to measure

- `node U/verify3.mjs tight <name>` measures one rule with `tight.d.ts`.
- `node U/verify3.mjs tight <G>` measures your whole group. This is what counts.
- `node U/verify3.mjs base <name>` shows the same for the first draft, to compare.
- `node U/compile.mjs <absolute path>...` compiles any files together (for an experiment).
- `node U/lint-typed.mjs <chunk> <name>` shows what the real rule reports, with and without
  type information. The measure uses the run WITH type information.

Each line of the measure starts with one of three words:

- `ok`: no defect, and no allowed statement is refused. This is the goal for every rule.
- `OVER`: an allowed statement is refused (the lines below, `refused (file): …`, name them).
  Narrow `tight.d.ts` further.
- `FLAG`: a defect of a file (missing, a compiler error of its own, a statement of `near2.ts`
  the real rule reports). Repair the file.

`bad-used x/y` in the line says how many of the y statements the real rule reports are caught.
That number is the result of your work on the rule; it may be low, and it may be 0.

You are done when no line of your group starts with `FLAG` or `OVER`, or when a rule has had its
four attempts.

## Shell commands

A hook (cc-safety-net) checks every shell command, and a command it cannot verify stops and asks
the person to confirm it by hand. All rules of the second pass hold unchanged:

- `U` is shorthand for `plannings/study-speclint`. In a command,
  write the full path out.
- The only shell commands: `node` with one of the scripts `verify3.mjs`, `compile.mjs`,
  `lint-typed.mjs`, `lint.mjs`, `probe.mjs` under that folder, each with literal arguments, and
  `mkdir -p <literal absolute path>`. Several may stand in one command joined with `;`.
- No script of your own, no `bash <script>`, no `python`, no `node -e`. No variable, no `$_`, no
  command substitution, no loop, `eval`, `source`, `sh -c`, `xargs` or `cd`.
- Read with the Read tool, search with Grep and Glob, write with Write and Edit. No `cat`,
  `grep`, `find`, `ls`, `head`, `sed`, no redirection into a file. Delete nothing.
- If a command is refused or asks for confirmation, rewrite it in the literal form; do not try
  a variation.
- You write only `tight.d.ts` and `near2.ts` in the probe folders of your rules, and your
  result file. No installs, no network, no git, no subagents.

## The result file

Write `U/out3/group-<G>.json` (create `U/out3` with `mkdir -p`): a JSON array with one object per
rule of your group, in the group's order:

```json
{
  "name": "prefer-string-slice",
  "core": "part",
  "catches": "every substr() call on a string whose result is used",
  "gaveUp": "substring(): the rule exempts substring(i, i + 1), and the index expression is not in the types",
  "note": ""
}
```

- `core`: `all` (everything the rule reports in `bad-used.ts` is still caught), `part` (some of
  it), `none` (`tight.d.ts` is empty: nothing can be caught without a false report).
- `catches`: in plain words, which forms the narrowed declaration refuses. Empty for `none`.
- `gaveUp`: which reported forms it no longer catches, and the reason. Empty for `all`.
- `note`: anything a reader must know, for example a form you could not test.

The numbers are not yours to write: the measuring script takes them from the files.

## Your reply

Under 10 lines: the count per `core`, the names with `all` and with `part`, how many rules
still show `OVER` after four attempts (with their names), anything that surprised you, and the
path of the result file.

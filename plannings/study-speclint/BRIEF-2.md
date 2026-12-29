# Second pass: does the declaration file refuse code the ESLint rule allows?

## Where this stands

A first pass sorted the 386 rules of `eslint-plugin-unicorn` 81.0.2 by one question: can a
generated declaration file (`.d.ts`) make the TypeScript compiler report what the rule reports?
For 99 rules the answer was yes, at least in part, and each of them has a probe folder with a
`base.d.ts` that was compiled against the rule's documented examples.

That pass measured only half of the question. It showed that the reported examples give an
error. It did not show that allowed code stays free of errors, for two reasons the first pass
found itself:

- A passing example whose result nobody uses gives no error even when the added signature
  matches it. So "the good examples compile" proved less than it seemed.
- A mark that the declaration puts on a return type stays on a variable. `value.trim()` gets a
  mark so that `value.trim().startsWith('-')` can be refused, and then
  `const text = value.trim(); text.startsWith('-')` is refused too, which the rule allows.

You measure that second half for the rules of your group. The measure is the real ESLint rule:
code the real rule does not report is allowed code, and a compiler error on it is a false report.

## Where everything is

All paths are under `plannings/study-speclint` (called `U` below).

- `U/groups/group-<G>.json`: your rules, each with `name`, `chunk` and `verdict`.
- `U/out/chunk-<chunk>/<name>/`: the probe folder of a rule, with `base.d.ts`, `bad.ts`,
  `bad-used.ts`, `good.ts` from the first pass. Read all four before you write anything.
- `U/docs/<name>.md`: the rule's documentation.
- `node_modules/eslint-plugin-unicorn/rules/<name>.js`:
  the rule's source. Read it when you need to know what exactly the rule reports.
- `U/all.json`: the first pass's entry for every rule (`limit` and `note` say what its author
  already saw). Read your rules' entries with the Grep tool, not the whole file.
- `U/probe.mjs`: `node U/probe.mjs <chunk> <name>` compiles every probe file of the folder
  without and with `base.d.ts` and prints the compiler's errors. `--node` as a third argument adds
  the types of Node.js; use it when the first pass's files need `Buffer`, `process` or `node:…`.
- `U/lint.mjs`: `node U/lint.mjs <chunk> <name>` runs the real rule over every probe file of the
  folder and prints the lines it reports.
- `U/verify2.mjs`: `node U/verify2.mjs <G>` measures your whole group and prints one line per
  rule. This is what counts in the end.

## What you write, per rule

Two files in the rule's probe folder. Nothing else in that folder changes: you do not edit
`base.d.ts`, `bad.ts`, `bad-used.ts` or `good.ts`.

**`good-used.ts`**: every passing example of the docs, and in each the result is used with its
real type, as `bad-used.ts` does it for the reported ones: `const a: string = text.slice(1);`.
Take the type the expression has WITHOUT `base.d.ts`. Leave out an example that returns `void`,
and one that is no expression (a loop, an import, a declaration).

**`near.ts`**: at least 5, at most 8 statements of allowed code that touch the same method,
constructor or function that `base.d.ts` declares something for. This file is where a false
report shows, so write it to find one, not to pass. Use the forms real code has, each form
only where it applies to the rule:

1. The first call of a reported chain, kept in a variable without a type annotation and used
   later in an allowed way: `const text = value.trim();` then `const b: boolean = text.includes('x');`
2. That variable used in the very way the chain is reported, if the real rule lets it pass
   (the rule sees only the chain, not the variable): `const c: boolean = text.startsWith('-');`
3. The result passed to a function that takes the plain type: `take(value.trim());` with
   `declare function take(value: string): void;`
4. The result assigned to a variable annotated with the plain type, and a later reassignment:
   `let line: string = value.trim(); line = other;`
5. The same method on a related receiver: a `readonly` array, a tuple, a subclass, a union.
6. The same method with the arguments the rule accepts, including the form its message advises.
7. The method used for something the rule is not about at all (the same name, another purpose).

Rules for both files, so that the measuring script can count:

- One statement per line. A statement is one line at the top level. It does not start with
  `declare`, `import`, `export`, `function`, `type`, `interface` or `class`: lines that do are
  setup and are not counted. Write a case that needs several steps as several one-line
  statements. Never wrap a statement over two lines.
- End each file with `export {};` when it has no import, so that it is a module.
- Each file compiles without `base.d.ts` with no error. If it does not, the file is wrong:
  repair the file.
- The real rule reports no line of either file. If it does, that line is not allowed code:
  replace it. Check this with `lint.mjs`, do not guess it.
- When the documented examples are only reported with an option of the rule, write the option
  object into `options.json` in the probe folder (for example `{"checkInfinity": true}`); both
  scripts read it. Add no `options.json` otherwise.

Do not soften `near.ts` after you see the result. A statement that `base.d.ts` refuses and the
real rule allows is the finding. Remove a statement only when it does not compile without
`base.d.ts` or the real rule reports it.

## How to work

For each rule: read the four probe files and the docs, write the two files, then run
`probe.mjs` and `lint.mjs` for that rule and repair what the rules above ask. When all rules of
your group have both files, run `node U/verify2.mjs <G>`. Every line that starts with `FLAG` names
a defect of a probe file (missing file, a compiler error without `base.d.ts`, a line the real
rule reports, fewer than 5 statements in `near.ts`): repair it and run again, until no line of
your group starts with `FLAG`. Lines that start with `refused:` are findings, not defects.

## Shell commands

A hook (cc-safety-net) checks every shell command, and a command it cannot verify stops and asks
the person to confirm it by hand. Write every command so that it passes:

- `U` in this brief is shorthand for the reader. In a command, write the full path out.
- You need exactly four kinds of shell command, each with literal arguments only:
  `node plannings/study-speclint/probe.mjs <chunk> <name> [--node]`,
  `node plannings/study-speclint/lint.mjs <chunk> <name>`,
  `node plannings/study-speclint/verify2.mjs <G>`, and
  `mkdir -p <literal absolute path>`. Several may stand in one command joined with `;`, each
  written out in full.
- Write no script of your own, in no language, and run none you find in the folders
  (`run.sh`, `gen.py`, `run.mjs`). No `bash <script>`, no `python`, no `node -e`.
- Never a variable (`$U`), never `$_`, never a command substitution, never a loop, `eval`,
  `source`, `sh -c "…"`, `xargs` or `cd`.
- Read files with the Read tool, search with the Grep and Glob tools, not with `cat`, `grep`,
  `find`, `ls`, `head` or `sed` in the shell.
- Create and change files with the Write and Edit tools, not with `cat >`, `echo >`, heredocs or
  `sed -i`.
- Delete nothing. No `rm`, no `mv` over an existing file.
- If a command is refused or asks for confirmation, do not try a variation: rewrite it in the
  literal form above.
- You write only `good-used.ts`, `near.ts` and, where needed, `options.json` in the probe folders
  of your rules, and your result file. No installs, no network, no git, no subagents.

## The result file

Write `U/out2/group-<G>.json` (create `U/out2` with `mkdir -p`): a JSON array with one object per
rule of your group, in the group's order:

```json
{
  "name": "no-unnecessary-string-trim",
  "cause": "mark",
  "note": "trim() returns a marked string, so a trimmed string kept in a variable is refused on a later startsWith(), which the rule allows."
}
```

`cause` says why allowed code is refused, from this list:

- `none`: `verify2.mjs` shows no refused line for the rule, in neither file.
- `mark`: a mark put on a return type stays on the value after the chain ends.
- `wide`: an added signature matches more calls than the rule reports (it cannot see an
  argument's value, a callback's body, or which receiver it is).
- `inherit`: the declaration also hits a subclass, a related type or another API that shares
  the interface.
- `other`: say what in the note.

`note` is one sentence in plain words. For `none` it says which forms of `near.ts` were tried.
The numbers are not yours to write: the measuring script takes them from the files.

## Your reply

Under 10 lines: how many rules have a refused line and how many have none, the names of the
rules with a refused line each with its cause, anything that surprised you, and the path of the
result file.

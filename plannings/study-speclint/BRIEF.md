# Which unicorn rules can the TypeScript compiler enforce through a declaration file?

## The question

`eslint-plugin-unicorn` 81.0.2 has 386 live rules. For each rule of your chunk, find out exactly:
can a declaration file (`.d.ts`) that a tool generates into a project make the TypeScript compiler
itself report what the ESLint rule reports, with the rule's advice inside the error text?

Every "it can" is proven by compiling. Every "it cannot" names its reason from a fixed list. No
answer rests on a guess. The person who reads the result wants to know it exactly.

## Where everything is

All paths are under `plannings/study-speclint` (called `U` below).

- `U/chunks/chunk-<N>.json`: your rules, each with `name` and `description`.
- `U/docs/<name>.md`: the rule's documentation. Its examples are marked `// ❌` (reported) and
  `// ✅` (passes), or stand under "Fail" and "Pass". Read it for every rule.
- `node_modules/eslint-plugin-unicorn/rules/<name>.js`:
  the rule's source. Read it only when the docs leave a doubt about what is reported.
- `U/prelude.d.ts`: the type `Refused<Message>`. The compile helper always adds it.
- `U/probe.mjs`: the one way to compile. `node U/probe.mjs <N> <name>` compiles the probe of one
  rule, the folder `U/out/chunk-<N>/<name>/`, with TypeScript 6.0.3, `strict`, the libraries
  `es2022`, `dom`, `dom.iterable`: first `bad.ts`, `bad-used.ts` and `good.ts` each without
  `base.d.ts`, then `base.d.ts` alone, then each of the three with it. It prints the compiler's
  error lines per run. A third argument `--node` adds the types of Node.js (`Buffer`, `process`,
  `node:fs`). A file that is missing is named and skipped.
- `U/t/base.d.ts`, `U/t/bad.ts`, `U/t/good.ts`: a worked example of the techniques. Read the
  three files first. The compiler gives five errors for `bad.ts` with `base.d.ts` (the three
  lines whose result is unused or goes into `console.log` give none) and no error for `good.ts`.
- An earlier run was stopped after a few minutes. Files that already stand under
  `U/out/chunk-<N>/` are its unfinished work: look at them first, compile them again yourself,
  keep what holds and overwrite the rest. Trust no number you did not get from your own run.
- You write only under `U/out/chunk-<N>/` and the result file `U/out/chunk-<N>.json`. Nothing else: not into the repository
  `the repository root`, not into `U/docs`, not into `/tmp`.
  No installs, no network, no git commands.

## Shell commands

A hook (cc-safety-net) checks every shell command, and a command it cannot verify stops and asks
the person. Write every command so that it passes:

- `U` in this brief is shorthand for the reader. In a command, write the full path out:
  `node plannings/study-speclint/probe.mjs 4 prefer-string-slice`
- You need exactly three kinds of shell command, each with literal arguments only:
  `node plannings/study-speclint/probe.mjs <N> <name> [--node]`,
  `node plannings/study-speclint/validate.mjs <N>`, and
  `mkdir -p <literal absolute path under your output folder>`. Several of them may stand in one
  command joined with `;`, each written out in full.
- Write no script of your own, in no language, and run none that an earlier run left behind
  (`run.sh`, `gen.py`, `run.mjs`). No `bash <script>`, no `python`, no `node -e`.
- Never a variable (`$U`, `"$S"`), never `$_`, never a command substitution, never a loop,
  `eval`, `source`, `sh -c "…"`, `xargs` or `cd`.
- Read files with the Read tool, search with the Grep and Glob tools, not with `cat`, `grep`,
  `find`, `ls`, `head` or `sed` in the shell.
- Create and change files with the Write and Edit tools, not with `cat >`, `echo >`, heredocs or
  `sed -i`. Create a folder with `mkdir -p <literal absolute path>`.
- Delete nothing. No `rm`, no `mv` over an existing file, no `find -delete`.
- If a command is refused or asks for confirmation, do not try a variation of the same trick:
  rewrite it in the literal form above.

## What a declaration file can do (each one compiled and confirmed)

A `.d.ts` can only ADD a signature to an interface, a `…Constructor` interface or a global
function. The added signature is tried first. So the file refuses a form by adding a signature
that MATCHES that form and returns `Refused<'…advice…'>` instead of the real type. The error
then shows where the result is used.

1. **A whole method or function**: a signature that matches every call.
   `interface String { substr(from: number, length?: number): Refused<'unicorn/prefer-string-slice: use String#slice() instead of String#substr().'> }`
2. **One argument form**: a signature that matches only the bad form, by the number of arguments,
   by an argument's type, or by a literal type (`'utf-8'`, `0`, `true`, `undefined`).
   `declare function parseInt(string: string): Refused<'radix: pass the radix, as in parseInt(text, 10).'>;`
3. **A constructor form**: a `new (…)` signature in the `…Constructor` interface.
   `interface ArrayConstructor { new (arrayLength: number): Refused<'…'> }`
4. **A chain of two calls**: make the first call return a branded type
   (`string & { readonly brand: 'x' }`), and add a signature to the second call that matches the
   brand and returns `Refused<…>`. For forms such as `a(b(x))` or `x.b().a()`.
5. **A literal checked by a template type**: an argument of a literal type can be tested with
   template literal types or `Uppercase`/`Lowercase` (`T extends Lowercase<T> ? … : …`), in a
   generic signature.

When you merge into a generic interface, repeat its type parameters exactly (`interface Array<T>`).

## What a declaration file cannot do (each one compiled and confirmed)

- **A call whose result nobody uses.** `list.forEach(f);` and `text.substr(1);` as statements give
  no error: nothing carries the refused type anywhere. The same when the result goes into a
  parameter of type `any` or `unknown` (`console.log(text.substr(1))`).
- **A property.** `interface KeyboardEvent { readonly keyCode: Refused<…> }` is itself an error
  (TS2717, "Subsequent property declarations must have the same type"). A property's type cannot
  be changed, a member cannot be removed.
- **Restricting an argument.** A signature that does NOT match is skipped, and the original
  accepts the call. Only a matching signature that returns `Refused<…>` works.
- **Syntax.** Types see no `else`, no loop form, no operator, no comment, no name's spelling, no
  file name, no import form, no formatting.
- **A value the types do not carry**: the content of a non-literal string, of a regular expression,
  a number that is not a literal type.

## What to do for each rule

1. Read `U/docs/<name>.md`. Say in one sentence what the rule reports.
2. Decide: is the reported thing a call or `new` of a built-in or global API that the types can
   tell apart from the accepted forms (by the receiver's type, the number of arguments, an
   argument's type, a literal argument)? If not: verdict `no` with a reason from the list below.
   No probe is needed for a rule about syntax or style.
3. If it is a candidate, create `U/out/chunk-<N>/<name>/` with:
   - `bad.ts`: every reported example of the docs, as written. Add only what it needs to compile
     (`declare const text: string;` with realistic types, `export {};`). Do not change the
     reported expression. Do not add a use of its result.
   - `bad-used.ts`: the same reported calls, each with its result assigned to a variable that is
     annotated with the type the call returned before (`const result: string = text.substr(1);`).
     Leave out an example whose call returns `void` or `undefined` by its real type.
   - `good.ts`: every passing example of the docs, as written, with the same kind of additions.
   - `base.d.ts`: the declarations for THIS rule only, with the rule's advice in the message, in
     the form `'unicorn/<name>: <what to write instead>.'`.
   Then compile with `probe.mjs` (see "Shell commands"), and note the numbers:
   - without `base.d.ts`: `bad.ts`, `bad-used.ts` and `good.ts` must give no error. If
     `bad.ts` gives an error without `base.d.ts` because TypeScript itself already refuses the
     code (not because a declaration of yours is missing), that is the verdict `compiler`.
   - `base.d.ts` alone must give no error itself.
   - with `base.d.ts`: these three runs give the numbers of the result file.
   Count per file how many of the examples give an error. Count examples, not error lines.
4. At most three attempts at `base.d.ts` for one rule. If the good examples cannot be kept free
   of errors, or the bad ones cannot be matched, stop and give the verdict the numbers show.
5. Never bend an example to get a nicer number. A rule that is caught in 2 of 9 examples is
   reported as 2 of 9.

## Verdicts

- `yes`: with `base.d.ts`, every example of `bad.ts` gives an error as written, and `good.ts`
  gives none.
- `used`: every example of `bad-used.ts` gives an error and `good.ts` gives none, but `bad.ts`
  as written is not fully caught (some results are unused or go into `any`).
- `partial`: `good.ts` gives no error, and some but not all examples of `bad-used.ts` give an
  error. Say which forms are not caught and why.
- `compiler`: TypeScript reports the code already, without any declaration file. Proven by
  `bad.ts` without `base.d.ts`. Name the error code.
- `no`: none of the above. Give one reason:
  - `syntax`: a statement form, control flow, an operator, a literal's spelling, a declaration
    form, destructuring, the structure of a class or function
  - `style`: formatting, naming, casing, comments, the name of a file
  - `module`: an import or export form, a module's structure, the file as a whole
  - `unused-result`: the reported call returns nothing that code uses, so no place carries the error
  - `property`: a property is read or written; no call is involved
  - `value`: it depends on the content of a string, a regular expression or a number that no
    literal type carries
  - `scope`: it needs to follow variables: where one is declared, changed, used or unused
  - `non-ts`: it concerns HTML, CSS, JSON, Markdown, JSX attributes or another language
  - `false-positives`: you tried, and a signature cannot tell the bad forms from the good ones
    (name the good example that breaks)
  - `other`: say what in one sentence

## The result file

Write `U/out/chunk-<N>.json`: a JSON array with one object per rule of your chunk, in the chunk's
order, every rule present:

```json
{
  "name": "prefer-string-slice",
  "reports": "String#substr() and String#substring()",
  "verdict": "used",
  "reason": null,
  "technique": 1,
  "bad": { "total": 4, "caught": 3 },
  "badUsed": { "total": 4, "caught": 4 },
  "good": { "total": 3, "ok": 3 },
  "sampleError": "bad.ts(2,7): error TS2322: Type 'Refused<\"unicorn/prefer-string-slice: …\">' is not assignable to type 'string'.",
  "limit": "A call whose result is unused, such as text.substr(1); as a statement, is not caught.",
  "note": ""
}
```

- For `no`: `reason` is one key of the list, `technique`, `bad`, `badUsed`, `good` and
  `sampleError` are `null` unless you built a probe, `limit` is `null`, `note` says in one sentence
  what in the rule makes it so.
- `sampleError` is one line copied from the compiler's real output, never written by hand.
- Check the file before you finish:
  `node plannings/study-speclint/validate.mjs <N>`
  It must print every rule of your chunk and no line that starts with `PROBLEM`. Fix each
  problem in the result file (by a new probe run where a number is in doubt, never by changing a
  number to fit), and run it again.

## Your reply

Under 12 lines: the count per verdict, the names with `yes`, `used`, `partial` and `compiler`,
anything that surprised you, and the path of the result file.

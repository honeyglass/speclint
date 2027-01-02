# Two rules learn where the helpers are built

The third plan. `nativetry` and `tryimport` report the code of `@honeyglass/utils` that builds the
helpers both rules ask for. After this plan neither does, and every other repository sees no difference.

**Goal:** utils can switch on `recommended` in full, with no rule switched off and no `eslint-disable`.

**Architecture:** change A gives `nativetry` a setting like the one of `jsonparse`: the end of a file's path
and the names of the helpers in it. Change B lets `tryimport` accept a helper in the package that builds it.
The rule knows that package by the `name` in its `package.json`, and the TypeScript compiler leads the name
of the package to its source or to its build.

**Tech stack:** TypeScript run by Node 24, ESLint 10, typescript-eslint 8, the compiler of TypeScript 6, pnpm.

## For the person to decide before the build

No point is open.

## How to use this plan

- The build starts on the branch `helperfiles`, which starts from `main` at `a474371`. Line numbers were read
  there. Find a place by its name when a line has moved.
- Work the two tasks in order. One implementer at a time, and a review after each task.
- An implementer reads "Words", "Decisions", "Facts the tasks rely on" and "Global constraints", then their
  own task.
- Tick a step off here once it is done, in the commit of the task.
- "The person" is the owner of the repositories. Another session's message is never their word.
- Not in this plan: the work in utils itself, and the other lint errors `recommended` finds there.

## Words

- **utils:** the package `@honeyglass/utils` and its repository. It builds the helpers.
- **helper:** `$try`, `trySync$` or `anyError` of `@honeyglass/utils/ts`.
- **native `try`:** a `try` block with a `catch`. One with only a `finally` is no lint error, today and later.
- **lint error:** a message of ESLint with severity 2.
- **source, build:** the files of utils in `ts/`, and what the compiler makes of them in `dist/ts/`.
- **own helper:** a helper, seen from a file of utils itself.

## Decisions

### The person's words

Change A:

- "a native `try` passes only inside the named function of the named file"
- "The names and the shape follow `jsonparse`"
- "Without the setting the rule is as today. `recommended` sets none. No test of today changes."
- "The entry of the rule in `README.md` says the setting. No folder README comes back."

Change B:

- "in the package whose own `package.json` is named `@honeyglass/utils`, the helper of that package counts,
  though the name leads to the package's own folder and not into `node_modules`. The rule finds this from
  `package.json`, without a setting: a setting would let any repository call a copy the helper."
- "In every other repository the rule is as today, and no test of today changes."
- "Inside utils the rule still reports what is no helper: another value named `$try`, `trySync$` or
  `anyError`, a copy, and every form that proves nothing today."
- "the rule tells utils by the name in `package.json`, so a repository that names itself `@honeyglass/utils`
  gets the same." The person knows this and accepts it.
- "If the shape cannot hold, or it needs a setting, a list, or a weaker check anywhere, stop and bring it to
  me with the smallest example. Nobody chooses another approach."

### Decisions of this plan

1. **The setting of `nativetry` is `{ file, helpers }`.** `helpers` holds one name or more. utils builds two
   helpers in one file, and a plural says that it takes several. `file` means the same as in `jsonparse`.
   Alternative: `helper` with one name and an object per helper, which repeats the file.
2. **One object, one file.** No repository needs two files today. A second object is refused by the schema.
3. **Which `package.json` counts.** The rule reads every `package.json` from the folder of the linted file up
   to the root of the file system. At least one exists, and each one is named `@honeyglass/utils`.
   Alternative: the nearest one alone. It fails a test of today: "an own folder with the manifest of the
   package" (`tests/api/origin.api.spec.ts:896-909`) holds a folder `core/` with such a `package.json` in
   another repository, and its helper has to stay a lint error. The cost: a `package.json` with another name
   above a checkout of utils brings the lint errors back there. It never lets more through.
4. **The declaration of a helper counts too, in utils only.** `ts/try-catch/api.ts` has to write
   `export async function $try` somewhere. A `function` or a `const` counts when the package exports that same
   value under that name.
5. **Only `tryimport` counts an own helper.** `tryawait`, `trycause` and `refusalthrow` stay as today inside
   utils, since the person names `tryimport` and expects every other number as before. Alternative: all four
   rules count it. Measured on a copy of utils, that brings 18 new lint errors of `trycause`, 16 of them in
   tests of `$try` that read the error on purpose.
6. **The name of the package is one constant.** `UTILS_PACKAGE` in `core/limits.ts`; `UTILS_MODULE` is built
   from it.

## The allowed sets

Each list is closed: what stands in no line is a lint error as today. The reviewer derives the set from the
code and compares.

### Change A: a native `try`

It passes when all three hold:

1. the option is set,
2. the path of the linted file ends in `file` at a folder boundary (`endsWithPath`),
3. a function around the `try` has one of the names in `helpers` (`isInFunction`): a function declaration of
   that name, or an arrow function or function expression that stands directly in a variable of that name.

| Case | Result |
|---|---|
| a callback or a nested function inside the helper | passes |
| a nested function with the name of a helper, in the named file | passes, as in `jsonparse` |
| a function of the same name in another file | lint error |
| the named file without the function, or a `try` beside it | lint error |
| `const $try = wrap(() => …)`, a class method or an object member `$try` | lint error |
| a function expression with the inner name `$try` in another variable | lint error |
| `file: ''` | allows nothing |
| a missing key, an empty list, an empty name, another key | ESLint refuses the config |

### Change B: a name of a helper inside utils

"Inside utils" means decision 3. There, a name passes in these places:

1. every form that passes today, where `@honeyglass/utils/ts` or a file that hands the helper on leads to an
   own helper: `import { $try } from '…'`, `export { $try } from '…'`,
   `const { $try } = await import('…')`, and each use of such a name. The helper has a declaration at the top
   level of a file, so a `declare module` alone makes none,
2. the declaration of an own helper, and its uses in that file: each declaration of the value is a `function`
   or a plain `const` at the top level of the linted file, and the package exports that value under that name.

| Case | Result |
|---|---|
| another value named `$try`, `trySync$` or `anyError` | lint error |
| a copy of a helper, in `ts/` or in `tests/`, and an import of it | lint error |
| a rename, a member such as `utils.$try`, every other form that proves nothing today | lint error |
| a helper declared by `let`, a class or a pattern | lint error |
| a `declare module` that adds to a helper the package has: it, and the declaration it merges with | lint error |
| a `declare module` that adds a helper the package does not have: it, and an import of that name | lint error |
| a test that imports the source by `../ts/index.ts` | lint error: from there the package name leads to the build |
| a `package.json` above the file has another name, no `name` or cannot be read by the compiler | as today |
| no `package.json` above the file | as today |
| a folder in `node_modules`, or a link to a checkout of utils, in another repository | as today |

The last row is a case of the same kind that nobody had shown. A linked checkout of utils counts for the other
repository as an installed package, as today. No declaration in that repository becomes a helper by it.

## Facts the tasks rely on

**`nativetry` and `jsonparse`**

- `try/nativetry.ts:13` has `schema: []`. Lines 15 to 20 report each `TryStatement` with a `handler`.
- `schema/jsonparse.ts:18-32` has the schema of its option, with `additionalProperties: false` and both keys
  required. Lines 56 to 60 decide with `endsWithPath` and `isInFunction`.
- `core/path.ts:5-6` compares whole folders, takes `\` for `/`, and matches nothing for an empty suffix.
  `core/resolver.ts:89-103` holds `isInFunction`. `#core` exports both.
- `errors/refusalthrow.ts:33-48` has the option with an array: `minItems: 1`, and `minLength: 1` per item.
- `tests/api/recommended.api.spec.ts:187-194` holds that `recommended` sets `nativetry` without an option.

**`tryimport`**

- `core/origin.ts` decides the origin of a name. `originOf` (31-40) takes a name the file declares,
  `originOfExport` (43-51) one in `export … from`, `helperIn` (88-94) compares the value with the exports of
  the file the package leads to, and `packageFile` (126-141) finds that file. Today it accepts a file only when
  the compiler calls it an external library.
- `calledHelper` (73-76) serves `tryawait`, `trycause` and `refusalthrow` through `core/trycall.ts:17-21`.
- The tests of these forms are `tests/api/origin.api.spec.ts` and `tests/api/tryimport.api.spec.ts`. The
  setups in `SETUPS` of the first build a whole project each.
- No source folder imports a `node:` module. Files are read through `ts.sys`.

**How source and build are both the helper**

- A package may import itself by its name. The compiler then reads the `exports` of the nearest `package.json`
  and does not call the file an external library.
- In utils, `exports` leads `./ts` to `dist/ts/index.d.ts`. `tsconfig.json` has `rootDir: "ts"` and
  `outDir: "dist/ts"`, and with these the compiler leads a built file of the project back to its source.
  `tests/tsconfig.json` sets `rootDir: ".."`, so there it stays at the build.
- So the package name leads from `ts/` to `ts/index.ts`, and from `tests/` to `dist/ts/index.d.ts`. For each
  name the rule asks the compiler where the package name leads from the linted file, and compares the value with
  the exports of that one file. It needs no list of pairs and no setting.
- The compiler keeps its answers in a cache. The `package.json` files are read again for each name.

**The proof on a copy of utils**

Done before the build, with both changes built in a throwaway clone of this repository and a copy of utils at
`f59d1bf84c5769e1e4e5200e25c46d4bc1b1e58a`. `pnpm-workspace.yaml` of the copy was not changed.

| Run | Result |
|---|---|
| today | 154 lint errors: `tryimport` 55, `nativetry` 2, `jsonparse` 2, 13 parsing errors |
| changes A and B, no settings | `tryimport` 0, every other rule the same number |
| changes A and B, the config utils will have | 84: `tryimport` 0, `nativetry` 0, `jsonparse` 1, no parsing error |
| counter-cases in `ts/` and `tests/` | 17 lint errors of `tryimport`, in every counter-case |
| `anyError` taken out of the exports, and added by a `declare module` in `ts/` and in `tests/` | 6 more, at each declaration and each import |
| another name in `package.json`, all counter-cases included | 156 messages, word for word those of today |

In the clone of this repository all 249 tests passed, 13 of them new, and every other check was green.
`tryimport` took 5.8 ms in `pnpm run speed`, with a ceiling of 50 ms.

**What utils will hold in its ESLint config**

```ts
'@honeyglass/speclint/jsonparse': ['error', { file: 'ts/json/api.ts', helper: 'parseJson' }],
'@honeyglass/speclint/nativetry': ['error', { file: 'ts/try-catch/api.ts', helpers: ['$try', 'trySync$'] }],
```

**What utils has to keep in its `tsconfig.json`**

- `rootDir` and `outDir` have to lead `dist/ts` to `ts`. Measured: `"."` and `"dist/ts"` bring 18 lint errors of
  `tryimport` back, `"."` and `"dist"` bring none.
- `eslint.config.ts` in the `include` of today's `tsconfig.json` is enough for ESLint, but the build of utils
  then ends with TS6059, since the file is outside `rootDir`. The work in utils has to solve that.

## Global constraints

**Commands (cc-safety-net)**

- No program text goes to an interpreter or shell inside a command: no heredoc, no `-c`, `-e` or `node -p`, no
  `eval`, no pipe into an interpreter, no `awk` or `sed` program, no process substitution, no command built
  from `$(…)` or a variable, no shell loop over a variable, no `sed -i`, no `cat >>`, no `--jq` with an
  expression.
- A script is a file written with the Write tool into the scratch folder and run by its literal absolute path.
  Files are changed with Edit or Write. Lines are read with the Read tool: no `sed -n`, no `cat`, no
  `grep -A`, `-B` or `-C`.
- No backtick inside double quotes in a command. Absolute paths, and no `cd` in a command.
- No `git checkout --`, `git restore`, `git stash`, `git reset --hard`, `git clean`.
- A stopped or denied command is not rephrased and not split. Report it.

**Runs**

- Every test run, type check, build, lint run and install goes through the guard:
  `node <checkout>/.superpowers/sdd/base/guard.ts <command> [argument...]`, with the absolute path of this
  checkout in place of `<checkout>`. Read `guard.ts` once before the first call, and nothing else in
  `.superpowers/`. Nobody goes around it; if it stops a run, report that.
- `guard.log` beside it holds one line of another session. Nobody changes the file. If a run adds a line, quote
  it in the report.
- Run one test file with `pnpm --dir <checkout> exec node --test tests/api/<name>.api.spec.ts`. Two tests of
  `trycause` fail when they start in another folder, today too.
- No mutation tests.
- "All checks" of a task are these, each through the guard: `pnpm run build`, `pnpm run typecheck`,
  `pnpm run test`, `pnpm run test:e2e`, `pnpm run lint`, `pnpm run speed`, `pnpm run format:check`.
  After the commit `git status --porcelain --ignored -- dist/` names no file.

**Work**

- One implementer at a time, every round with a review. Every subagent runs with model "opus" and effort
  "high".
- Implementers commit with `mcp__lean-code__message_guide` and `mcp__lean-code__commit`, with no session link
  and no co-author line, and never push. If the commit tool refuses a file, stop and report it.
- The coordinator pushes `helperfiles` after clean reviews. Nothing goes to `main` without the person's word.
  Nobody rewrites the history of a pushed branch.
- Write each decision of your own down when you make it, and report it.

**Security**

- No check is weakened to make something pass: no test removed or loosened, no rule switched off, no
  `eslint-disable`, and no change in `pnpm-workspace.yaml`, `package.json`, `pnpm-lock.yaml`, a workflow,
  `.github/dependabot.yml` or `SECURITY.md`. Only the person adds to an allow-list or approves an exception.
- The tasks add cases and edit none of today.
- The repository is public. A gap someone can attack today, and a crash or a hang someone can cause from
  outside, goes to the person in conversation, and into no file, commit, message or log. Unsure whether
  something is one: tell the coordinator before you write it down.
- Nothing private goes into a request to an outside service or into a committed line: no name, no email
  address, no path of a machine. No `npm view` and no `pnpm view`.
- Nothing is built for a relative path into `node_modules` whose folder is a link. The person closed that.

**Where nobody writes**

- The checkouts of lean-code, lab, utils, adx, oriko, actions and skills, with no `git fetch` and no `git pull`
  there. `~/.claude/`, `~/.codex/` and every folder `.claude/`. Nobody starts a Claude session.

**Text**

- Everything stays in `README.md`. No folder `docs/`, no README in a folder that has none, no new item in
  `TODO.md`.
- The rules in `~/.claude/rules/` hold. The word is "lint error". Plain words, short sentences.

## Review focus

Input a user will meet and a task could miss. Each line names what holds it.

1. A path on Windows, and a folder whose name only ends like the one in `file`, such as `hardcore/try.ts`
   (task 1).
2. An option with a typo in a key: ESLint refuses the config and lints nothing (task 1).
3. A folder in another repository whose `package.json` takes the name `@honeyglass/utils` (task 2, and the test
   of today).
4. A `package.json` that is broken or has no `name`: the rule answers as today and does not end with an error
   (task 2).
5. A build of utils that stays the same while the source changes: from `tests/` the build counts, from `ts/`
   the source (task 2, "the package itself").

---

## Task 1: `nativetry` takes the helpers of a file

**Files:** change `try/nativetry.ts`, `tests/api/nativetry.api.spec.ts` and the entry of the rule in
`README.md` (234-274). `pnpm run build` changes `dist/`.

**Interfaces:**

- Consumes from `#core`: `endsWithPath(path, suffix)` and `isInFunction(context, node, name)`, called as in
  `schema/jsonparse.ts`.
- Produces: the option `{ file: string; helpers: string[] }` of `@honeyglass/speclint/nativetry`.

- [x] Add these two tests to `tests/api/nativetry.api.spec.ts`, above "names what to write instead". `errors` is
      the constant the file already has. Edit no case of today.

```ts
const FILE = 'core/try.ts';
const options = [{ file: FILE, helpers: ['$try', 'trySync$'] }];
const CAUGHT = `try { return work(); } catch (error) { return say(error); }`;

const withHelpers = {
  rule: nativetry,
  keep: ['$try', 'trySync$'],
  valid: [
    { code: `export async function $try() {\n  ${CAUGHT}\n}` },
    { code: `export const trySync$ = () => {\n  ${CAUGHT}\n};` },
    { code: `export const trySync$ = function () {\n  ${CAUGHT}\n};` },
    {
      code: `export const $try = () => {\n  const run = () => {\n    ${CAUGHT}\n  };\n  return run();\n};`,
    },
    { code: `export const $try = () => pages.map(() => {\n  ${CAUGHT}\n});` },
    { code: `export const $try = () => {\n  ${CAUGHT}\n};`, filename: '/project/core/try.ts' },
    { code: `export const $try = () => {\n  ${CAUGHT}\n};`, filename: 'C:\\project\\core\\try.ts' },
  ].map(test => ({ filename: FILE, options, ...test })),
  invalid: [
    { code: `export const load = () => {\n  ${CAUGHT}\n};` },
    { code: `export const anyError = () => {\n  ${CAUGHT}\n};` },
    { code: `try { work(); } catch {}\nexport const $try = () => work();` },
    { code: `export const $try = () => work();\nexport const load = () => {\n  ${CAUGHT}\n};` },
    { code: `export const $try = wrap(() => {\n  ${CAUGHT}\n});` },
    { code: `export const load = function $try() {\n  ${CAUGHT}\n};` },
    { code: `export const helpers = { $try() {\n  ${CAUGHT}\n} };` },
    { code: `export class Runner { $try() {\n  ${CAUGHT}\n} }` },
    { code: `export const $try = () => {\n  ${CAUGHT}\n};`, filename: 'lib/try.ts' },
    { code: `export const $try = () => {\n  ${CAUGHT}\n};`, filename: 'hardcore/try.ts' },
    {
      code: `export const $try = () => {\n  ${CAUGHT}\n};`,
      options: [{ file: '', helpers: ['$try'] }],
    },
    { code: `export const $try = () => {\n  ${CAUGHT}\n};`, options: [] },
  ].map(test => ({ filename: FILE, options, ...test, errors })),
} satisfies Spec;

it('lets a native try through only inside a helper the option names, in its file', () => {
  assert.deepEqual(runSpec('nativetry', withHelpers), []);
});

it('refuses an option that names no helper', () => {
  const wrong = [
    {},
    { file: FILE },
    { helpers: ['$try'] },
    { file: FILE, helpers: [] },
    { file: FILE, helpers: [''] },
    { file: FILE, helpers: '$try' },
    { file: FILE, helper: '$try' },
    { file: FILE, helpers: ['$try'], helper: '$try' },
  ];
  const valid = wrong.map(option => ({ code: 'work();', options: [option] }));
  const failures = runSpec('nativetry', { rule: nativetry, valid, invalid: [] });
  const refused = failures.filter(({ form }) => form === 'written');
  // The code holds no `try`, so nothing but its option fails a case.
  assert.equal(refused.length, wrong.length);
});
```

- [x] Run `tests/api/nativetry.api.spec.ts`. The first new test fails, since the rule takes no option. The
      second passes already for that same reason, and has to pass at the end.
- [x] Give the rule its `schema`: one object, `file` a string, `helpers` an array with `minItems: 1` and items
      with `minLength: 1`, both keys required, `additionalProperties: false`. The descriptions follow
      `jsonparse`: "the helpers' path, matched as a suffix of the linted file's path, such as 'core/run.ts'" and
      "the names of the helpers in that file, such as 'run'".
- [x] In `create`, a `TryStatement` with a `handler` is a lint error unless the option is set,
      `endsWithPath(context.filename, file)` holds and `isInFunction` holds for one of `helpers`. Read the option
      as `unknown` and narrow it by its keys: ESLint has checked it against the schema before. The message stays
      word for word.
- [x] Both new tests pass, and all tests of today with them.
- [x] Add this at the end of the entry `nativetry` in `README.md`, after the sentence that ends with "Inside the
      function you pass to `$try` it cannot do that.":

````md
If your repository builds helpers of its own for this, name them in `eslint.config.ts`. These functions
may then hold a native `try` with a `catch`, in that file only. `file` is the end of the file's path:

```ts
{
  rules: {
    '@honeyglass/speclint/nativetry': ['error', { file: 'core/run.ts', helpers: ['run', 'runSync'] }],
  },
},
```
````

- [x] All checks green. `dist/` changes in `try/nativetry.js`, `try/nativetry.d.ts` and `plugin/index.d.ts`, and
      goes into the same commit. Commit: `feat(try): let nativetry take the helpers of a file`.

**The reviewer** derives from the code which native `try` passes and compares it with "Change A: a native
`try`". They check that the diff of the test file only adds lines, that `plugin/recommended.ts` is unchanged, and
that the README says what the code does. `tests/api/readme.api.spec.ts` holds of an entry its anchor, its first
line, its place and its id, and nothing of its text.

---

## Task 2: `tryimport` accepts the helpers of utils inside utils

**Files:** change `core/limits.ts`, `core/origin.ts`, `tests/api/origin.api.spec.ts`, the entry `tryimport` in
`README.md` (379-428), `plannings/base.md` (692-693) and `plannings/rollout.md` (71-72). `pnpm run build`
changes `dist/`. `try/tryimport.ts` stays as it is.

**Interfaces:**

- Consumes: nothing of task 1.
- Produces in `core/limits.ts`: `UTILS_PACKAGE = '@honeyglass/utils'`, and `UTILS_MODULE` built from it with the
  value of today.
- Produces in `core/origin.ts`, none of it exported:
  - `packageFile(context, types): { path: string; isOwn: boolean } | undefined`
  - `isInUtils(filename: string): boolean`
  - `declaredHelper(context, types, def: Scope.Definition): string | undefined`
  - `fileOf(declaration: ts.Node): ts.SourceFile | undefined`
- The signatures of `originOf`, `originOfExport`, `isTypeAt` and `calledHelper` stay.

- [x] Add these constants above `SETUPS` in `tests/api/origin.api.spec.ts`. The names they use are in the file.

```ts
/** The package itself, as its repository holds it: the source, the build and the two projects. */
const OWN_PACKAGE = {
  utils: 'missing',
  manifest: {
    name: '@honeyglass/utils',
    exports: { './ts': { types: './dist/ts/index.d.ts', default: './dist/ts/index.js' } },
  },
  options: { rootDir: 'ts', outDir: 'dist/ts' },
  files: {
    'tests/tsconfig.json': {
      extends: '../tsconfig.json',
      compilerOptions: { rootDir: '..' },
      include: ['.'],
    },
    // For a file of no project typescript-eslint reloads every project, which takes seconds here.
    'dist/tsconfig.json': { extends: '../tsconfig.json', include: ['.'], exclude: [] },
    'ts/index.ts': `export { $try, trySync$ } from './api.ts';\n`,
    'ts/api.ts': `${COPY}export const trySync$ = (work: () => unknown) => work();\nexport const run = trySync$(() => $try(1));\n`,
    'ts/use.ts': `import { $try } from './index.ts';${use('$try')}`,
    'ts/name.ts': DIRECT,
    'tests/use.ts': DIRECT,
    'tests/load.ts': `const { $try } = await import('${PACKAGE}');${use('$try')}`,
    'dist/ts/index.d.ts': `export { $try, trySync$ } from './api.ts';\n`,
    'dist/ts/api.d.ts': `${COPY_TYPES}export declare const trySync$: (work: () => unknown) => unknown;\n`,
  },
} satisfies Project;

/** A folder with the manifest of the package, in a project with the `package.json` of each case. */
const folderBelow = (manifest: unknown): Project => ({
  files: {
    'package.json': manifest,
    'core/package.json': {
      name: '@honeyglass/utils',
      type: 'module',
      exports: { './ts': './try.ts' },
    },
    'core/try.ts': COPY,
    'core/self.ts': `export { $try } from '${PACKAGE}';`,
  },
});
```

- [x] Add these eleven setups at the start of `SETUPS`. Edit no setup of today.

```ts
'the package itself': {
  ...OWN_PACKAGE,
  // `refusalthrow` takes the error for one of no helper: only `tryimport` counts the own helper.
  rules: {
    'ts/index.ts': [],
    'ts/api.ts': [],
    'ts/use.ts': UNSEEN,
    'ts/name.ts': UNSEEN,
    'tests/use.ts': UNSEEN,
    'tests/load.ts': UNSEEN,
  },
},
'the package itself and what is no helper in it': {
  ...OWN_PACKAGE,
  files: {
    ...OWN_PACKAGE.files,
    'ts/value.ts': `export const $try = 1;`,
    'ts/copy.ts': COPY,
    'ts/taken.ts': `import { $try } from './copy.ts';\nexport const run = $try;`,
    'ts/space.ts': `import * as utils from './index.ts';\nexport const run = utils.$try(1);`,
    'ts/renamed.ts': `import { $try as attempt } from './index.ts';\nexport const run = attempt;`,
    'ts/swapped.ts': `import { trySync$ as $try } from './index.ts';\nexport const run = $try;`,
    'ts/any.ts': `export const anyError = () => true;`,
    'tests/source.ts': `import { $try } from '../ts/index.ts';\nexport const run = $try;`,
    'tests/copy.ts': COPY,
  },
  rules: {
    'ts/value.ts': NAMED,
    'ts/copy.ts': NAMED,
    'ts/taken.ts': NAMED,
    'ts/space.ts': NAMED,
    'ts/renamed.ts': NAMED,
    'ts/swapped.ts': NAMED,
    'ts/any.ts': NAMED,
    'tests/source.ts': NAMED,
    'tests/copy.ts': NAMED,
  },
},
'the package itself and a declaration that merges with the helper': {
  ...OWN_PACKAGE,
  files: {
    ...OWN_PACKAGE.files,
    'ts/more.ts': `declare module './api.ts' {\n  export function $try(work: string): string;\n}\nexport {};`,
  },
  rules: { 'ts/more.ts': NAMED, 'ts/api.ts': NAMED, 'ts/use.ts': UNSEEN },
},
'the package itself and a declaration that adds a helper it lacks': {
  ...OWN_PACKAGE,
  files: {
    ...OWN_PACKAGE.files,
    'ts/more.ts': `declare module '${PACKAGE}' {\n  export function anyError(): boolean;\n}\nexport {};`,
    'tests/more.ts': `declare module '${PACKAGE}' {\n  export const anyError: () => boolean;\n}\nexport {};`,
    'ts/taken.ts': `import { anyError } from './index.ts';\nexport const run = anyError;`,
    'tests/taken.ts': `import { anyError } from '${PACKAGE}';\nexport const run = anyError;`,
  },
  rules: {
    'ts/more.ts': NAMED,
    'tests/more.ts': NAMED,
    'ts/taken.ts': NAMED,
    'tests/taken.ts': NAMED,
  },
},
'the package itself and a declaration that merges in the file of the helper': {
  ...OWN_PACKAGE,
  files: {
    ...OWN_PACKAGE.files,
    'ts/api.ts': `${COPY}export const trySync$ = (work: () => unknown) => work();\ndeclare module './api.ts' {\n  export function $try(work: string): string;\n}\n`,
  },
  rules: { 'ts/api.ts': NAMED },
},
'the package itself with helpers that are no function and no const': {
  ...OWN_PACKAGE,
  files: {
    ...OWN_PACKAGE.files,
    'ts/index.ts': `export { $try } from './let.ts';\nexport { trySync$ } from './class.ts';\nexport { anyError } from './pattern.ts';\n`,
    'ts/let.ts': `export let $try = 1;\n`,
    'ts/class.ts': `export class trySync$ {}\n`,
    'ts/pattern.ts': `export const [anyError] = [1];\n`,
  },
  rules: { 'ts/let.ts': NAMED, 'ts/class.ts': NAMED, 'ts/pattern.ts': NAMED },
},
'the files of the package under another name': {
  ...OWN_PACKAGE,
  manifest: { ...OWN_PACKAGE.manifest, name: 'other-utils' },
  rules: {
    'ts/index.ts': NAMED,
    'ts/api.ts': NAMED,
    'ts/use.ts': OWN,
    'ts/name.ts': OWN,
    'tests/use.ts': OWN,
    'tests/load.ts': OWN,
  },
  unresolved: {
    'ts/index.ts': 'ts/api.ts:1.',
    'ts/use.ts': 'ts/api.ts:1.',
    'ts/name.ts': NOWHERE,
    'tests/use.ts': NOWHERE,
    'tests/load.ts': NOWHERE,
  },
},
'the files of the package in a package named by its scope alone': {
  ...OWN_PACKAGE,
  manifest: {
    name: '@honeyglass',
    exports: { './utils/ts': OWN_PACKAGE.manifest.exports['./ts'] },
  },
  rules: { 'tests/use.ts': OWN },
  unresolved: { 'tests/use.ts': 'dist/ts/api.d.ts:1.' },
},
'a checkout of the package inside another one': {
  ...folderBelow({ name: '@honeyglass/utils', type: 'module' }),
  rules: { 'core/self.ts': [], 'core/try.ts': [] },
},
'a folder with the manifest of the package below a package.json without a name': {
  ...folderBelow({ type: 'module' }),
  rules: { 'core/self.ts': NAMED, 'core/try.ts': NAMED },
  unresolved: { 'core/self.ts': 'core/try.ts:1.' },
},
'a folder with the manifest of the package below a package.json that is no JSON': {
  ...folderBelow('{ "name": "@honeyglass/utils", "type" }'),
  rules: { 'core/self.ts': NAMED, 'core/try.ts': NAMED },
  unresolved: { 'core/self.ts': 'core/try.ts:1.' },
},
```

- [x] Run `tests/api/origin.api.spec.ts`. Five setups fail: "the package itself", "… and what is no helper in
      it", "… and a declaration that merges with the helper", "… and a declaration that adds a helper it lacks",
      and "a checkout of the package inside another one". The other six pass already: they hold what has to stay
      a lint error.
- [x] `packageFile` answers the file the compiler finds, and whether it is the package's own. An external library
      is `isOwn: false`, as today. Any other file counts only when `isInUtils` holds for the linted file, as
      `isOwn: true`. It still sets `paths` and `baseUrl` aside. Its comment says the new case.
- [x] `isInUtils` collects the `name` of every `package.json` from the folder of the file up to the root, and
      answers whether that is one name alone, `UTILS_PACKAGE`. Walk with `ts.findConfigFile` and a callback that
      always answers `false`: the compiler then asks in each folder and ends at the root. Read a file with
      `ts.readConfigFile`. A file that cannot be read by the compiler, which is an `error` of it, or a missing
      `name` counts as another name.
- [x] `originOf` asks `declaredHelper` for a name that no proven form declares. It answers the helper when all
      hold: a variable is a `const`, every declaration of the symbol is a function declaration or a variable
      declaration whose `fileOf` is the linted file, `packageFile` answers `isOwn: true`, and `helperIn` finds the
      symbol among the exports of the package. Otherwise the answer is the place of the declaration, as today.
- [x] `fileOf` answers the file that holds a declaration at its top level: the parent of the nearest statement,
      `ts.findAncestor(declaration, ts.isStatement)?.parent`, when that is a source file. For a declaration
      inside a `declare module` it answers nothing.
- [x] For `isOwn: true`, `helperIn` answers a helper only when `fileOf` finds a file for a declaration of each link
      from the export to the value, and for the declaration of the value itself. A type of the same name is no
      declaration of the value. For `isOwn: false` it stays as it is.
- [x] `calledHelper` answers a helper only for `isOwn: false`. Its comment says why: the tests of the package read
      the error of each call.
- [x] All setups pass, and all tests of today with them.
- [x] Add this at the end of the entry `tryimport` in `README.md`, after "Give something of your own another
      name.":

```md
Inside the package `@honeyglass/utils` itself, `'@honeyglass/utils/ts'` leads to its own source or to its
own build: the compiler decides that for each linted file. `'…'` has to lead to the same one. A name is
also allowed where a `function` or a `const` declares the helper, and where that file uses it. The rule
knows the package by its name: every `package.json` above the linted file has to have the `name`
`@honeyglass/utils`.
```

- [x] `plannings/base.md` and `plannings/rollout.md` say that utils switches three rules off for the files of the
      helpers. That is no longer true. In both, the item becomes:

```md
- **utils:** it implements `$try` and `parseJson`. It names their files in the options of `nativetry` and
  `jsonparse`, and `tryimport` knows the package by its `package.json`. No rule is switched off there.
```

- [x] All checks green. `dist/` changes in `core/limits.js`, `core/limits.d.ts` and `core/origin.js`, and goes into
      the same commit. Commit: `feat(try): accept the helpers of utils inside utils`.

**The reviewer** derives from the code which names pass and compares them with "Change B: a name of a helper
inside utils". They check four points on their own:

- every way to `isOwn: true` goes through `isInUtils`, and no option, environment variable or file name opens it
- a repository with another name gets the same answer from `originOf`, `originOfExport` and `calledHelper` as
  before the task
- the diff of the test file only adds lines
- the message for a name inside utils names a place that exists

---

# When the plan is done

- [ ] Review of the whole branch, all checks green, `guard.log` read.
- [ ] The coordinator pushes `helperfiles`.
- [ ] One agent of the coordinator runs the trial of `recommended` in utils a third time: a fresh throwaway clone of
      utils at a fixed commit, nothing committed or pushed, `pnpm-workspace.yaml` as it is.
  - The copy takes `@honeyglass/speclint` at `github:honeyglass/speclint#<full head of helperfiles>` and
    `@honeyglass/utils` at the commit of the peer in this `package.json`.
  - Its config is `recommended`, `globalIgnores(['dist/'])` and the two options under "What utils will hold in
    its ESLint config". `eslint.config.ts` stands in the `include` of `tsconfig.json`, whose `rootDir` and
    `outDir` stay as they are.
  - The answer is the table rule by rule, beside the numbers of the second trial.
  - The supply check is not part of this trial.
  - Expected at `f59d1bf`: `tryimport` 0, `nativetry` 0, no parsing error, `jsonparse` 1 in
    `tests/api/refusal.api.spec.ts`, and every other rule as in the second trial.
  - One number can differ. In the proof before the build `@typescript-eslint/restrict-template-expressions` had 1
    instead of 0: the config file itself, which ESLint could not parse before, writes
    `${import.meta.dirname}`. That gave 84 lint errors in all.
  - Any other number that differs is named with its cause. If a step fails, the trial stops there and reports.
    Nobody works around a refusal of pnpm.
- [ ] The report to the person: whether the branch is pushed and the reviews are clean, whether the 58 lint errors
      are gone, and only what the person has to do or decide.
- [ ] The merge into `main` waits for a word of its own from the person. Whether this file then goes is theirs to
      say.

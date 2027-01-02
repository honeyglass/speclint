# @honeyglass/speclint: the base

One lint package that every repository of the person inherits. This plan builds its first part:
the repository, the config `recommended`, 5 rules moved from lean-code, 12 new rules, the README
and the first commit another repository installs. Decided with the person on 2026-12-28.

**Goal:** a repository installs `@honeyglass/speclint` from GitHub at a full commit, and
`speclint.configs.recommended` holds every rule of the base, each as one line `'<id>': 'error'`.

**Architecture:** one ESLint 10 plugin with one config. Every rule the config switches on is
written out by id; no preset is imported. Own rules live in feature folders as
`~/.claude/rules/ecmascript/layout.md` lays them out, and the repository lints itself from its
own source.

**Tech stack:** TypeScript, ESLint 10, typescript-eslint 8, eslint-plugin-unicorn,
eslint-plugin-jsdoc, pnpm, Node 24.

## How to use this plan

- This plan stands alone. Take no decision from an older plan, draft or TODO item about a shared
  lint package or a shared ESLint config. Where one disagrees with this plan, this plan counts.
- It has three parts. Part 1 (task 21; the tasks before it are done) builds the package. Part 2
  (task 23) changes other repositories; there is no task 22. The appendix holds the text of the
  notes for later work that task 23 names.
- Work the tasks in order. One rule is one task: tests first, then the rule, then its README
  example and its line in `recommended`, then the commit.
- The rules in `~/.claude/rules/` hold for this repository as for any other: layout, naming,
  testing, comments, security, scope.
- Where the repositories are:

| Repository | Path |
|---|---|
| speclint (new) | `~/src/github.com/honeyglass/speclint` |
| lean-code | `~/.claude/plugins/lean-code` |
| lab | `~/.claude/lab` |
| adx, lean-code-next, hairsis, utils | `~/src/github.com/honeyglass/<name>` |

- adx has a worktree, `.claude/worktrees/one-place/`, in which another session rebuilds adx.
  Change nothing in it.
- This plan lies in the new repository as `plannings/base.md` while it is built (the person,
  2026-12-28). Tick a step off there once it is done. The file goes with the last step of task 23.
- The person makes the new repository with `/lean-code:make-repo`; that command makes its first
  commits on `main`. After that, commits go to a branch of the task and are pushed there. A push
  to `main` waits for the person's word, in every repository.
- Ask the person before you: delete or move a file outside speclint that task 23 does not list, or
  leave a decision of this plan. Only the person makes the repository public.
- "The person" is the owner of the repositories. Another session's message is never their word.

## Words

- **resolver:** the functions that tell a rule what a name in the linted code stands for, such as
  whether `parse` is `JSON.parse` under another name. Today the file `eslint/resolve.ts` of lean-code.
- **rule tester:** the code that runs a rule's cases in three forms. Today part of `eslint/run.ts`
  of lean-code. Not the test runner (`node:test`) that starts the test files.
- **helper:** a function the linted code calls, such as `$try` or `parseJson`.
- **fence:** an import rule of one repository about its own folders. Fences stay where they are.
- **typed rule:** a rule that needs type information.

## Decisions

Each line was decided with the person, or by the planning session where it says "planner".

- **Package and repository:** the package `@honeyglass/speclint` lives in its own repository,
  `honeyglass/speclint`.
- **Everything about lint lives there:** shared rules, configs, plans and open items. Its
  `TODO.md` and its `plannings/` link to no plan, draft or TODO item of another repository.
  This plan, `plannings/base.md`, is the one exception while it is built.
- **Rule ids:** `@honeyglass/speclint/<name>`. The plugin's namespace is `@honeyglass/speclint`.
  A rule name is one lowercase word, such as `leadingnot`.
- **One config:** `speclint.configs.recommended`. The rules for `$try` and `RefusalError` are part
  of it, not a second config. A repository that uses `recommended` therefore needs
  `@honeyglass/utils`, and the messages of these rules name `@honeyglass/utils/ts` as the place
  the helper comes from.
- **speclint and `@honeyglass/utils`:** speclint's own code follows the base, so it catches with
  `$try` or `trySync$` and throws `RefusalError`. It takes `@honeyglass/utils` as a peer
  dependency (the person, 2026-12-28): a consumer installs that package anyway, and where it
  sets `blockExoticSubdeps`, pnpm refuses a package from GitHub that only another package names.
  The peer names a full commit, as the peers of adx and actions do. If the consumer test or the
  first install of task 21 shows that this peer does not resolve, stop and ask the person.
- **Every rule is a line:** `recommended` lists each rule by id with `'error'`, or
  `['error', options]`. It imports no preset: the rules of `@eslint/js` `recommended` and of
  typescript-eslint `strictTypeChecked` are written out too. It uses neither `no-restricted-syntax`
  nor `no-restricted-imports`: a later config block replaces the options of a rule, so a
  repository that sets one of them itself would delete the base's list without notice.
- **Severity:** always `'error'`. The one other value is `'off'`: for the core rules
  typescript-eslint's preset switches off, and in test files for `schemafile`.
- **Config files are TypeScript:** `eslint.config.ts`, in this repository and in every consumer.
  There is no JSON form of the config. (planner: ESLint loads the file through `jiti`, its default
  loader for a `.ts` config.)
- **Own rules are agnostic:** no name of a project stands in a rule's code, message or test. What
  differs per project is an option the project sets. A rule moved from lean-code keeps no word of
  lean-code. `@honeyglass/utils/ts` is the one name that stays: the `$try` rules are about it.
- **The resolver and the rule tester are exported:** a repository with rules of its own, such as
  adx, imports both from the package instead of keeping copies. (planner)
- **README:** every own rule gets an example of code it reports and the code to write instead, more
  than one where one does not show what the rule solves. The examples stand in a collapsed block
  under the rule's heading; part 2 of `plannings/realuse.md` replaces the heading with the folded
  line itself. A rule of others gets no example. One that `recommended` sets
  differently from its default options or from its preset gets a collapsed entry: what differs, a
  link to its official page, and the reason where one is written. Every other rule of others that
  is on stands in a list, as its name with that link (the person, 2026-12-31).
- **TypeScript files only:** speclint checks `.ts`, `.tsx` and `.mts`. A JavaScript file and a
  `.cts` file get no rule (the person, 2026-12-30).
- **Comment tags:** "TypeScript takes no tag" holds as written, `@deprecated` included.
- **No inline disabling:** `linterOptions.noInlineConfig: true`.
- **A git source, not on npm:** a consumer names the package as it names utils,
  `"@honeyglass/speclint": "github:honeyglass/speclint#<sha>"`, and speclint does it as utils,
  actions and adx do (the person, 2026-12-28; this replaces the release path of 2026-10-30).
  `dist/` is committed, and a check refuses one that is not the build of the code. The sha is a
  full commit of `main`. `"private": true` stays in `package.json`; there is no version, no tag
  and no release workflow.
- **Layout of this repository:** by hand as `layout.md` says, until the config `layout` exists;
  that config is a later item, and its first target is this repository.
- **Not part of this plan:** the configs `layout`, tests, `react` and `angular-testing`, the agent
  layer, the engine questions, the rules held back, and the rollout of `recommended` into the
  other repositories. Each is an item in `TODO.md` with a note in `plannings/` (done).

## Facts the tasks rely on

Measured or run on 2026-12-28; the facts on git sources on 2026-12-28 and 2026-12-29.

- ESLint splits a rule id that starts with `@` at its last slash. With ESLint 10.17.0 the id
  `@honeyglass/speclint/leadingnot` resolved to the plugin key `@honeyglass/speclint` and the rule
  `leadingnot`. A plugin object whose `configs.recommended` holds the plugin itself works.
- `@eslint/js` 10.0.1 `recommended` switches on 64 rules. typescript-eslint 8.72.2
  `strictTypeChecked` switches on 74 rules, 4 of them core rules (`no-var`, `prefer-const`,
  `prefer-rest-params`, `prefer-spread`), and switches off 28 core rules: 9 that a
  typescript-eslint rule replaces, 19 that the TypeScript compiler reports itself.
- 28 of the rules `strictTypeChecked` switches on need no type information, such as
  `@typescript-eslint/no-unused-vars`.
- Two plugin objects under one key stop ESLint: `Cannot redefine plugin "@typescript-eslint"`.
- eslint-plugin-unicorn 81.0.2 needs ESLint 10.4 or newer and Node 22.13 or newer.
  eslint-plugin-jsdoc 65.10.4 supports ESLint 10. typescript-eslint 8.77.0 supports TypeScript
  below 6.1.0; TypeScript 7 is not supported. Every rule id and option in the tables was found in
  the installed packages, and none is deprecated.
- `includeIgnoreFile` is exported by `eslint/config`.
- ESLint loads `eslint.config.ts` through `jiti`. With jiti 2.7.0 a config that imports the
  repository's own `./index.ts`, which imports `#<folder>` paths, loaded.
- Node strips no types from a file under `node_modules`: the package ships built JavaScript. The
  built files keep their `#core` imports, and the root line `"imports": { "#*": "./*/index.ts" }`
  points at `.ts`. adx solves this in its build script: it writes a `dist/package.json` with
  `"imports": { "#*": "./*/index.js" }`. Read that script.
- A typed rule stops with an error on a file that no `tsconfig.json` covers.
- A config in a package can set `projectService: true` for a consumer. It cannot set the folder
  of the consumer's `tsconfig.json`; typescript-eslint then takes the working directory.
- With `noInlineConfig`, a leftover `eslint-disable` comment becomes a warning and the rule still
  reports.
- `@honeyglass/utils` is not on npm and installed as `github:honeyglass/utils#<sha>`. It exports
  `$try`, `trySync$`, `anyError`, `RefusalError`, `refusal` and `parseJson` from `/ts`.
- utils, adx and actions are git sources: each commits `dist/`, sets `"private": true`, and has
  no `files` and no script that runs on install. `pnpm test` builds into a temporary folder and
  fails when `dist/` differs. The CI of adx also builds and fails when `git status` then names a
  file of `dist/`.
- The `pnpm test` of utils and of actions fails when git tracks a `.gitattributes`, since that
  file changes the archive `codeload.github.com` serves, which is what pnpm installs.
- pnpm leaves out of a package what its `.gitignore` names, also when git tracks it: with `dist/`
  in `.gitignore`, `pnpm pack --dry-run` listed no file of `dist/`, without that line all 103.
- `codeload.github.com` answers 404 for a private repository without a token. speclint has been
  public since 2026-12-31; utils, adx and actions are public.
- The supply check of actions passes a git source only when `GIT_SOURCES` names it for the
  repository that installs it, when GitHub places the commit on `main` of the source, and when all
  pins of one source name one commit, the one in a package's peer range included. At actions
  `b28d6d1` no entry lets a repository install speclint; the entry of speclint is for utils.
- Dependabot has proposed no git source in adx or oriko: a pin is raised by hand.
- A consumer outside this repository, made of copies and links as the consumer test makes it,
  loaded the three entries and reported typed and untyped rules. ESLint stopped with exit 2 when
  utils, a package speclint imports or a file of `dist/` was missing.
- In an esquery selector, `:has(> A > B > C)` never matched in the trials. A path such as
  `[declarations.0.init.callee.name="x"]` does.
- Most repositories of the person test with `node:test`.
- No Angular code was linted in any trial.

## Repository layout

One folder per feature. The folder names are the planner's; rename one where `naming.md` gives a
better word, and say so in the report.

```text
speclint/
  package.json        "imports": { "#*": "./*/index.ts" }; "exports": ".", "./resolver", "./rule-tester"
  tsconfig.json       covers the code folders, eslint.config.ts and tests/, not tests/fixtures/
  index.ts            the door of "@honeyglass/speclint": the plugin, with `configs.recommended`
  eslint.config.ts    lints this repository with its own source
  README.md           what the package is, how to switch it on, the own rules with their examples,
                      the rules of others with a link
  TODO.md             the later items, each linking its note in plannings/
  core/               what two features share: the resolver, the checks for a `$try` call
  types/              inlinetype, privatefield, voidreturn
  flow/               elseblock, leadingnot, namedcondition
  comments/           topcomment, commentlines
  errors/             errortext, refusalthrow
  schema/             jsonparse, schemafile
  try/                nativetry, tryawait, trycause, promisechain, tryimport
  forms/              the three forms of a rule test, and the measurement of a rule's time
  plugin/             the door behind ".": puts the rules and `recommended` together
  resolver/           the door behind "./resolver": the resolver for a rule author outside the package
  tester/             the door behind "./rule-tester": what `forms/` offers
  dist/               the build, committed from task 21 on: what a consumer runs
  tests/api/          <rule>.api.spec.ts, recommended.api.spec.ts, readme.api.spec.ts,
                      build.api.spec.ts
  tests/e2e/          consumer.e2e.spec.ts
  tests/fixtures/     a consumer project, which the consumer test copies
  plannings/          the notes for later work, and this plan (base.md) until it is built
```

- A feature imports from `#core` and from itself. `refusalthrow` and `trycause` share the checks
  for a `$try` call (`isTryCall`, `errorsOf`), so those move to `core/`.
- A library enters through one file: the types of `eslint` and the API of `typescript` each
  enter through one file in `core/`, and a rule file takes them from `#core`.
- Each folder keeps its constants in `limits.ts` and its errors in `issues.ts`.
  The rule files of lean-code hold constants of their own today (`SCHEMA_FILE`, `ZOD_MODULE`,
  `PASSING`, `TEXT_NODES`); they move to `limits.ts`.
- There is no adapter folder yet. Keep `forms/` free of the platform: it takes paths from its
  caller and returns failures, and the caller touches `process`. If a folder ever needs
  `process`, `import.meta.dirname` or a `node:` module, it is `node/`, and "exports" names it
  `./node`.
- `tests/api/` names a test after its source file: `leadingnot.ts` gets `leadingnot.api.spec.ts`.
- `tests/fixtures/` holds a consumer project that a test lints as a consumer would: this
  repository's `eslint.config.ts` lints it too, as test files (`schemafile` is off). So it holds
  no code a rule reports and no `eslint.config.ts` of its own: ESLint 10 takes the config nearest
  to a file. The consumer test writes both into its copy.

## The config `recommended`

`recommended` is an array of blocks. Every block has a `rules` object in the form the person
asked for:

```ts
rules: {
  '@typescript-eslint/no-explicit-any': 'error',
  '@honeyglass/speclint/leadingnot': 'error',
  '@honeyglass/speclint/jsonparse': 'error',
}
```

| Block | Files | Holds |
|---|---|---|
| all | `**/*.{ts,mts,tsx}` | the four plugins, registered once; the typescript-eslint parser with `projectService: true`; `linterOptions.noInlineConfig: true`; every core rule, the 28 that typescript-eslint switches off set `'off'`; every unicorn rule; every `@typescript-eslint/*` rule and every own rule, typed or not; the tag ban |
| tests | `**/*.{spec,test}.{ts,mts,tsx}`, `**/tests/**/*.{ts,mts,tsx}`, `**/mocks/**/*.{ts,mts,tsx}` | `'@honeyglass/speclint/schemafile': 'off'`; this block is built |

Written out from the presets, with these four differences:

| Preset rule | In `recommended` | Reason |
|---|---|---|
| `@typescript-eslint/no-unnecessary-boolean-literal-compare` | left out | it reports `ok === false`, which `core.md` asks for instead of `!ok` |
| `@typescript-eslint/no-unnecessary-condition` | left out | it reports real guards while a `tsconfig.json` does not set `noUncheckedIndexedAccess` |
| `@typescript-eslint/restrict-template-expressions` | the preset's options with `allowNumber: true` | without it a number in a template needs `String(n)`, a conversion `core.md` calls unnecessary |
| `@typescript-eslint/no-floating-promises` | with `allowForKnownSafeCalls` for `describe`, `it` and `test` of `node:test` (`{ from: 'package', name, package }`) | in one repository this took the findings from 701 to 6 |

How a consumer switches the base on, which the README shows:

```ts
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import speclint from '@honeyglass/speclint';

export default defineConfig([
  includeIgnoreFile(`${import.meta.dirname}/.gitignore`),
  speclint.configs.recommended,
]);
```

A consumer registers none of the plugins `@typescript-eslint`, `unicorn` and `jsdoc` itself: it
sets their rules by id, and the base's copy runs them.

### The rules of the base, beyond the presets

"ready" means the rule exists and `recommended` only switches it on. "in the preset" means the
written-out preset list holds it already: write it once. "move" means it comes from lean-code.
"build" means this plan writes it. `speclint/x` is short for `@honeyglass/speclint/x`.

**Types (`ts.md`, `core.md`, `simplicity.md`)**

| Enforces | Id | Entry | Origin |
|---|---|---|---|
| no `any` | `@typescript-eslint/no-explicit-any` | `'error'` | ready, in the preset |
| no `any` by another way | `@typescript-eslint/no-unsafe-argument`, `-assignment`, `-call`, `-member-access`, `-return` | `'error'` each | ready, in the preset |
| no cast; `as const` and `satisfies` stay | `@typescript-eslint/consistent-type-assertions` | `['error', { assertionStyle: 'never' }]` | ready |
| no `!` after a value | `@typescript-eslint/no-non-null-assertion` | `'error'` | ready, in the preset |
| no `@ts-ignore` | `@typescript-eslint/ban-ts-comment` | the preset's entry, `['error', { minimumDescriptionLength: 10 }]` | ready, in the preset |
| `import type { Foo }` | `@typescript-eslint/consistent-type-imports` | `'error'` | ready |
| no `import { type Foo }` | `speclint/inlinetype` | `'error'` | build |
| `Foo[]`, not `Array<Foo>` | `@typescript-eslint/array-type` | `'error'` | ready |
| no `I` prefix on a type; a type parameter is a whole word | `@typescript-eslint/naming-convention` | `['error', …]`, see below | ready |
| a `switch` handles every member | `@typescript-eslint/switch-exhaustiveness-check` | `'error'` | ready |
| `#` instead of `private` on a field | `speclint/privatefield` | `'error'` | build |
| no `void` as a function's return type | `speclint/voidreturn` | `'error'` | build |

`naming-convention`: an interface and a type alias must not match `^I[A-Z][a-z]`, so `IUser` is
refused and `IPAddress` passes; a type parameter must not match `^([A-Za-z]|T[A-Z][a-z]\w*)$`, so
`T`, `K` and `TItem` are refused and `TCPSocket` passes. The ban on the `I` prefix has no
sentence in the prose rules; two repositories of the person enforce it today, and it comes from
speclint alone.

**Flat code (`core.md`, `structure.md`, `jsx.md`)**

| Enforces | Id | Entry | Origin |
|---|---|---|---|
| no `else` after a `return` | `no-else-return` | `['error', { allowElseIf: false }]` | ready |
| no final `else` block | `speclint/elseblock` | `'error'` | build |
| no `if (!…)` | `speclint/leadingnot` | `'error'` | build |
| a condition of 3 or more parts gets a name | `speclint/namedcondition` | `'error'` | build |
| early return | `unicorn/prefer-early-return` | `'error'` | ready |
| early `continue` | `unicorn/prefer-continue` | `'error'` | ready |
| no `if` alone in an `else` | `no-lonely-if` | `'error'` | ready |
| `items.length === 0` | `unicorn/explicit-length-check` | `'error'` | ready |
| `switch` from 3 `else if` on | `unicorn/prefer-switch` | `['error', { minimumCases: 4 }]` | ready |
| `for...of` | `@typescript-eslint/prefer-for-of` | `'error'` | ready |
| `?.` | `@typescript-eslint/prefer-optional-chain` | `'error'` | ready |
| `??` for a default | `@typescript-eslint/prefer-nullish-coalescing` | `['error', …]`, see below | ready |
| no needless conversion | `@typescript-eslint/no-unnecessary-type-conversion` | `'error'` | ready, in the preset |
| `===` | `eqeqeq` | `['error', 'always', { null: 'ignore' }]` | ready |
| `const`, no `var` | `prefer-const`, `no-var` | `'error'` each, in the block "all" | ready; the preset has them for TypeScript files only |
| the short forms | `object-shorthand`, `prefer-template` | `'error'` each | ready |
| no ternary in a ternary | `no-nested-ternary` | `'error'` | ready |
| a function that uses nothing of its surroundings stands at the top level | `unicorn/consistent-function-scoping` | `'error'` | ready |

`prefer-nullish-coalescing`: `ignorePrimitives` for string, number, boolean and bigint, since
`core.md` allows `||` where `0`, `''` and `false` should fall back too; and
`ignoreTernaryTests: true`.

`unicorn/prefer-switch` reports only tests that compare one value with `===`.

**Errors and data (`errors.md`, `schema.md`, `security.md`)**

| Enforces | Id | Entry | Origin |
|---|---|---|---|
| the original error reaches `cause` | `preserve-caught-error` | `'error'` | ready, in the preset |
| an error does not stand in the code's own text | `speclint/errortext` | `'error'` | move |
| `JSON.parse` only in one helper | `speclint/jsonparse` | `'error'`, option for the helper | move |
| Zod only in `*.schema.ts` | `speclint/schemafile` | `'error'` | move |
| only an error is thrown | `@typescript-eslint/only-throw-error` | `'error'` | ready, in the preset |
| no string runs as code | `no-eval`, `no-new-func`, `no-script-url` | `'error'` each | ready |
| the same, where a type is needed to see it | `@typescript-eslint/no-implied-eval` | `'error'` | ready, in the preset |

**Comments (`progressive-comments.md`)**

| Enforces | Id | Entry | Origin |
|---|---|---|---|
| no tag in TypeScript | `jsdoc/no-restricted-syntax` | `['error', { contexts: [{ context: 'any', comment: 'JsdocBlock:has(JsdocTag)', message: … }] }]` | ready |
| no comment at the top of a file | `speclint/topcomment` | `'error'` | build |
| a comment has at most 5 lines of text | `speclint/commentlines` | `'error'` | build |

The tag ban also reports a pragma written as a JSDoc block, such as `/** @jsx h */`. A pragma is
written with one star: `/* @jsx h */`. The README says so.

**`$try` and `RefusalError` (`try-catch.md`, `errors.md`)**

| Enforces | Id | Entry | Origin |
|---|---|---|---|
| no native `try` | `speclint/nativetry` | `'error'` | build |
| a destructured `$try` call has its `await` | `speclint/tryawait` | `'error'` | build |
| the error of `$try` is not lost | `speclint/trycause` | `'error'` | move |
| no `.then` or `.catch` chain on a promise | `speclint/promisechain` | `'error'` | build, typed |
| only `RefusalError` is thrown | `speclint/refusalthrow` | `'error'`, option for the classes | move, becomes typed |
| `$try` comes only from `@honeyglass/utils/ts` | `speclint/tryimport` | `'error'` | build |

In sum: 12 rules to build, 5 to move.

## Global constraints

- Every own rule: `meta.type`, `meta.docs.description`, `meta.docs.url` (its README section),
  `meta.messages`, `meta.schema`.
- Every message follows the form `~/.claude/rules/errors.md` gives an own message (the person,
  2026-11-10): it names what was found, says why it is refused, and says what to write instead,
  with the helper's name where one exists. The message of a `$try` or `RefusalError` rule names
  `@honeyglass/utils/ts`.
- Every own rule has cases it reports and cases it lets through, and both run in three forms: as
  written, spread over lines with a comment between every two tokens, and with every local name
  renamed. A rule holds on the shape of the code, not on one spelling.
- A rule that reads an imported name resolves it through the resolver, so
  `import { $try as attempt }` is still `$try`.
- `package.json`: the plugins are exact-pinned `dependencies`. Peers: `eslint`
  10.4 or newer, `@honeyglass/utils`, and `typescript` 5.9.3 or newer, as far as
  typescript-eslint supports it. The lower bound of `typescript` is the last 5.x version (the
  person, 2026-12-29).
  `engines.node` 24.15 or newer. No `catalog:`. No script that runs when a consumer installs the
  package: no `prepare`, `prepack`, `prepublish`, `preinstall`, `install` or `postinstall`.
- `package.json` and the lockfile are committed by the person: lean-code's commit tool refuses a
  commit that holds one of them. An implementer who needs a change there stops and says which.
  The one exception is speclint's own `package.json` in task 21, with its lockfile.
- From task 21 on, a commit that changes code carries `dist/` as `pnpm run build` leaves it, and
  `pnpm test` and CI refuse a stale one. Before task 21, `dist/` is in `.gitignore`.
- A new rule also lints this repository. Fix what it reports here in the same task.
- A README example shows the code as it stands after every rule of the base: the fix
  `unicorn/prefer-early-return` writes is `if (!user) { return; }`, which `leadingnot` reports.
- Checks before a commit: build, typecheck, tests, lint, format check.

## Review focus

Input a consumer will meet and no rule's own cases cover. Each line names the test that pins it.

1. A `.mjs` file beside TypeScript: no rule runs on it and nothing crashes
   (`recommended.api.spec.ts`).
2. A consumer that sets a rule of the base again with its own options, without registering the
   rule's plugin: its options win, and no other rule of the base changes (`recommended.api.spec.ts`).
3. A renamed import, `import { $try as attempt }`: `tryawait` and `trycause` still decide by `$try`,
   and `tryimport` reports the name (one case per rule with an import alias).
4. A file that starts with a shebang, `// @ts-check`, `/// <reference …>`, a `/* @jsx … */`
   pragma or a licence comment: `topcomment` lets it through (`topcomment.api.spec.ts`).
5. A declaration file: `declare function f(): void` and an overload pass `voidreturn`
   (`voidreturn.api.spec.ts`).

---

# Part 1: the package

When task 21 is done, the README and the code say what was built.

## Task 21: the git source

**Produces:** a commit on `main` that a consumer installs with
`"@honeyglass/speclint": "github:honeyglass/speclint#<sha>"`, as it installs `@honeyglass/utils`.

It starts when the last rule task is closed (done), and no other implementer runs beside it. The
review of the whole part 1 comes after the consumer test (done) and before "The first install".
(planner: earlier, every rule task would carry a rebuilt `dist/`; later, that review would not see
the switch.)

**The first install**

The names of private repositories in `plannings/`, in this plan and in the history may be public
(the person, 2026-12-29). Nothing is removed and nothing is renamed, and `base` keeps its single
commits.

The sha a consumer names is a commit of `main`.

- [ ] Install that commit once for real, in an empty folder outside every repository: the
      `pnpm-workspace.yaml` of this repository, and a `package.json` with speclint, utils, `eslint`,
      `typescript` and `jiti`. `pnpm install` runs no script, the lockfile names one commit of
      utils, and ESLint reports a fault in one file. If the peer does not resolve, stop and ask the
      person.

---

# Part 2: the other repositories

A work order for other repositories. It goes with `plannings/base.md` at the end of task 23.

## Task 23: one place for lint

After this task no other repository holds a plan or an open item about a shared lint rule or a
shared lint config, lean-code aside: it is deprecated, and this task changes there only what names
the old plan file (the person, 2026-12-29). Two rules decide every case:

- Delete at the old place only once the content stands in speclint or is built.
- What concerns one repository's own behavior stays there: a rule only that repository can use,
  and a fence.

Before any change:

- adx's `TODO.md` holds uncommitted lines of the person (items #107 to #111). Change only the
  items named below, and commit there only with the person's word.
- This task changes no code and no config of adx, and nothing in its worktree.

- [ ] Work the table of TODO items below.
- [ ] Delete `~/.claude/lab/docs/speclint/plan.md` without taking a decision from it: it is
      outdated, and this plan replaces it. Fix every reference to it in the same change:
      lab `TODO.md` (item #106, which goes anyway), and the 11 files of lean-code in the table of
      references below. `~/.claude/rules/broken-references.md` holds in lean-code too. This task may
      touch lean-code for this one step and for nothing else (the person, 2026-12-29).
- [ ] Work the table of plan files below.
- [ ] Move the planning files of the Angular test rules from
      `~/.claude/lab/Projects/bisku.io/packages/speclint/docs/plannings/` (28 entries) into
      `plannings/angular-testing/` of speclint (the person, 2026-12-28), and change the lines of
      `Projects/bisku.io/ROADMAP.md` that point at them to the new place. That roadmap plans a
      command `biskuio speclint`: leave what it says about the command, and name it in the report.
- [ ] One commit per repository.
- [ ] Delete `plannings/base.md` in speclint: the work is done, and `TODO.md` with its notes says
      what is left.

### The TODO items

21 items in the TODO files, those of lean-code aside, name lint. 8 change; the others stay.

| Repository | Item | What happens |
|---|---|---|
| lab | #106 | Delete. It is this package. Its parts: built by this plan; or in the notes `angular-testing.md`, `agent.md` and `held.md`; the JSON form of the config is dropped. |
| lab | #107 | Delete. The rule on the shape of a library's error class stands in `held.md` under the candidates. |
| lab | #105 | Delete. That querywatch and request need a config of their own stands in `rollout.md`. |
| lean-code-next | #11 | Delete. The door rule stands in `layout.md`. |
| adx | #107 | Delete. Stands in `layout.md`. |
| adx | #53 | Delete. Stands in `layout.md`. |
| adx | #108 | Delete. The four rules come with `recommended`; what they find in adx stands in `rollout.md`. |
| adx | #109 | Delete. Built: the tag ban, `topcomment`, `commentlines`. That `proto/` keeps its comments stands in `rollout.md`. |

These stay, by the second rule above:

- lean-code-next: #4, #5, #8, #12, #13, #15, #16. lab: #26, #33, #70.
- stamina #6, blog #7, oriko #28.

A reference to a deleted item in another item goes in the same change.

### The references to the old plan file

The files of lean-code that name `~/.claude/lab/docs/speclint/plan.md`. What is there only for that
file goes whole; what also holds something else loses only the place that names it (the person,
2026-12-29). None of these files goes whole.

| File in lean-code | What goes |
|---|---|
| `TODO.md` | in item #474, the line "Related: lab's #106 (…)", which names nothing else; in item #419, "lab's #106 (…)" at the end of the line "Related"; in item #451, "or in the speclint plan" in the line "Origin". The three items stay |
| `plannings/plans/honeyglass-utils/research.md` | in section 3, the sentence "The speclint plan leaves open where the six lean-code rules go (…)." |
| `plannings/plans/make-repo-to/plan.md` | in section 2, "and 'docs/speclint/plan.md:13'" in the sentence "Since this table was measured, …" |
| `plannings/plans/minimal-mode/rebuild.md` | in section 5, in the row "lab 'TODO.md'", the clause "'docs/speclint/plan.md:10-167' takes lean-code's ESLint rules" |
| `plannings/plans/repo-template/plan.md` | in section 1, the path in the brackets after "the name `@honeyglass/speclint`, one package, the person, 2026-11-01" |
| `plannings/plans/restructure/plan.md` | in section 4, the brackets with the path and "phase 4" after "measures from now on" |
| `plannings/plans/supply-chain/plan.md` | in section 12, the sentence "Its own plan lives in lab, outside this repository: …" |
| `plannings/plans/syntax-manager/research/3-own-research.md` | in section 1.1, the whole row X1; in section 2.8, "(X1 L67-68)", which cites that row |
| `plannings/probes/syntax-manager-remeasure/results/md-real.jsonl` | the whole record whose `f` is the path of the old plan file |
| `plannings/probes/syntax-manager-remeasure/results/mdfm-real.jsonl` | the whole record whose `f` is the path of the old plan file |
| `plannings/probes/syntax-manager-runner/results/realfiles.jsonl` | the whole record whose `f` is the path of the old plan file |

### The plan files

The plan file of lean-code-next that plans a shared lint rule or config. The part named goes once
its content stands here; the rest of the file stays.

| File | What goes |
|---|---|
| lean-code-next `plannings/architecture/analysis.md` | the lines that plan the door rule and "one object, no free export" as shared rules |

Read each part before it goes, and add to the matching note what the note lacks.

---

# Appendix: the notes for `plannings/`

Each section below has its file and one item in `TODO.md` that links it (done). The facts come
from trials on 2026-12-28; hit counts are "code / tests" where two numbers stand.

### `plannings/layout.md`: the config `layout`

What it will hold: the rules of `~/.claude/rules/ecmascript/layout.md`, with each project's lists
as options.

- Import rules: a feature imports from `#core` and itself; code outside a folder enters through
  its `index.ts`; a platform module and a platform name only in the adapter; a third-party library
  through one file; constants in `limits.ts`, errors in `issues.ts`.
- The door rule (code outside a folder imports only its `index.ts`) was asked for three times, in
  lean-code, lean-code-next and adx; the person called it a general rule on 2026-10-12. It carries
  a message that names the rule and the fix.
- The library rule needs a list per project: each library with the kind of part and the folder it
  enters through, and only the person adds to it. A fixed list of two libraries (Zod, RxJS) lets
  any other library enter through a file of any name.
- Two checks need the whole repository, not one file: a folder has its `index.ts`, and a folder
  holds at most 15 jobs. ESLint rules see one file at a time, so these become a command of the
  package or stay a test.
- File rules that wait here:
  - File name of one lowercase word: `check-file/filename-naming-convention` with `'+([a-z0-9])'`
    and `ignoreMiddleExtensions: true` (eslint-plugin-check-file 3.3.2). It also reports
    `List.tsx` and `user-list.component.ts`, so React and Angular need their own setting.
  - The `.ts` ending in a relative import: the selector `:matches(ImportDeclaration,
    ExportNamedDeclaration, ExportAllDeclaration) > Literal.source[value=/^\.{1,2}\u002F(?!.*\.[a-z]+$)/]`,
    or `n/file-extension-in-import` with `'always'`. It holds only where Node resolves the
    imports, not under a bundler or Angular.
- Code that exists and moves in when this is built: a layout test in adx (17 checks on the real
  code, 13 on broken sample trees), an import rule in hairsis whose lists (`MAY_IMPORT`) become
  options, and a check in hairsis that every code file is covered by `tsconfig.json` and by the
  ESLint config.
- Its first target is this repository.

### `plannings/angular-testing.md`: the config `angular-testing`

What it will hold: 44 rules for Angular unit tests (`*.spec.ts`, mocks, helpers), ported to
ESLint's rule API one by one.

- Nine groups, named by the prefixes of their rule ids: QRY, BAN, STB, RND, MCK, FST, HLP, NAM,
  A11Y. In their reference list, 19 rules are a regex over the text, 21 need a handler on the
  syntax tree, 4 are marked for a person to check.
- Some read Angular templates.
- The planning files of these rules, 28 entries, belong in `plannings/angular-testing/`.
- No Angular code was linted in the trials of the base; do that before this config is built.

### `plannings/agent.md`: the agent layer

What it will hold: what an agent needs beyond ESLint's own output.

- A command of the package: `check`, `rules`, `create`. `check` also runs the limits of the note
  on held-back rules, compared per function against `HEAD`, a search for copied code (jscpd) and
  for unused code (Knip), so one call does it.
- The limits meant: ESLint's `complexity`, `max-params`, `max-depth`, `max-statements` and
  `max-lines-per-function`, with ESLint's bulk suppressions for what exists already. Versions
  looked at on 2026-11-14: jscpd 5.4.3, Knip 6.45.1.
- Two checks an earlier item wanted after a diff: the complexity of the changed functions, and
  duplicated blocks.
- Output as JSON with `--fields`, `--ids` and `--scope`; errors as `{ code, message, hint }`; exit
  codes 0, 1, 2.
- Per finding a code template with placeholders, where a message alone does not say what to write.
- A benchmark up to 1000 rules, a measurement of the tokens an answer costs, a SKILL.md for agents.
- How findings reach an agent today is a feature of the lean-code plugin and stays there: at the
  end of a turn, and as the refusal of its commit tool.

### `plannings/held.md`: rules held back

Looked at and not taken into the base. A line says why, so nobody builds it twice without a new
reason.

| Rule | Why not in the base |
|---|---|
| limits on length, complexity, nesting, parameter count | `simplicity.md` says to judge "by special cases, not by length"; `max-params` 3 alone reported 503 lines of code |
| `@typescript-eslint/no-unnecessary-condition` | it reports real guards, such as `kind === undefined` after a regex match, while `noUncheckedIndexedAccess` is off; 1 of 6 checked repositories sets that option |
| every function at the top level, strictly | 547 / 544 reports: closures, factories, React handlers. The base takes `unicorn/consistent-function-scoping`, which reports only a function that captures nothing (24 / 232). The form the person asked for on 2026-11-15 is still to try: a function defined inside another function is reported, except a short arrow passed directly as an argument |
| `no-implicit-coercion` | it reports `!!x`, `+x` and `'' + x` and asks for `Boolean(x)`, `Number(x)`, `String(x)`; `core.md` says to avoid the unnecessary conversion, which is another thing |
| `private` on a method or an accessor | `core.md` names fields; `privatefield` follows it |
| "infer return types" | a recursive function needs the annotation |
| "check `error` on the next line" after `$try` | it forbids cleanup before the check (`clearTimeout`, removing a temp folder) |
| a type is singular, a value plural | a test for a final `s` refuses `Headers`, which `naming.md` allows |
| one word per thing (`dir`, `directory`) | needs a list per project; the default list of `unicorn/name-replacements` reported 2,766 lines |
| the presets of `eslint-plugin-unicorn` and `eslint-plugin-security` | they contradict the prose (`prefer-ternary`, `no-null`) or report syntax, not danger (1,159 lines for object injection) |
| `@typescript-eslint/consistent-type-definitions`, `non-nullable-type-assertion-style` | part of typescript-eslint's stylistic preset, which the base does not take: the first forbids `type Props = {…}`, the second recommends `x!` |
| `one-line continue` | a matter of formatting |

Candidates nobody tried yet:

- A library has its own error class, built as `errors.md` says (the fields kind, step, reason,
  next, state, attempt, cause, and the fixed message), and every error one of its methods returns
  or throws is that class. Asked for by the person on 2026-11-08.
- A library holds no list, name or value of one caller; a package's public functions hang on one
  object, with no free export. Asked for by the person on 2026-11-10.
- The same condition written twice: ESLint's `no-dupe-else-if` is in the base; five rules of
  eslint-plugin-sonarjs would add to it (`no-identical-conditions`, `no-duplicated-branches`,
  `no-collapsible-if`, `no-gratuitous-expressions`, `no-inverted-boolean-check`). That plugin's
  licence is source-available; check it before a rule of it is taken.
- A study nobody did: which mistakes agents made in past sessions, a small set of rules against
  them, and a measurement on one run.
- A comment that stands apart from the code it explains.
- A const that lists what to refuse and carries no comment saying "definition" or "narrowing".

### `plannings/rollout.md`: switching on `recommended` in each repository

What it will hold: one entry per repository, with what stands in the way.

In general:

- Two repositories run ESLint 9 and must move to ESLint 10 first: mock.man and bisku.io.
- A repository needs `@honeyglass/utils` once `recommended` is on. Native `try` blocks counted in
  code: hairsis 14, blog 17, stamina 4, utils 2.
- A repository that registers `@typescript-eslint`, `unicorn` or `jsdoc` itself beside
  `recommended` stops with `Cannot redefine plugin`; hairsis installs typescript-eslint today.
  Before such a repository switches `recommended` on, it has to drop its own registration and set
  those rules by id.
- A repository with `--max-warnings 0` fails on every old `eslint-disable` comment once
  `noInlineConfig` is on. A described one in hairsis moves into its config.
- Files outside every `tsconfig.json` stop a typed run: found in adx (`mocks/server.mock.ts`) and
  stamina (a spec under `plannings/`).
- Astro (blog), Angular with Nx (mock.man) and a JSX factory of its own (stamina) need more than
  the base.
- A rule only one project can use stays in that project.
- The template new repositories are made from brings no ESLint setup yet; it gets
  `recommended`, and lint-staged runs ESLint there.
- A check in CI of this repository that lints every consumer with the commit of a change, before
  a consumer raises its pin: list the repositories of the organisation that depend on the package,
  take a fresh copy of each, install the commit as its git source with `--ignore-scripts`, run its
  lint.

What the base will report, counted in code without tests where one number stands:

| Rule | adx | stamina | utils |
|---|---|---|---|
| `consistent-type-assertions` | 30 | 4 | 2 |
| `inlinetype` | 1 | 42 | 0 |
| `namedcondition` | 34 | 6 | 1 |
| `elseblock` | 14 | 3 | 0 |
| `leadingnot` | 0 | 13 | 0 |
| type parameter as a word | 0 | 10 | 12 |
| `promisechain` | 0 | 118 | |

Across 9 repositories: `topcomment` 909 / 249, `commentlines` 689 / 72, a tag in a comment about
4,200. The count of tags holds JavaScript files, which the base does not check, so the base
reports fewer.

Per repository:

- **adx:** a rebuild of adx runs in a worktree of its own and brings ESLint into adx. adx
  switches to `recommended` after that rebuild, in agreement with the session that does it.
  - What `recommended` replaces there: the ready rules adx switches on by hand today
    (`no-explicit-any`, `consistent-type-assertions` with `never`, the five `no-unsafe-*`,
    `switch-exhaustiveness-check`, and `noInlineConfig`). Four more rules an item there asked for
    come with it (`no-floating-promises`, `ban-ts-comment`, `no-non-null-assertion`,
    `no-unused-vars`); the last one reported three places on 2026-12-27.
  - What stays in adx's config: its three own rules with their lists of folders (a sealed class
    file, no optional parameter on an exported function, a closed list read whole). Their
    messages name adx.
  - Its helper for types and its copy of the three forms give way to the package's resolver and
    rule tester.
  - Open, measured by nobody: whether a rule of the base contradicts the form its closed-list
    rule asks for (a `switch` without `default`), `unicorn/prefer-switch` and `elseblock` first.
  - Its folder `proto/` keeps its comments, so the comment rules are off there. `schemafile`
    reported 1,259 lines in its tests and examples; the base exempts tests, and the examples need
    a line in adx's config.
- **stamina:** it requires `@param` on every function today; the base forbids tags in TypeScript.
- **utils:** it implements `$try` and `parseJson`. It names their files in the options of `nativetry` and
  `jsonparse`, and `tryimport` knows the package by its `package.json`. No rule is switched off there.
- **lab:** two projects inside it, querywatch and request, load a root config that lab does not
  have; each needs a config of its own when it becomes a repository. A rule in lab asks for an
  `@example` tag. The base's tag ban holds (the person, 2026-12-28); what happens to that rule is
  looked at once speclint is done.

Last step of the rollout:

- A sentence in `~/.claude/rules/` goes once a lint rule replaces it, so that the rule comes from
  speclint alone (the person, 2026-12-28). Three points decide when, and which (the person,
  2026-12-29):
  - No sentence goes before everything in `~/.claude/rules/` that a linter can check is built as a
    lint rule. The rules of the layout, which come after the base, count too.
  - Only what a lint rule replaces goes. A sentence no linter can check stays for now, such as "Ask
    the person before you leave the approach they asked for".
  - Not before every repository has `recommended` on: until then a repository without it would have
    neither the sentence nor the rule (planner). lean-code does not count here, and whether
    anything still holds there afterwards does not matter.
- The tables of the base name the prose file each rule comes from.

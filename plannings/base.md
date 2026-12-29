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
- It has three parts. Part 1 (tasks 1 to 21) builds the package. Part 2 (tasks 22 and 23) changes
  other repositories. The appendix holds the text of the notes for later work.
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
  Read it where a task says so. Change nothing in it.
- This plan lies in the new repository as `plannings/base.md` while it is built (the person,
  2026-12-28). Tick a step off there once it is done. The file goes with the last step of task 23.
- The person makes the new repository with `/lean-code:make-repo`; that command makes its first
  commits on `main`. After that, commits go to a branch of the task and are pushed there. A push
  to `main` waits for the person's word, in every repository.
- Ask the person before you: delete or move a file outside speclint that tasks 22 and 23 do not
  list, or leave a decision of this plan. Only the person makes the repository public.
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
- **Severity:** always `'error'`. The one other value is `'off'`: in TypeScript files for the core
  rules typescript-eslint's preset switches off, and in test files for `schemafile`.
- **Config files are TypeScript:** `eslint.config.ts`, in this repository and in every consumer.
  There is no JSON form of the config. (planner: ESLint loads the file through `jiti`, its default
  loader for a `.ts` config.)
- **Own rules are agnostic:** no name of a project stands in a rule's code, message or test. What
  differs per project is an option the project sets. A rule moved from lean-code keeps no word of
  lean-code. `@honeyglass/utils/ts` is the one name that stays: the `$try` rules are about it.
- **Three rules stay in lean-code:** `guardcatch`, `refusaltext` and `noticetext`. They use the
  resolver and the rule tester, so speclint exports both (planner), and lean-code imports them
  from the package instead of keeping copies.
- **README:** every rule gets an example of code it reports and the code to write instead, more
  than one where one does not show what the rule solves. (planner, told to the person: this holds
  for the own rules and for the ready rules of the tables under "The rules of the base, beyond
  the presets". The other written-out preset rules, about 120, stand as a list with a link to
  their official page.)
- **Typed rules run on TypeScript files only.** A JavaScript file gets the rules that need no
  type information. (planner)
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
  other repositories. Each is an item in `TODO.md` with a note in `plannings/` (task 1).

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
  `@typescript-eslint/no-unused-vars`. Switched on for a JavaScript file beside its core twin, it
  reports the same line twice.
- Two plugin objects under one key stop ESLint: `Cannot redefine plugin "@typescript-eslint"`.
- `no-undef` reports `console`, `process` and `URL` in a `.mjs` file unless the config names globals.
- A `.jsx` file does not parse unless the config sets `ecmaFeatures.jsx`.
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
- `codeload.github.com` answers 404 for a private repository without a token. speclint is private;
  utils, adx and actions are public.
- The supply check of actions passes a git source only when `GIT_SOURCES` names it for the
  repository that installs it, when GitHub places the commit on `main` of the source, and when all
  pins of one source name one commit, the one in a package's peer range included. At actions
  `b28d6d1` no entry lets a repository install speclint; the entry of speclint is for utils.
- Dependabot has proposed no git source in adx or oriko: a pin is raised by hand.
- A consumer outside this repository, made of copies and links as task 21 describes, loaded the
  three entries and reported typed and untyped rules. ESLint stopped with exit 2 when utils, a
  package speclint imports or a file of `dist/` was missing.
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
  README.md           what the package is, how to switch it on, every rule with its example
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
- Each folder keeps its constants in `limits.ts`, its errors in `issues.ts`, and a `README.md`.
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
| all | `**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}` | the four plugins, registered once; `linterOptions.noInlineConfig: true`; every core rule; every unicorn rule; the own rules that read neither TypeScript syntax nor types |
| typescript | `**/*.{ts,mts,cts,tsx}` | the typescript-eslint parser with `projectService: true`; every `@typescript-eslint/*` rule, typed or not; the 28 core rules set `'off'`; `inlinetype`, `privatefield`, `voidreturn`; the typed own rules `errortext`, `refusalthrow`, `promisechain`; the tag ban for TypeScript |
| javascript | `**/*.{js,mjs,cjs,jsx}` | `ecmaFeatures.jsx`; the globals every runtime has (`globals['shared-node-browser']` of the package `globals`, pinned); the jsdoc rules for JavaScript |
| tests | `**/*.{spec,test}.*`, `**/tests/**`, `**/mocks/**` | `'@honeyglass/speclint/schemafile': 'off'`; task 4 adds this block |

A consumer adds the globals of its runtime itself, `globals.node` or `globals.browser`; the
README shows the line.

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

**Comments (`progressive-comments.md`, `js.md`)**

| Enforces | Id | Entry | Origin |
|---|---|---|---|
| no tag in TypeScript | `jsdoc/no-restricted-syntax` | `['error', { contexts: [{ context: 'any', comment: 'JsdocBlock:has(JsdocTag)', message: … }] }]` | ready |
| JavaScript: only the tags that carry a type, with no text after it | `jsdoc/no-restricted-syntax` | two contexts, see below | ready |
| JavaScript: no `{any}`, no `{Function}` | `jsdoc/reject-any-type`, `jsdoc/reject-function-type` | `'error'` each | ready |
| no comment at the top of a file | `speclint/topcomment` | `'error'` | build |
| a comment has at most 5 lines of text | `speclint/commentlines` | `'error'` | build |

The two contexts for JavaScript, both tried:
`JsdocBlock:has(JsdocTag:not([tag=/^(param|returns|type|typedef)$/]))` and
`JsdocBlock:has(JsdocTag[tag=/^(param|returns|type|typedef)$/][description!=""])`.

- The tag ban for TypeScript also reports a pragma written as a JSDoc block, such as
  `/** @jsx h */`. A pragma is written with one star: `/* @jsx h */`. The README says so.
- `js.md` also forbids `{Object}`; the two reject rules do not report it. Find the jsdoc rule
  that does (`jsdoc/check-types` is the candidate), add its line, or say in the report that it
  stays open.

**`$try` and `RefusalError` (`try-catch.md`, `errors.md`)**

| Enforces | Id | Entry | Origin |
|---|---|---|---|
| no native `try` | `speclint/nativetry` | `'error'` | build |
| a destructured `$try` call has its `await` | `speclint/tryawait` | `'error'` | build |
| the error of `$try` is not lost | `speclint/trycause` | `'error'` | move |
| no `.then` or `.catch` chain on a promise | `speclint/promisechain` | `'error'` | build, typed |
| only `RefusalError` is thrown | `speclint/refusalthrow` | `'error'`, option for the classes | move, becomes typed |
| `$try` comes only from `@honeyglass/utils/ts` | `speclint/tryimport` | `'error'`, option for the re-export file | build |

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
- `package.json`: the plugins and `globals` are exact-pinned `dependencies`. Peers: `eslint`
  10.4 or newer, `@honeyglass/utils`, and `typescript` 5.9.3 or newer, as far as
  typescript-eslint supports it. The lower bound of `typescript` is the last 5.x version (the
  person, 2026-12-29).
  `engines.node` 22.13 or newer. No `catalog:`. No script that runs when a consumer installs the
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

1. A `.mjs` file beside TypeScript: no typed rule runs on it, nothing crashes, `console` is no
   finding and `process` is one until the consumer adds `globals.node` (`recommended.api.spec.ts`).
2. A consumer that sets a rule of the base again with its own options, without registering the
   rule's plugin: its options win, and no other rule of the base changes (`recommended.api.spec.ts`).
3. A renamed import, `import { $try as attempt }`: `tryawait`, `trycause` and `tryimport` still
   decide by `$try` (one case per rule with an import alias).
4. A file that starts with a shebang, `// @ts-check`, `/// <reference …>`, a `/* @jsx … */`
   pragma or a licence comment: `topcomment` lets it through (`topcomment.api.spec.ts`).
5. A declaration file: `declare function f(): void` and an overload pass `voidreturn`
   (`voidreturn.api.spec.ts`).

---

# Part 1: the package

When task 21 is done, the README and the code say what was built.

## Task 1: the repository

**Produces:** a repository that builds, tests and lints itself, with an empty plugin.

- [x] The repository exists when you start: the person made it with `/lean-code:make-repo` at
      `~/src/github.com/honeyglass/speclint`, private until task 21. It holds this plan
      as `plannings/base.md`, a minimal `package.json`, a `.gitignore`, and lean-code's security
      and format template (`.prettierrc`, `.prettierignore`, `SECURITY.md`, `CODE_OF_CONDUCT.md`,
      `.github/dependabot.yml`, `.github/workflows/ci.yml`, `dependabot-auto-merge.yml`). Read
      what is there, and extend a file that exists instead of writing a second one for the same
      job. If the folder is missing or is no repository, stop and tell the person.
- [ ] `package.json` (the one that exists): name `@honeyglass/speclint`, `"type": "module"`, the `"imports"` line, the
      three `"exports"` entries pointing at the build, the peers and `engines` of "Global
      constraints", scripts `build`, `typecheck`, `test`, `test:e2e`, `speed`, `lint`,
      `format:check`. Pin ESLint, typescript-eslint, eslint-plugin-unicorn, eslint-plugin-jsdoc,
      `globals` and `jiti` at their newest versions that are at least 3 days old. Install
      `@honeyglass/utils` for development as lean-code does: `github:honeyglass/utils#<sha>`.
- [x] `tsconfig.json` as the layout tree says. The build writes `dist/` with a `package.json`
      whose `"imports"` line points at `.js`, as adx's build script does. `dist/` is in
      `.gitignore` until task 21.
- [x] `index.ts` and `plugin/index.ts`: the plugin object with `meta.name`,
      `meta.namespace: '@honeyglass/speclint'`, `rules: {}` and `configs: { recommended: [] }`.
- [x] `eslint.config.ts`: the consumer's lines from "The config `recommended`", with `./index.ts`
      in place of the package, and `globals.node`. It lints `tests/fixtures/` too.
- [x] `ci.yml` (the template's): build, typecheck, test, lint and format check.
- [x] `plannings/` and `TODO.md`: write one note per section of the appendix (`layout.md`,
      `tests.md`, `react.md`, `angular-testing.md`, `agent.md`, `held.md`, `engine.md`,
      `rollout.md`) and one item in `TODO.md` per note, linking it. A note names a repository
      where a fact belongs to it; it links to no plan, draft or TODO item of another repository.
- [x] `README.md`: what the package is, the lines that switch it on, that a consumer needs `jiti`
      and `@honeyglass/utils`, and that it registers none of the three plugins itself.
- [x] All checks green, commit.

## Task 2: the resolver and the rule tester

**Source:** `eslint/resolve.ts` and `eslint/run.ts` of lean-code. Copy them here; lean-code keeps
its files until task 22.

**Produces:**
- `core/`: the resolver's functions as they are (`keyOf`, `stringOf`, `typesOf`, `variableOf`,
  `originalName`, `readsOf`, `usageOf`, `isInFunction`, the type `Ancestor`), exported again
  through `resolver/index.ts` as `@honeyglass/speclint/resolver`.
- `forms/`, exported through `tester/index.ts` as `@honeyglass/speclint/rule-tester`: the type
  `Spec` (`rule`, `typed?`, `keep?`, `valid`, `invalid`), a function that runs one `Spec` in the
  three forms and returns its failures, and a function that measures the time each rule takes on
  a tree the caller names with a config the caller passes.

- [x] The resolver's error message names `lean-code/` today: give it a text without a project.
- [x] Take from `run.ts` only the three forms and the time measurement. Its list of folders, its
      ceilings per rule, its processor cases and its fence cases are lean-code's and stay there.
- [x] adx's worktree holds an extended copy of the three forms (`tests/utils/forms.ts`) and a
      helper of its own for types (`eslint/typed.ts`). Read both and take what a rule of this
      plan needs, so that adx can later use the package in their place.
- [x] A typed case needs a file path and the folder of a `tsconfig.json`; both come from the
      caller, since lean-code's `refusaltext` will pass its own.
- [x] The measurement returns milliseconds per rule; the caller compares them with its ceiling.
      lean-code's ceilings are 50 ms, and 1000 ms for a typed rule.
- [x] `pnpm run speed` measures this repository's rules on its own code against those two
      numbers. It is no part of `pnpm test`: a time can fail under load for no bug. CI runs it.
- [x] Tests: one rule written for the test, run through the three forms; a rule that fails only
      in the renamed form gives a failure.
- [x] Each file in `tests/api/` runs its own `Spec` through the rule tester under `node:test`, so
      a new rule needs no entry in a list. (`run.ts` of lean-code imports every spec by hand.)
- [x] The copied code throws plain `Error` and uses a native `try`. Leave both until tasks 7 and
      17 report them; those tasks fix them with `RefusalError` and `trySync$`.
- [x] Commit.

## Task 3: `recommended` with the ready rules

**Produces:** `configs.recommended` with the blocks "all", "typescript" and "javascript", and
every ready rule written out.

- [x] Write `tests/api/recommended.api.spec.ts` first:
  - every id in `recommended` names a rule that a registered plugin or ESLint's core has
  - every value is `'error'` or `['error', …]`, except the `'off'` entries this plan names
  - no rule id stands twice in one block
  - every rule that `@eslint/js` `recommended` and typescript-eslint `strictTypeChecked` switch on
    is in `recommended` or in the list of the two rules left out (so an update that adds a preset
    rule fails this test until someone decides; `@eslint/js` is a dev dependency for this test only)
  - no `@typescript-eslint/*` rule stands outside the block "typescript"
  - `recommended` holds no `no-restricted-syntax` and no `no-restricted-imports`
  - the cases 1 and 2 of "Review focus"; a `.jsx` fixture parses
- [x] Generate the two written-out lists once, with a throwaway script that prints the presets'
      rules; paste them as lines. The script is not kept.
- [x] Add the ready rules of the tables with their entries, and the four differences.
- [x] README: one section per ready rule of the tables, with its example. The other written-out
      rules stand as a list, each id linking its official page.
- [x] `tests/api/readme.api.spec.ts`: every own rule and every ready rule of the tables has a
      README section.
- [x] Fix what the config reports in this repository. Commit.

## The task of one rule (tasks 4 to 20)

Every rule task has these steps; the task below gives what is special.

- [x] `tests/api/<rule>.api.spec.ts`: the cases it reports and the cases it lets through, from
      the task. Run: the rule is missing, the test is red.
- [x] `<folder>/<rule>.ts`, exported through the folder's `index.ts` and listed in `plugin/`.
- [x] Run: green in all three forms.
- [x] `recommended`: the rule's line. README: its section with the example.
- [x] Fix what it reports in this repository. All checks green, `pnpm run speed` green, commit.

A moved rule adds: copy the rule and its cases from `eslint/` of lean-code, then remove every
word of lean-code from code, message and cases. lean-code keeps its file until task 22. Words of
lean-code in the cases today: `./lpm/utils.ts`, `../lpm/zod.ts`, `logBug`, `homeTilde`,
`$.ui.log`, "in a hooks module".

### Rules moved from lean-code

**Task 4: `schemafile`** (`schema/`). Reports a Zod call outside a schema file:
`const A = z.object({})` in `a.ts`. `schema.md`: "`<name>.schema.ts` beside the module".
- It hard-codes `\.schema\.ts$` and a module whose last path segment is `zod`. A schema file is
  TypeScript: `.schema.ts`, `.schema.tsx`, `.schema.mts` or `.schema.cts`. A schema in JavaScript is
  reported (`a.schema.mjs`).
- 6 cases to let through and 6 to report come along.
- Add the block "tests" to `recommended`.

**Task 5: `jsonparse`** (`schema/`). Reports `JSON.parse` outside the one helper.
- Today the option `{ file, helper }` is required, and the file is matched as a suffix of the
  linted file's path. Make the option optional: without it every `JSON.parse` is reported, and
  the message names `parseJson` of `@honeyglass/utils/ts`. With it, the named function in the
  named file may call `JSON.parse`.
- 5 and 10 cases come along, all with the option. Add cases for the form without it.

**Task 6: `trycause`** (`try/`). Reports an error of `$try` that reaches no `cause` and is not
thrown: `const { data } = await $try(work)`. Changes:
- Add `trySync$`, which it does not know today.
- Its exception for `void $try(…)` goes (the person, 2026-11-15). The case `void $try(work())`
  moves from the passing cases to the reported ones: 8 and 8 become 7 and 9.
- It finds `$try` by the imported name and does not check the source; `tryimport` holds the source.
- Move `isTryCall` and `errorsOf` to `core/`.
- Its message names no package today: see "Global constraints".

**Task 7: `refusalthrow`** (`errors/`, typed after this task). `errors.md`: "Throw only
`new RefusalError(refusal)`, or rethrow a caught error". Changes:
- Option `classes`, default `['RefusalError']`.
- It passes, as today: `new C(…)` with `C` one of the classes; a rethrown caught error; a thrown
  error of `$try`.
- New, decided by the person on 2026-12-29: the type at the `throw` decides. A thrown value whose
  type is one of the classes or extends one passes. In one repository the rule reported 161 lines
  that throw such a call, `throw refusedWith(…)`. A value with no `new` and no call behind it
  passes too, such as `if (error !== null) throw error` after a library. In a union every member
  has to fit. `unknown`, `any`, `Error` and everything else stay reported. In `?:`, `??` and `||`
  each side has to pass by itself. Behind a cast or an annotation that does not fit, no `new C(…)`
  and no caught error passes; the one exception is a name annotated `unknown` that is assigned
  nothing but caught errors. `never` never fits, so a call that returns `never` is reported too.
  The rule believes the type: `throw {} as RefusalError` passes. The README names this limit.
- Its message names `'lpm/utils.ts' in a hooks module` today: write one that names no project.
- 5 and 6 cases come along.
- It reports this repository's own `throw new Error(…)` (the resolver's `typesOf`, the rule
  tester): they become `RefusalError`.

**Task 8: `errortext`** (`errors/`, typed). `errors.md`: put the original error into `cause`,
"never into your own line". Reports a value of type `Error`, or its `.message`, inside a
template or a `+`: `` `failed: ${error}` ``. Changes:
- Its message names `logBug(ports, refusal)` today: write one that names no project.
- No file is exempt, as its source says today; it gets no option.
- It took about 500 ms on lean-code's code, the other rules under 17 ms.
- 4 and 6 cases come along.

### New rules

Each selector below ran on throwaway files. Write the rule as visitor code. Where a line says how
the rule decides, the line counts and the selector is the starting point.

**Task 9: `leadingnot`** (`flow/`). `core.md`: "Do not start `if` statements with negation
(`if (!...)`)".
- Reports an `if` whose test starts with `!`: follow the left side of `&&` and `||` down to the
  first operand. Selectors that cover one level: `IfStatement > UnaryExpression.test[operator="!"]`
  and `IfStatement > LogicalExpression.test > UnaryExpression.left[operator="!"]`.
- Reports `if (!items.length) return;`, `if (!a && b) …`, `if ((!a && b) || c) …`. Passes
  `if (items.length === 0) return;`, `if (ok === false) …`, `if (a && !b) …`, `while (!done) …`.

**Task 10: `elseblock`** (`flow/`). `core.md`: "Avoid `else` blocks; use `return` or `continue`
instead".
- Reports: `IfStatement > :not(IfStatement).alternate`, the final `else` block.
- An `else if` passes this rule: `core.md` asks for a `switch` only from 3 `else if` on.
  `no-else-return` still reports an `else if` after a branch that returns.

**Task 11: `namedcondition`** (`flow/`). `core.md`: "Name a condition with three or more parts
joined by `&&` or `||` as a variable or function".
- Reports the test of an `if`, a `while`, a `do…while`, a `for` and a ternary when its tree of
  `&&` and `||` has 3 or more operands; a `!( … )` around a part counts through. `??` joins no
  parts. One level of it: `:matches(IfStatement, WhileStatement, ConditionalExpression) >
  LogicalExpression.test[operator!="??"] > LogicalExpression[operator!="??"]`.
- Reports `if (a && b || c) …`. Passes `const ready = a && b || c; if (ready) …` and `if (a && b) …`.

**Task 12: `inlinetype`** (`types/`). `ts.md` shows `import type { Foo }`.
- Reports: `ImportSpecifier[importKind="type"]`, as in `import { type Foo, bar } from './a.ts'`.
- `@typescript-eslint/consistent-type-imports` does not report this form.
  `import-x/consistent-type-specifier-style` does; building these few lines was chosen over one
  more plugin.

**Task 13: `privatefield`** (`types/`). `core.md`: "Use `#` for private fields instead of
`private` keyword".
- Reports the `private` keyword on a field: a property, static or not, and a parameter property
  such as `constructor(private name: string)`.
- Passes: a private constructor, which `#` cannot express, and `private` on a method or an
  accessor, since the prose names fields. The selector
  `[accessibility="private"]:not([kind="constructor"])` matches those too: narrow it.

**Task 14: `voidreturn`** (`types/`). `ts.md`: "Do not write `void` as a function's return type".
- Reports: `:matches(FunctionDeclaration, FunctionExpression, ArrowFunctionExpression) >
  TSTypeAnnotation.returnType > TSVoidKeyword`. A class method and an arrow are reported.
- Passes: a function type (`type Done = () => void`), an interface method, an overload, an
  abstract method, `declare function`, and `Promise<void>`.

**Task 15: `topcomment`** (`comments/`). `progressive-comments.md`: "No comment stands at the top
of a file; a reason for the whole file stands at the declaration that carries it".
- Reports a comment that starts before the first statement when a blank line separates it from
  that statement, or when that statement is an import. A comment that ends on the line directly
  above any other first statement passes: it stands at the code it explains.
- Always passes: a shebang, `// @ts-check`, `/// <reference …>`, a pragma such as `/* @jsx h */`
  or `/* @jsxImportSource … */`, and a licence comment (one that starts with `/*!` or holds
  `@license`).
- Option `allow`: further directives a project needs, as regular expressions.

**Task 16: `commentlines`** (`comments/`). `progressive-comments.md`: "A comment has up to 5
lines of text, tag lines not counted".
- Adjacent `//` lines count as one comment. In a block comment, a line that starts with `@` and an
  empty line count as none.
- Reports a comment of 6 or more text lines. No option: the number is the rule's.

**Task 17: `nativetry`** (`try/`). `try-catch.md`: catch with `$try`, "not with a native try
block".
- Reports: `TryStatement[handler]`. A `try` with `finally` and no `catch` passes.
- The message names `$try` and `trySync$` of `@honeyglass/utils/ts`.
- It reports this repository's own `try` in the rule tester: that becomes `trySync$`.

**Task 18: `tryawait`** (`try/`). `try-catch.md`: `const { data, error } = await $try(…)`.
- Reports a `$try` call that is destructured without `await`:
  `VariableDeclarator[id.type="ObjectPattern"] > CallExpression.init[callee.name="$try"]`, with
  the name resolved, so an import alias counts.
- Passes `return $try(work(), { or: '', expected })`: the caller awaits it.

**Task 19: `tryimport`** (`try/`). `try-catch.md`: "Import … from `@honeyglass/utils/ts`", "never
copy the module", "import them from the one file that re-exports".
- Reports: an import of `$try`, `trySync$` or `anyError` from any other source, and a function or
  variable declared under one of these names.
- Option `reexport`: the path of the one file that re-exports them, matched as a suffix, as
  `jsonparse` matches its helper's file. An import from that file passes, and so does the
  re-export inside it.
- A copy under another name stays invisible to this rule; the README says so.

**Task 20: `promisechain`** (`try/`, typed). `try-catch.md`: "Never chain `.then` or `.catch`",
and a `.catch` on what is no promise stays allowed.
- Reports a call of `.then` or `.catch` whose receiver has a promise type.
- Passes: `.catch` on a Zod schema, a hook registration `on('x', f).catch(…)` whose receiver is
  no promise, and `await` in their place.
- A trial by name alone reported 37 lines in one repository, by type 3: the type decides.

## Task 21: the git source

**Produces:** a commit on `main` that a consumer installs with
`"@honeyglass/speclint": "github:honeyglass/speclint#<sha>"`, as it installs `@honeyglass/utils`.

It starts when task 17, the last rule task, is closed, and no other implementer runs beside it. The
review of the whole part 1 comes after "The consumer test" and before "The first install".
(planner: earlier, every rule task would carry a rebuilt `dist/`; later, that review would not see
the switch.) Between "The consumer test" and that review, one implementer alone makes the entry in
`GIT_SOURCES`, as task 22 says.

**The committed build**

- [x] The implementer's first step (the person, 2026-12-29): change `package.json` as below and
      commit it, with the lockfile if `pnpm install` changes it. Use lean-code's commit tool. If
      that tool refuses the commit because of `package.json` or the lockfile, commit with git
      directly: the same message form, no session link, no co-author.
  - the script `test` no longer runs `pnpm run build` first, which would repair a stale `dist/`
    before a test reads it
  - the peer `@honeyglass/utils` names the commit the dev dependency names,
    `github:honeyglass/utils#a6c8b941393ba0831b2909a54dae0a59d40f50bf`, in place of `*`
  - the peer `typescript` gets a new lower bound (the person, 2026-12-29): TypeScript 5.9.3,
    the last 5.x version, is the minimum of speclint, and `@honeyglass/utils` stays as it is. An
    older version is not supported. A run shows that the types of `@honeyglass/utils` resolve under
    the bound. They resolve when a file that imports from `@honeyglass/utils/ts` type-checks under
    that version without an error from the package's declaration files, and a typed rule of speclint
    sees the declared type: a `refusalthrow` case that throws a value typed with a class of the
    package passes. The line goes into the commit of this step. A sentence of the README or a doc
    that names a TypeScript version goes into the shared commit of "The committed build"
- [x] `tests/api/build.api.spec.ts`, which exists, gets two cases. One builds into a temporary
      folder and compares every file with `dist/`, `dist/package.json` included, as
      `tests/api/dist.api.spec.ts` of adx does. One fails when git tracks a `.gitattributes`, as
      the `test` script of utils does. See each one red: with a changed file in `dist/`, and with a
      `.gitattributes` in the index.
- [x] `.gitignore` loses `dist/`, and `dist/` is added as `pnpm run build` leaves it.
- [x] `.prettierignore` names `dist/`, as in utils and adx. `eslint.config.ts` gets
      `globalIgnores(['dist/'])`: `includeIgnoreFile` covered the folder until now.
      `tests/fixtures/` stays linted.
- [x] `ci.yml`: the step of adx takes the place of `pnpm run build`. It builds, and fails when
      `git status --porcelain -- dist/` names a file.
- [x] SECURITY.md names both checks and why: a consumer runs `dist/`, so it holds nothing the code
      a reviewer reads does not say, and the archive holds what the repository holds.
      CONTRIBUTING.md says that `dist/` is committed as the build leaves it.
- [x] All checks green. These steps, without the first, are one commit.

**The consumer test**

`dist/` equal to its build does not show that a consumer can load it: speclint is a plugin with a
peer, and its `#core` imports, its dependencies and its peer resolve from the consumer's folder.

- [x] `tests/e2e/consumer.e2e.spec.ts`, run by `pnpm run test:e2e`. It makes a consumer in a
      temporary folder outside the repository, by its real path, and removes it after the run. It
      downloads nothing.
  - The package: the files git tracks or would add (`git ls-files --cached --others
    --exclude-standard`), copied to
    `node_modules/.pnpm/speclint/node_modules/@honeyglass/speclint` and linked from
    `node_modules/@honeyglass/speclint`, as pnpm lays it out. A `dist/` that `.gitignore` names is
    missing here, as it is for a consumer.
  - Beside the package: links to its `dependencies` and `peerDependencies` in this repository's
    `node_modules`, read from its `package.json`, and to nothing else. So an import that
    `package.json` does not declare fails.
  - The consumer: a `package.json`, the files of `tests/fixtures/consumer/`, and links to
    `eslint`, `typescript`, `jiti`, `@types/node` and `@honeyglass/utils`. The test writes
    `eslint.config.ts` and one `.ts` file with code the rules report. The config holds
    `recommended` and one rule of `@typescript-eslint` set by id without registering the plugin.
- [x] It asserts:
  - `@honeyglass/speclint`, `/resolver` and `/rule-tester` resolve to the copy, not to this
    repository, and load
  - ESLint, run as a program in the folder, reports the expected ids: an own rule without types, a
    typed own rule, a `$try` rule, the rule set by id, and `no-undef` for `process` in the `.mjs`
    file
- [x] `ci.yml` runs `pnpm run test:e2e`.
- [x] README: the two lines a consumer adds to `package.json`, speclint and `@honeyglass/utils`,
      each at a full commit of `main`, in place of "the package is not on npm yet". The utils
      commit is the one speclint's peer names. A pin is raised by hand: the new sha in
      `package.json`, `pnpm install`, and the utils commit with it where the peer moved.
- [x] `plannings/rollout.md`: its item on a check in CI that lints every consumer speaks of the
      commit of a change, as in the appendix.
- [x] All checks green, commit.

**The first install**

The names of private repositories in `plannings/`, in this plan and in the history may be public
(the person, 2026-12-29). Nothing is removed and nothing is renamed, and `base` keeps its single
commits.

- [ ] The person makes the repository public themselves, after the review of the whole part 1 (the
      person, 2026-12-29). A consumer's pnpm gets a 404 for a private one.
- [ ] The Dependabot workflows become the public templates of actions, at the commit the workflows
      pin: `dependabot-rerun.yml` changes, `dependabot-rerun-active.yml` is new,
      `dependabot-auto-merge.yml` stays. The supply check fails on the private ones once the
      repository is public. SECURITY.md follows in the same commit.
- [ ] The merge of `base` into `main` is the person's and waits for their word; CI is green there.
      The sha a consumer names is a commit of `main`.
- [ ] Install that commit once for real, in an empty folder outside every repository: the
      `pnpm-workspace.yaml` of this repository, and a `package.json` with speclint, utils, `eslint`,
      `typescript` and `jiti`. `pnpm install` runs no script, the lockfile names one commit of
      utils, and ESLint reports a fault in one file. If the peer does not resolve, stop and ask the
      person.

---

# Part 2: the other repositories

A work order for other repositories. It goes with `plannings/base.md` at the end of task 23.

## Task 22: lean-code takes its five rules from the package

Only the source of the five rules changes. lean-code does not switch on `recommended` here; that
is the rollout, a later item.

- [ ] Task 21 is done, its last step included: the commit lean-code names lies on `main` of the
      public repository. There is no wait of 3 days: `minimumReleaseAge` counts for versions from
      the registry, and a git source is held by its commit.
- [ ] An agent, not the person, adds speclint to `GIT_SOURCES` in the supply check of actions (the
      person, 2026-12-29). lean-code needs an entry there that lets it install
      `@honeyglass/speclint` from `honeyglass/speclint`. At `b28d6d1` lean-code has no entry at
      all, and `@honeyglass/actions`, which it installs too, is no git source any more. lean-code's
      workflows pin older commits of the check (`1a6544e`, `c3cd39e`), whose list lacks speclint,
      so those pins move to a commit that holds the entry. They move in lean-code, as part of this
      task and not of the work on actions: after the entry is merged into `main` of actions, and
      after the next step, the question about other sessions.
  - Open with the person: their word of 2026-12-29 names speclint. lean-code also installs
    `@honeyglass/utils` and `@honeyglass/actions` from git, so an entry for speclint alone does not
    let it pass once its pins move. At `b28d6d1` the check refuses `@honeyglass/actions` for every
    repository. The person decides whether the entry also names `@honeyglass/utils`, and what
    happens to `@honeyglass/actions` in lean-code. The work on actions is not dispatched before
    they answer.
  - Who: one implementer, alone, never beside another implementer. (planner)
  - When: after "The consumer test" of task 21 and before the review of the whole part 1, so ahead
    of the step above. (planner)
  - How: in a clone of `honeyglass/actions` of its own. The entry goes on a branch and gets a
    review. The branch is pushed, and nothing is merged. (planner: the person said that the existing
    checkouts of actions stay untouched)
  - The person sees the diff before anything goes to `main` of actions, and the merge there is
    theirs. Start the next steps once the person says that this is settled.
- [ ] lean-code has sessions of its own at work. Before you change it, read `git status` there
      and ask the person whether another session works in it.
- [ ] `pnpm run test:rules` may be red today for a reason outside this plan (a file that no
      `tsconfig.json` covers). Save its output before the first change and compare after the last;
      do not fix that fault here.
- [ ] The person commits `package.json` and the lockfile of lean-code with the dev dependency
      `"@honeyglass/speclint": "github:honeyglass/speclint#<sha>"`. Its `@honeyglass/utils` names
      the commit speclint's peer names: the supply check passes one commit per source.
- [ ] `eslint.config.js` and `eslint/refusal.config.js`: the five rules come from the package
      under their new ids, with the options lean-code sets today (`jsonparse`:
      `{ file: 'lpm/utils.ts', helper: 'parseJson' }`; `refusalthrow` stays off in the three
      manager folders). `refusal.config.js` switches on every rule of the plugin `lean-code` by
      key and sets `lean-code/jsonparse`; ESLint stops on a rule the plugin no longer has.
- [ ] Delete from `eslint/`: `errortext.ts`, `jsonparse.ts`, `schemafile.ts`, `trycause.ts`,
      `refusalthrow.ts`, their five files in `eslint/tests/`, and `resolve.ts`.
- [ ] `guardcatch.ts`, `refusaltext.ts` and `noticetext.ts` import the resolver from
      `@honeyglass/speclint/resolver`. `eslint/index.ts` lists these three only.
- [ ] `run.ts` keeps what is lean-code's (its folders, its ceilings, its processor cases, its
      fence cases) and takes the three forms and the measurement from
      `@honeyglass/speclint/rule-tester`. It reads the ids `lean-code/<rule>` for its ceilings:
      the five moved rules leave that list.
- [ ] These stay as they are: `zodimport.ts`, `zod.config.js`, and the fences in
      `eslint.config.js`. They are lean-code's config, not shared rules.
- [ ] Before a file goes, search lean-code for every reference to it, as
      `~/.claude/rules/broken-references.md` says. Search also for the old ids `lean-code/<rule>`
      of the five rules: `tests/api/lint.api.test.ts` and `README.md` hold them. Fix each hit in
      the same change.
- [ ] `pnpm run lint` and `pnpm test` green, `pnpm run test:rules` no worse than the saved
      output, commit in lean-code.

## Task 23: one place for lint

After this task no other repository holds a plan or an open item about a shared lint rule or a
shared lint config. Two rules decide every case:

- Delete at the old place only once the content stands in speclint or is built.
- What concerns one repository's own behavior stays there: a rule only that repository can use,
  a fence, and how lean-code delivers findings (its lint at the end of a turn, its commit tool).

Before any change:

- adx's `TODO.md` holds uncommitted lines of the person (items #107 to #111). Change only the
  items named below, and commit there only with the person's word.
- This task changes no code and no config of adx, and nothing in its worktree.
- For lean-code, the step of task 22 on its other sessions holds: read `git status` there, and ask
  the person whether another session works in it.

- [ ] Work the table of TODO items below.
- [ ] Delete `~/.claude/lab/docs/speclint/plan.md` without taking a decision from it: it is
      outdated, and this plan replaces it. Fix every reference to it in the same change:
      lab `TODO.md` (item #106, which goes anyway), lean-code `TODO.md` (the "Related" lines of
      #474 and #419), and in lean-code `plannings/plans/`: `repo-template/plan.md`,
      `honeyglass-utils/research.md`, `make-repo-to/plan.md`, `restructure/plan.md`,
      `minimal-mode/rebuild.md`, `syntax-manager/research/3-own-research.md`,
      `supply-chain/plan.md`. Three `.jsonl` files under `plannings/probes/` hold the path as
      measured data; leave them.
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

73 items in the TODO files name lint. 19 change; the others stay.

| Repository | Item | What happens |
|---|---|---|
| lab | #106 | Delete. It is this package. Its parts: built by this plan; or in the notes `angular-testing.md`, `agent.md` and `held.md`; the JSON form of the config is dropped. |
| lab | #107 | Delete. The rule on the shape of a library's error class stands in `held.md` under the candidates. |
| lab | #105 | Delete. That querywatch and request need a config of their own stands in `rollout.md`. |
| lean-code | #451 | Delete. Built: `nativetry`, `tryawait`, `promisechain`, `tryimport`, and `trycause` with `trySync$`. Switching them on for lean-code's whole tree stands in `rollout.md`. |
| lean-code | #419 | Remove its sentences on lint: that the own rules follow into a shared package, that three rules move and a rule requires `$try`, that the import rule allows two sources, and that every file opens with a `/** … */` comment. The last one is dropped: `progressive-comments.md` says no comment stands at the top of a file. The rest of the item stays. |
| lean-code | #402 | Remove the list entry on ESLint rules and the line that the item drops out with another engine. The rest stays. |
| lean-code | #408 | Remove "the template brings an ESLint setup, lint-staged runs ESLint" and the open point "ESLint in the template"; both stand in `rollout.md`. The CI part stays. |
| lean-code | #222 | Remove how the door rule is enforced; it stands in `layout.md`. Changing lean-code's imports stays. |
| lean-code | #145 | Delete. Built: early return, negated conditions, `#` fields, `for...of`, the `else` rule, `switch` from 3 `else if` on. Its open parts stand in `held.md` under the candidates. The rule texts it names are no lint and need no item. |
| lean-code | #403 | Remove the lint part (whether ESLint stays the engine); it stands in `engine.md`. The test infrastructure stays. |
| lean-code | #474 | Remove the package "one check in code" and the tool choice; both stand in `agent.md`. Its other two packages stay. |
| lean-code | #214 | Remove "move each line a lint can decide into ESLint" and the ESLint configs per test folder; both stand in `tests.md`. The rule texts and the skills stay. |
| lean-code | #68 | Remove "complexity of changed functions" and "duplicated blocks"; both stand in `agent.md`. The rest stays. |
| lean-code | #360 | Remove the clause on `eslint/errortext.ts` and `eslint/resolve.ts`; it stands in `engine.md`. The clause on `eslint/refusaltext.ts` stays. |
| lean-code-next | #11 | Delete. The door rule stands in `layout.md`. |
| adx | #107 | Delete. Stands in `layout.md`. |
| adx | #53 | Delete. Stands in `layout.md`. |
| adx | #108 | Delete. The four rules come with `recommended`; what they find in adx stands in `rollout.md`. |
| adx | #109 | Delete. Built: the tag ban, `topcomment`, `commentlines`. That `proto/` keeps its comments stands in `rollout.md`. |

These stay, by the second rule above:

- lean-code, a rule, a check or research of its own: #432, #456, #260, #275, #475, #167, #169.
- lean-code, its fences: #324, #303, #281, #113, #444, and #452 in `syntax-manager/TODO.md`.
- lean-code, its commit tool, its hooks, its own lint run and its rule texts: #142, #488, #14,
  #161, #385, #108, #355, #187, #189, #325, #219, #194, #223, #424, #212, #197, #410.
- lean-code, lint named in passing: #296, #461, #115, #209, #205, #482, #399, #368, #372, #375, #204.
- lean-code-next: #4, #5, #8, #12, #13, #15, #16. lab: #26, #33, #70.
- stamina #6, blog #7, oriko #28.

A reference to a deleted item in another item goes in the same change.

### The plan files

Plan files of lean-code and lean-code-next that plan a shared lint rule or config. The part named
goes once its content stands here; the rest of the file stays.

| File | What goes |
|---|---|
| lean-code `plannings/plans/eslint-agentic-rules-plan.md` | the whole file; its leads stand in `held.md`, `layout.md` and `agent.md` |
| lean-code `plannings/plans/supply-chain/plan.md` | in section 12, what it says about speclint: that it goes out on npm, and how a rule change is tested. What it says about other packages stays |
| lean-code `plannings/plans/repo-template/plan.md` | the work packages on a shared ESLint config and its rollout |
| lean-code `plannings/plans/restructure/plan.md` | section 3's list of what code can check, and the package "one check in code" |
| lean-code `plannings/plans/honeyglass-utils/research.md` and `plan.md` | the answer on where the rules go and the `$try` rule |
| lean-code-next `plannings/architecture/analysis.md` | the lines that plan the door rule and "one object, no free export" as shared rules |

lean-code `plannings/plans/supply-chain/sources/eslint-config-supply-chain.md` stays where it is: it
is research on releases over npm, which speclint does not use, and section 12 above cites it.

Read each part before it goes, and add to the matching note what the note lacks.

---

# Appendix: the notes for `plannings/`

Task 1 writes one file per section below and one item in `TODO.md` that links it. The facts come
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
- Three checks need the whole repository, not one file: a folder has its `index.ts`, a folder
  holds at most 15 jobs, the repository holds no module file but `.ts`. ESLint rules see one file
  at a time, so these become a command of the package or stay a test.
- File rules that wait here:
  - File name of one lowercase word: `check-file/filename-naming-convention` with `'+([a-z0-9])'`
    and `ignoreMiddleExtensions: true` (eslint-plugin-check-file 3.3.2). It also reports
    `List.tsx` and `user-list.component.ts`, so React and Angular need their own setting.
  - The `.ts` ending in a relative import: the selector `:matches(ImportDeclaration,
    ExportNamedDeclaration, ExportAllDeclaration) > Literal.source[value=/^\.{1,2}\u002F(?!.*\.[a-z]+$)/]`,
    or `n/file-extension-in-import` with `'always'`. It holds only where Node resolves the
    imports, not under a bundler or Angular.
  - No new `.js` file, with a list of the config files a tool loads only as JavaScript.
  - In JavaScript: `import.meta.dirname` instead of `__dirname`, no `require` and no
    `module.exports` outside `.cjs`, `// @ts-check` on line 1.
- Code that exists and moves in when this is built: a layout test in adx (17 checks on the real
  code, 13 on broken sample trees), an import rule in hairsis whose lists (`MAY_IMPORT`) become
  options, and a check in hairsis that every code file is covered by `tsconfig.json` and by the
  ESLint config.
- Its first target is this repository.

### `plannings/tests.md`: the config for tests

What it will hold: the rules of `~/.claude/rules/testing.md` a linter can check.

- The kind in the file name: `check-file/filename-naming-convention` with
  `{'**/*.{spec,test}.{ts,tsx,js}': '+([a-zA-Z0-9.-]).@(api|internals|e2e|throwaway).@(spec|test)'}`.
- The folder of a kind: `check-file/folder-match-with-fex` with `{'*.api.spec.ts': '**/tests/api/**/'}`
  and its siblings.
- No committed throwaway test: `check-file/filename-blocklist`, in CI only, since the file is
  legal during a task.
- An error assertion names a type or a code: the selector
  `CallExpression[callee.property.name=/^(throws|rejects)$/][arguments.length=1]`.
- No ticket id in a test name: a pattern per project, default `#\d+`. A general pattern was right
  in 1 of 11 hits.
- The test runner matters: most repositories use `node:test`, which has no `.each`. The vitest
  plugin's rules stay silent there until `settings.vitest.vitestImports: ['node:test']` is set.
  Never switch on `prefer-each` for `node:test`.
- Candidates from an earlier item: the rules of `eslint-plugin-testing-library` and
  `eslint-plugin-playwright`, for each line of the test rules a lint can decide. Give test folders
  their rules by path, not by file ending.
- It is its own config because four repositories name their tests differently today.

### `plannings/react.md`: the config `react`

What it will hold: the rules of `jsx.md` and `tsx.md`.

- Ready: `@eslint-react/no-missing-key`, `@eslint-react/no-array-index-key`,
  `@eslint-react/no-duplicate-key`, `react-hooks/purity`, `@eslint-react/set-state-in-render`,
  `@eslint-react/no-leaked-conditional-rendering` (it reports numbers, not strings).
  `@eslint-react` 5.30.10 and `eslint-plugin-react-hooks` 7.1.1 support ESLint 10;
  `eslint-plugin-react` 7.37.5 does not.
- To build: a named `Props` type (a component parameter typed inline, or by a type whose name
  does not end in `Props`), no `.map()` inside a `.map()` in markup, no random value as a `key`.
- Not worth a rule: "`onX` gets `handleX`". All 8 sampled reports were wrong.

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

### `plannings/engine.md`: the engine

Two questions about what runs the rules. Research only; nothing is decided.

- Whether ESLint stays: Oxlint, Bun and Vite+ were named as replacements. A replacement must run
  the own rules, typed rules included, and a config that writes every rule out. Check first whether
  Oxlint runs JavaScript plugins. The own rules keep ESLint's shape (`meta`, `messages`, `create`),
  so they move along if the engine changes.
- TypeScript 7: typescript-eslint supports TypeScript below 6.1.0. The typed own rules
  (`errortext`, `promisechain`, `refusalthrow`) and the resolver import TypeScript's JavaScript
  API, so they move to TypeScript 7 only once typescript-eslint does.

### `plannings/rollout.md`: switching on `recommended` in each repository

What it will hold: one entry per repository, with what stands in the way.

In general:

- Two repositories run ESLint 9 and must move to ESLint 10 first: mock.man and bisku.io.
- A repository needs `@honeyglass/utils` once `recommended` is on. Native `try` blocks counted in
  code: hairsis 14, blog 17, stamina 4, utils 2.
- A repository that registers `@typescript-eslint`, `unicorn` or `jsdoc` itself beside
  `recommended` stops with `Cannot redefine plugin`; hairsis and lean-code each install
  typescript-eslint today. It sets those rules by id instead.
- A repository with `--max-warnings 0` fails on every old `eslint-disable` comment once
  `noInlineConfig` is on. A described one in hairsis moves into its config.
- Files outside every `tsconfig.json` stop a typed run: found in adx (`mocks/server.mock.ts`),
  stamina (a spec under `plannings/`) and lean-code (`utils/testdataci.ts`).
- Astro (blog), Angular with Nx (mock.man) and a JSX factory of its own (stamina) need more than
  the base.
- A rule only one project can use stays in that project, as lean-code's three do.
- The template new repositories are made from brings no ESLint setup yet; it gets
  `recommended`, and lint-staged runs ESLint there.
- A check in CI of this repository that lints every consumer with the commit of a change, before
  a consumer raises its pin: list the repositories of the organisation that depend on the package,
  take a fresh copy of each, install the commit as its git source with `--ignore-scripts`, run its
  lint.

What the base will report, counted in code without tests where one number stands:

| Rule | adx | lean-code | stamina | utils |
|---|---|---|---|---|
| `consistent-type-assertions` | 30 | 72 | 4 | 2 |
| `inlinetype` | 1 | 63 | 42 | 0 |
| `namedcondition` | 34 | 65 | 6 | 1 |
| `elseblock` | 14 | 13 | 3 | 0 |
| `leadingnot` | 0 | 3 | 13 | 0 |
| type parameter as a word | 0 | 38 | 10 | 12 |
| `promisechain` | 0 | 3 | 118 | |

Across 9 repositories: `topcomment` 909 / 249, `commentlines` 689 / 72, a tag in a comment about
4,200 (JavaScript files included).

Per repository:

- **lean-code:** it takes five rules from the package first. Switching on all of `recommended`
  for its whole tree, its three manager folders included, is its rollout.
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
- **utils:** it implements `$try` and `parseJson`: `nativetry`, `tryimport` and `jsonparse`
  report there, and it switches them off for those files.
- **lab:** two projects inside it, querywatch and request, load a root config that lab does not
  have; each needs a config of its own when it becomes a repository. A rule in lab asks for an
  `@example` tag. The base's tag ban holds (the person, 2026-12-28); what happens to that rule is
  looked at once speclint is done.

Last step of the rollout:

- A sentence in `~/.claude/rules/` that a rule of the base enforces goes, so that the rule comes
  from speclint alone (the person, 2026-12-28). Not before every repository has `recommended` on:
  until then a repository without it would have neither the sentence nor the rule (planner). The
  tables of the base name the prose file each rule comes from.

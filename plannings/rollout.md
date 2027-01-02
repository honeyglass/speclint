# Switching on `recommended` in each repository

What it will hold: one entry per repository, with what stands in the way.

In general:

- Two repositories run ESLint 9 and must move to ESLint 10 first: mock.man and bisku.io.
- A repository needs `@honeyglass/utils` once `recommended` is on. Native `try` blocks counted in
  code: hairsis 14, blog 17, stamina 4, utils 2.
- A repository that registers `@typescript-eslint`, `unicorn` or `jsdoc` itself beside
  `recommended` stops with `Cannot redefine plugin`; hairsis installs typescript-eslint today.
  Before such a repository switches `recommended` on, it has to drop its own registration and set
  those rules by id.
- The supply check of actions refuses speclint in a repository until the person adds it there to
  `GIT_SOURCES`, as a source of that repository. At actions `f4a33c8` no repository has that entry,
  so the check refuses speclint in every consumer that runs it. A pinned commit has to be on `main`
  of speclint.
- A repository with `--max-warnings 0` fails on every old `eslint-disable` comment once
  `noInlineConfig` is on. A described one in hairsis moves into its config.
- Files outside every `tsconfig.json` stop a typed run: found in adx (`mocks/server.mock.ts`) and
  stamina (a spec under `plannings/`).
- Astro (blog), Angular with Nx (mock.man) and a JSX factory of its own (stamina) need more than
  the base.
- A rule only one project can use stays in that project.
- The template new repositories are made from brings no ESLint setup yet; it gets
  `recommended`, and lint-staged runs ESLint there.
- For now each repository lints itself (the person, 2026-12-31). A repository binds speclint to one
  commit. A change to speclint reaches it when it raises that commit, and its own CI then shows the
  new lint errors, a crash or a hang in that one pull request.
- An idea for later: a check in CI of this repository that lints every consumer with the commit of a
  change, before a consumer raises its pin: list the repositories of the organisation that depend on
  the package, take a fresh copy of each, install the commit as its git source with
  `--ignore-scripts`, run its lint.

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

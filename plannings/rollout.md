# Switching on `recommended` in each repository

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

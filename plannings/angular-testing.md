# The config `angular-testing`

What it will hold: 44 rules for Angular unit tests (`*.spec.ts`, mocks, helpers), ported to
ESLint's rule API one by one.

- Nine groups, named by the prefixes of their rule ids: QRY, BAN, STB, RND, MCK, FST, HLP, NAM,
  A11Y. In their reference list, 19 rules are a regex over the text, 21 need a handler on the
  syntax tree, 4 are marked for a person to check.
- Some read Angular templates.
- The planning files of these rules, 28 entries, belong in `plannings/angular-testing/`.
- No Angular code was linted in the trials of the base; do that before this config is built.

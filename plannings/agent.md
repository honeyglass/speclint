# The agent layer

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
- How findings reach an agent: the lean-code plugin lints at the end of a turn, and the next prompt
  carries the result; its commit tool refuses a commit with a lint error. Both stay there. The hook
  the README shows for Claude Code lints after each edit; `plannings/realuse.md` switches it on in
  this repository.

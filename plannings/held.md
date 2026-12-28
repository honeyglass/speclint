# Rules held back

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

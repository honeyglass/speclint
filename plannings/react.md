# The config `react`

What it will hold: the rules of `jsx.md` and `tsx.md`.

- Ready: `@eslint-react/no-missing-key`, `@eslint-react/no-array-index-key`,
  `@eslint-react/no-duplicate-key`, `react-hooks/purity`, `@eslint-react/set-state-in-render`,
  `@eslint-react/no-leaked-conditional-rendering` (it reports numbers, not strings).
  `@eslint-react` 5.30.10 and `eslint-plugin-react-hooks` 7.1.1 support ESLint 10;
  `eslint-plugin-react` 7.37.5 does not.
- To build: a named `Props` type (a component parameter typed inline, or by a type whose name
  does not end in `Props`), no `.map()` inside a `.map()` in markup, no random value as a `key`.
- Not worth a rule: "`onX` gets `handleX`". All 8 sampled reports were wrong.

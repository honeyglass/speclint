# The engine

Two questions about what runs the rules. Research only; nothing is decided.

- Whether ESLint stays: Oxlint, Bun and Vite+ were named as replacements. A replacement must run
  the own rules, typed rules included, and a config that writes every rule out. Check first whether
  Oxlint runs JavaScript plugins. The own rules keep ESLint's shape (`meta`, `messages`, `create`),
  so they move along if the engine changes.
- TypeScript 7: typescript-eslint supports TypeScript below 6.1.0. The typed own rules
  (`errortext`, `promisechain`, `refusalthrow`) and the resolver import TypeScript's JavaScript
  API, so they move to TypeScript 7 only once typescript-eslint does.

# plugin

The door behind `@honeyglass/speclint`: it puts the rules and the config `recommended` together
into the one plugin object ESLint takes.

```ts
import speclint from '#plugin';

speclint.configs.recommended; // the blocks a consumer passes to defineConfig
```

`recommended.ts` writes out every rule by id, one line each. ESLint reads the blocks in order, and
a later one wins where two name the same rule:

| Block        | Files                     | Rules                                                                                                                          |
| :----------- | :------------------------ | :----------------------------------------------------------------------------------------------------------------------------- |
| `all`        | JavaScript and TypeScript | those that read neither TypeScript syntax nor types                                                                            |
| `typescript` | TypeScript                | those of typescript-eslint, `'off'` for the core rules it switches off, and the own rules that read TypeScript syntax or types |
| `javascript` | JavaScript                | those for the JSDoc types of a JavaScript file                                                                                 |
| `tests`      | test files and mocks      | `'off'` for `schemafile`: a test may build a schema of its own                                                                 |

A rule that needs types stands in `typescript` alone: on a JavaScript file it stops ESLint.

## The rules of a folder

A feature folder exports its rules from its `index.ts`, each under its name, and nothing else:

```ts
export { default as schemafile } from './schemafile.ts';
```

`index.ts` spreads each folder into `rules`, so the next rule of a folder is one line in that
folder, and a new folder is one import and one spread here. The type checker refuses an export that
is no rule.

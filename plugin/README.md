# plugin

The door behind `@honeyglass/speclint`: it puts the rules and the config `recommended` together
into the one plugin object ESLint takes.

```ts
import speclint from '#plugin';

speclint.configs.recommended; // the blocks a consumer passes to defineConfig
```

`recommended.ts` writes out every rule by id, one line each. ESLint reads the blocks in order, and
a later one wins where two name the same rule:

| Block        | Files                     | Rules                                                                      |
| :----------- | :------------------------ | :------------------------------------------------------------------------- |
| `all`        | JavaScript and TypeScript | those that read neither TypeScript syntax nor types                        |
| `typescript` | TypeScript                | those of typescript-eslint, and `'off'` for the core rules it switches off |
| `javascript` | JavaScript                | those for the JSDoc types of a JavaScript file                             |

A rule that needs types stands in `typescript` alone: on a JavaScript file it stops ESLint.

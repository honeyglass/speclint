# plugin

The door behind `@honeyglass/speclint`: it puts the rules and the config `recommended` together
into the one plugin object ESLint takes.

```ts
import speclint from '#plugin';

speclint.configs.recommended; // the blocks a consumer passes to defineConfig
```

`recommended.ts` writes out every rule by id, one line each. ESLint reads the blocks in order, and
a later one wins where two name the same rule:

| Block   | Files                      | Rules                                                                     |
| :------ | :------------------------- | :------------------------------------------------------------------------ |
| `all`   | every file speclint checks | every rule, and `'off'` for the core rules typescript-eslint switches off |
| `tests` | test files and mocks       | `'off'` for `schemafile`: a test may build a schema of its own            |

Both match only files with one of the endings in `limits.ts`.

## The rules of a folder

A feature folder exports its rules from its `index.ts`, each under its name, and nothing else:

```ts
export { default as schemafile } from './schemafile.ts';
```

`index.ts` spreads each folder into `rules`, so the next rule of a folder is one line in that
folder, and a new folder is one import and one spread here. The type checker refuses an export that
is no rule.

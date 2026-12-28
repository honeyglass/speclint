# speclint

`@honeyglass/speclint` is one ESLint plugin with one config, `recommended`, that every repository
switches on instead of keeping a rule list of its own.

In development: the package is not on npm yet, and `recommended` gets its rules one by one.

## Switch it on

```ts
// eslint.config.ts
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import speclint from '@honeyglass/speclint';

export default defineConfig([
  includeIgnoreFile(`${import.meta.dirname}/.gitignore`),
  speclint.configs.recommended,
]);
```

## What your repository needs

| Package             | Why                                                                                |
| :------------------ | :--------------------------------------------------------------------------------- |
| `eslint`            | 10.4 or newer; it runs the rules                                                   |
| `typescript`        | below 6.1.0, as typescript-eslint supports it                                      |
| `jiti`              | ESLint loads an `eslint.config.ts` through it                                      |
| `@honeyglass/utils` | `$try` and `RefusalError`, which the rules ask for, come from it; it is not on npm |

Name `@honeyglass/utils` in your `package.json` by a full commit id, as
`github:honeyglass/utils#<sha>`.

> [!WARNING]
> Register none of the plugins `@typescript-eslint`, `unicorn` and `jsdoc` yourself.
> `recommended` brings them, and a second copy stops ESLint with `Cannot redefine plugin`. To
> change one of their rules, set it by its id, such as `'unicorn/prefer-switch': 'off'`.

## More

- [resolver/README.md](resolver/README.md): what a name in linted code stands for, for a rule of your own
- [tester/README.md](tester/README.md): run the cases of such a rule, and measure its time
- [CONTRIBUTING.md](CONTRIBUTING.md): how to work on speclint
- [SECURITY.md](SECURITY.md): how this repository guards its supply chain
- [TODO.md](TODO.md): what comes later

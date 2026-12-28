# comments

The rules about where a comment stands and what it holds.

## topcomment

```ts
// The API takes one request at a time.  (reported: an import follows)
import { queueOf } from './queue.ts';

// The API takes one request at a time.  (let through)
const requests = queueOf({ atOnce: 1 });
```

`topcomment` reads the comments before the first statement. It reports one when an import follows,
with a blank line between or without, and before any other statement when a blank line stands
somewhere between the two. Each `//` line is a comment of its own.

It lets these through:

- a comment directly above a first statement that is no import, also above `'use strict'` and
  `export … from`
- every comment behind the first statement, also one between two imports
- a comment in a file without a statement, such as a file of `@typedef` blocks

It has no fix: which declaration carries the reason is a judgment.

### What always passes

This list is closed, and `ALLOWED` in `limits.ts` holds it. Each entry is matched from the first
character of the comment, except `@license`:

| Comment                                                                                 | Matched as                                   |
| :-------------------------------------------------------------------------------------- | :------------------------------------------- |
| `#!/usr/bin/env node`                                                                   | the shebang                                  |
| `// @ts-check`, `// @ts-nocheck`, `// @ts-expect-error`                                 | a line comment that starts with it           |
| `/// <reference … />`                                                                   | a line comment with three slashes            |
| `/* @jsx h */`, `@jsxFrag`, `@jsxImportSource`, `@jsxRuntime`                           | a block, also with two stars, that starts so |
| `/*! … */`                                                                              | a block that starts with `!`                 |
| `@license`                                                                              | any comment that holds it                    |
| `/* eslint … */`, `/* eslint-disable … */`, `/* global … */`, `/* globals … */`, `/* exported … */` | a block that starts with it                  |
| `eslint-disable-next-line`                                                              | a block or a line comment that starts so     |

Not on it: `@ts-ignore`, since `@ts-expect-error` does the same and reports itself once it is no
longer needed, and `eslint-env`, which ESLint 10 no longer takes. Under `recommended` the comments
for ESLint have no effect, and ESLint reports each one itself.

# comments

The rules about where a comment stands and what it holds.

## commentlines

```js
/**
 * The server cuts a longer file without an error.
 *
 * @type {number}
 */
export const LIMIT = 64 * 1024;
```

This comment has one line of text: the empty line and the tag count as none.

`commentlines` reports a comment with 6 or more lines of text, from its first to its last line.
The number is fixed. It has no fix: what to drop and where a reason belongs is a judgment.

### What is one comment

- a block, whatever stands above or below it
- `//` lines directly below each other; a blank line, code or a block between them parts them
- a `//` comment behind code, without the `//` lines below it: those explain the next code

### What counts as a line of text

| Line                                                            | Counts |
| :-------------------------------------------------------------- | :----- |
| an empty line, in a block and as an empty `//`                  | no     |
| a line of a block that starts with `@`                          | no     |
| the lines of a type in braces that TypeScript reads in a tag    | no     |
| any other line below a tag, such as the code of an `@example`   | yes    |
| the lines below a brace that opens no type, or none that closes | yes    |
| a `//` line that starts with `@`, such as `// @ts-check`        | yes    |
| a licence, and a comment for ESLint                             | yes    |

TypeScript reads the braces of an `@import {` over several lines from version 5.5 on. With an older
one, the lines below that tag count.

A blank line below `// @ts-check` parts it from the comment that follows. For a licence, one line
that names it is enough, with its text in the file `LICENSE`.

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

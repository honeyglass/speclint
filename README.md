# speclint

`@honeyglass/speclint` is one ESLint plugin with one config, `recommended`, that every repository
switches on instead of keeping a rule list of its own.

## Install it

speclint and `@honeyglass/utils` come from GitHub, not from npm. Add both to your `package.json`,
each at the full 40-character id of a commit of its branch `main`:

```json
"@honeyglass/speclint": "github:honeyglass/speclint#<sha>",
"@honeyglass/utils": "github:honeyglass/utils#a6c8b941393ba0831b2909a54dae0a59d40f50bf"
```

The commit of `@honeyglass/utils` is the one `peerDependencies` names in speclint's
[package.json](package.json). You raise a pin by hand: write the new id into your `package.json`,
with the commit of `@honeyglass/utils` where speclint now names another one, and run
`pnpm install`.

## Switch it on

In `eslint.config.ts`:

```ts
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import speclint from '@honeyglass/speclint';

export default defineConfig([
  includeIgnoreFile(`${import.meta.dirname}/.gitignore`),
  speclint.configs.recommended,
]);
```

A JavaScript file knows only the globals every runtime has, so `no-undef` reports `process` or
`document` there. Install the package `globals`, import it, and add the globals of your runtime
as the last block, `globals.node` or `globals.browser`:

```ts
{ languageOptions: { globals: globals.node } },
```

## What your repository needs

| Package             | Why                                                                                   |
| :------------------ | :------------------------------------------------------------------------------------ |
| `eslint`            | 10.4 or newer; it runs the rules                                                      |
| `typescript`        | 5.9.3 or newer, the last 5.x version; below 6.1.0 for typescript-eslint               |
| `jiti`              | ESLint loads an `eslint.config.ts` through it                                         |
| a `tsconfig.json`   | it covers every TypeScript file ESLint reads; a rule that needs types stops on others |
| `@honeyglass/utils` | `$try` and `RefusalError` come from it; speclint does not load without it; not on npm |

> [!WARNING]
> Register none of the plugins `@typescript-eslint`, `unicorn` and `jsdoc` yourself.
> `recommended` brings them, and a second copy stops ESLint with `Cannot redefine plugin`. To
> change one of their rules, set it by its id, such as `'unicorn/prefer-switch': 'off'`.

> [!WARNING]
> An `eslint-disable` comment switches nothing off: `recommended` sets `noInlineConfig`. Change the
> code, or set the rule in `eslint.config.ts`.

## The rules

Each example shows code the rule reports, then the code to write instead, as it stands under every
rule of `recommended`. Every rule is an error. The rules of `@typescript-eslint` run on TypeScript
files only; a JavaScript file gets the rules that need no type information.

### Types

#### `@typescript-eslint/no-explicit-any`

```ts
// reported
const textOf = (input: any) => input;

// instead
const textOf = (input: unknown) => (typeof input === 'string' ? input : '');
```

#### `@typescript-eslint/no-unsafe-argument`

The five `no-unsafe` rules report an `any` that comes from elsewhere, such as the `detail` of an
event without a type.

```ts
// reported
const show = (event: CustomEvent) => {
  open(event.detail);
};

// instead
const show = (event: CustomEvent) => {
  const detail: unknown = event.detail;
  if (typeof detail === 'string') open(detail);
};
```

#### `@typescript-eslint/no-unsafe-assignment`

```ts
// reported
const detailOf = (event: CustomEvent) => {
  const detail = event.detail;
  return String(detail);
};

// instead
const detailOf = (event: CustomEvent) => {
  const detail: unknown = event.detail;
  return typeof detail === 'string' ? detail : '';
};
```

#### `@typescript-eslint/no-unsafe-call`

```ts
// reported
const run = (event: CustomEvent) => {
  event.detail();
};

// instead
const run = (event: CustomEvent<() => void>) => {
  event.detail();
};
```

#### `@typescript-eslint/no-unsafe-member-access`

```ts
// reported
const show = (event: CustomEvent) => {
  open(event.detail.path);
};

// instead
const show = (event: CustomEvent<{ path: string }>) => {
  open(event.detail.path);
};
```

#### `@typescript-eslint/no-unsafe-return`

```ts
// reported
const detailOf = (event: CustomEvent) => event.detail;

// instead
const detailOf = (event: CustomEvent<string>) => event.detail;
```

#### `@typescript-eslint/consistent-type-assertions`

`as const` and `satisfies` stay allowed.

```ts
// reported
const lengthOf = (input: unknown) => (input as string).length;

// instead
const lengthOf = (input: unknown) => (typeof input === 'string' ? input.length : 0);
```

#### `@typescript-eslint/no-non-null-assertion`

```ts
// reported
const firstOf = (names: string[]) => names.at(0)!.trim();

// instead
const firstOf = (names: string[]) => names.at(0)?.trim();
```

#### `@typescript-eslint/ban-ts-comment`

`// @ts-expect-error` passes with a reason of at least 10 characters.

```ts
// reported
// @ts-ignore
open(1);

// instead
open('1');
```

#### `@typescript-eslint/consistent-type-imports`

```ts
// reported
import { User } from './user.ts';

const nameOf = (user: User) => user.name;

// instead
import type { User } from './user.ts';

const nameOf = (user: User) => user.name;
```

#### `@honeyglass/speclint/inlinetype`

A type stands in an `import type` of its own, not marked with `type` between the values of an
import. The words `import type` then say that the program loads nothing through the line.
`@typescript-eslint/consistent-type-imports` lets the mark through.

```ts
// reported
import { type User, load } from './user.ts';

const nameOf = async (user: User) => (await load(user)).name;

// instead
import type { User } from './user.ts';
import { load } from './user.ts';

const nameOf = async (user: User) => (await load(user)).name;
```

#### `@honeyglass/speclint/privatefield`

A private field has a name with `#`. The keyword `private` holds in the type checker only: in the
running program any code can read and write the field. `private` on a constructor, a method or an
accessor passes.

```ts
// reported
class Counter {
  private count = 0;

  next() {
    this.count += 1;
    return this.count;
  }
}

// instead
class Counter {
  #count = 0;

  next() {
    this.#count += 1;
    return this.#count;
  }
}
```

A name with `#` cannot stand in a parameter list. Declare the field, with `readonly` if the
parameter has it. Take `private` and `readonly` off the parameter, assign it in the constructor, and
use the new name wherever the class reads or writes the field:

```ts
// reported
class Greeter {
  constructor(private readonly name: string) {}

  greet() {
    return `Hello ${this.name}!`;
  }
}

// instead
class Greeter {
  readonly #name: string;

  constructor(name: string) {
    this.#name = name;
  }

  greet() {
    return `Hello ${this.#name}!`;
  }
}
```

#### `@honeyglass/speclint/voidreturn`

A function with a body does not name `void` as its return type: TypeScript infers it. A function
type such as `() => void`, an overload and a `declare function` have no body to infer it from, so
they keep it.

```ts
// reported
const greet = (name: string): void => {
  console.log(`Hello ${name}!`);
};

// instead
const greet = (name: string) => {
  console.log(`Hello ${name}!`);
};
```

#### `@typescript-eslint/array-type`

```ts
// reported
const sizeOf = (names: Array<string>) => names.length;

// instead
const sizeOf = (names: string[]) => names.length;
```

#### `@typescript-eslint/naming-convention`

An interface and a type alias carry no `I` prefix, and a type parameter is a whole word. A name
such as `IPAddress` passes.

```ts
// reported
interface IPage<T> {
  items: T[];
}

// instead
interface Page<Item> {
  items: Item[];
}
```

#### `@typescript-eslint/switch-exhaustiveness-check`

```ts
type Status = 'open' | 'paid' | 'canceled';

// reported
const labelOf = (status: Status) => {
  switch (status) {
    case 'open':
      return 'Open';
    case 'paid':
      return 'Paid';
  }
};

// instead
const labelOf = (status: Status) => {
  switch (status) {
    case 'open':
      return 'Open';
    case 'paid':
      return 'Paid';
    case 'canceled':
      return 'Canceled';
  }
};
```

### Flat code

#### `no-else-return`

```ts
// reported
const labelOf = (size: number) => {
  if (size === 0) {
    return 'none';
  } else {
    return 'some';
  }
};

// instead
const labelOf = (size: number) => {
  if (size === 0) return 'none';
  return 'some';
};
```

#### `@honeyglass/speclint/elseblock`

An `if` ends with no `else` block, whether its branches return or not. End the branch above early,
with `return` or in a loop with `continue`. From 3 `else if` on, write a `switch` instead. An
`else if` passes this rule.

```ts
// reported
const save = (user: User) => {
  if (user.isNew) {
    create(user);
  } else {
    update(user);
  }
};

// instead
const save = (user: User) => {
  if (user.isNew) {
    create(user);
    return;
  }
  update(user);
};
```

Where both branches go on to the same code, a `return` would skip it. Move the `if` into a function
that returns:

```ts
// reported
const greet = (user: User | undefined) => {
  let name;
  if (user === undefined) name = 'guest';
  else name = user.name;
  open(`Hello ${name}!`);
};

// instead
const greet = (user: User | undefined) => {
  open(`Hello ${nameOf(user)}!`);
};

const nameOf = (user: User | undefined) => {
  if (user === undefined) return 'guest';
  return user.name;
};
```

A chain with 3 `else if` becomes a `switch`. Where the type lists every value, the last branch gets
a `case` of its own, and the `switch` needs no `default`:

```ts
type Key = 'up' | 'down' | 'left' | 'right' | 'escape';

// reported
const move = (key: Key) => {
  if (key === 'up') scroll(-1);
  else if (key === 'down') scroll(1);
  else if (key === 'left') turn(-1);
  else if (key === 'right') turn(1);
  else close();
};

// instead
const move = (key: Key) => {
  switch (key) {
    case 'up':
      scroll(-1);
      break;
    case 'down':
      scroll(1);
      break;
    case 'left':
      turn(-1);
      break;
    case 'right':
      turn(1);
      break;
    case 'escape':
      close();
      break;
  }
};
```

#### `@honeyglass/speclint/leadingnot`

An `if` starts with no `!`: compare with the value the code expects. A `!` further back passes, as
in `if (isOpen && !isLate)`, and so does one outside an `if`, as in `while (!isDone)`.

```ts
// reported
const nameOf = (user: User | undefined) => {
  if (!user) return 'none';
  return user.name;
};

// instead
const nameOf = (user: User | undefined) => {
  if (user === undefined) return 'none';
  return user.name;
};
```

In a test of several parts, the first one decides:

```ts
// reported
const openAll = (paths: string[], isReady: boolean) => {
  if (!isReady || paths.length === 0) return;
  for (const path of paths) open(path);
};

// instead
const openAll = (paths: string[], isReady: boolean) => {
  if (isReady === false || paths.length === 0) return;
  for (const path of paths) open(path);
};
```

#### `@honeyglass/speclint/namedcondition`

A condition of three or more parts joined by `&&` or `||` gets a name. The rule reads the test of
an `if`, a `while`, a `do…while`, a `for` and a ternary. The parts inside a `!( … )` count too, and
`a ?? b` is one part.

```ts
// reported
const save = (user: User, isOnline: boolean) => {
  if (isOnline && user.isNew && user.name !== '') create(user);
};

// instead
const save = (user: User, isOnline: boolean) => {
  const canCreate = isOnline && user.isNew && user.name !== '';
  if (canCreate) create(user);
};
```

A loop checks its condition again on every turn, so there the name is a function:

```ts
// reported
const finish = async (job: Job) => {
  while (job.isOpen && !job.isFailed && job.tries < 5) await job.next();
};

// instead
const finish = async (job: Job) => {
  while (canContinue(job)) await job.next();
};

const canContinue = (job: Job) => job.isOpen && !job.isFailed && job.tries < 5;
```

#### `unicorn/prefer-early-return`

> [!WARNING]
> `eslint --fix` writes `if (!(user !== undefined))` for this rule, and `if (!user.isActive)` for
> `unicorn/prefer-continue`. Both start with a negation: write the comparison instead.

```ts
// reported
const save = (user: User | undefined) => {
  if (user !== undefined) {
    check(user);
    store(user);
  }
};

// instead
const save = (user: User | undefined) => {
  if (user === undefined) return;
  check(user);
  store(user);
};
```

#### `unicorn/prefer-continue`

```ts
// reported
const saveAll = (users: User[]) => {
  for (const user of users) {
    if (user.isActive) {
      check(user);
      store(user);
    }
  }
};

// instead
const saveAll = (users: User[]) => {
  for (const user of users) {
    if (user.isActive === false) continue;
    check(user);
    store(user);
  }
};
```

#### `no-lonely-if`

```ts
// reported
const move = (key: string) => {
  if (key === 'up') {
    scroll(-1);
  } else {
    if (key === 'down') scroll(1);
  }
};

// instead
const move = (key: string) => {
  if (key === 'up') scroll(-1);
  else if (key === 'down') scroll(1);
};
```

#### `unicorn/explicit-length-check`

```ts
// reported
const labelOf = (names: string[]) => (names.length ? names.join(', ') : 'none');

// instead
const labelOf = (names: string[]) => (names.length > 0 ? names.join(', ') : 'none');
```

#### `unicorn/prefer-switch`

It reports a chain of 4 or more branches that compare one value with `===`.

```ts
// reported
const move = (key: string) => {
  if (key === 'up') scroll(-1);
  else if (key === 'down') scroll(1);
  else if (key === 'left') turn(-1);
  else if (key === 'right') turn(1);
};

// instead
const move = (key: string) => {
  switch (key) {
    case 'up':
      scroll(-1);
      break;
    case 'down':
      scroll(1);
      break;
    case 'left':
      turn(-1);
      break;
    case 'right':
      turn(1);
      break;
  }
};
```

#### `@typescript-eslint/prefer-for-of`

```ts
// reported
const openAll = (paths: string[]) => {
  for (let i = 0; i < paths.length; i++) {
    open(paths[i]);
  }
};

// instead
const openAll = (paths: string[]) => {
  for (const path of paths) open(path);
};
```

#### `@typescript-eslint/prefer-optional-chain`

```ts
// reported
const nameOf = (user: User | undefined) => user && user.name;

// instead
const nameOf = (user: User | undefined) => user?.name;
```

#### `@typescript-eslint/prefer-nullish-coalescing`

`||` stays allowed on a string, a number, a boolean and a bigint, where `''`, `0` and `false` may
fall back too.

```ts
// reported
const startOf = (start: Date | undefined) => start || new Date();

// instead
const startOf = (start: Date | undefined) => start ?? new Date();
```

#### `@typescript-eslint/no-unnecessary-type-conversion`

```ts
// reported
const labelOf = (name: string) => String(name);

// instead
const labelOf = (name: string) => name;
```

#### `eqeqeq`

`value == null` stays allowed: it matches `null` and `undefined`.

```ts
// reported
const isFirst = (index: number) => index == 0;

// instead
const isFirst = (index: number) => index === 0;
```

#### `prefer-const`

```ts
// reported
let limit = 10;
open(String(limit));

// instead
const limit = 10;
open(String(limit));
```

#### `no-var`

```ts
// reported
var limit = 10;

// instead
const limit = 10;
```

#### `object-shorthand`

```ts
// reported
const userOf = (name: string) => ({ name: name });

// instead
const userOf = (name: string) => ({ name });
```

#### `prefer-template`

```ts
// reported
const greet = (name: string) => 'Hello ' + name + '!';

// instead
const greet = (name: string) => `Hello ${name}!`;
```

#### `no-nested-ternary`

```ts
// reported
const labelOf = (size: number) => (size === 0 ? 'none' : size > 3 ? 'many' : 'few');

// instead
const labelOf = (size: number) => {
  if (size === 0) return 'none';
  return size > 3 ? 'many' : 'few';
};
```

#### `unicorn/consistent-function-scoping`

A function that uses nothing of the function around it stands at the top level.

```ts
// reported
const labelsOf = (users: User[]) => {
  const labelOf = (user: User) => user.name.trim();
  return users.map(labelOf);
};

// instead
const labelsOf = (users: User[]) => users.map(labelOf);

const labelOf = (user: User) => user.name.trim();
```

### Errors and data

#### `preserve-caught-error`

```ts
// reported
const settingsOf = async (path: string) => {
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    throw new Error(`${path} is not readable.`);
  }
};

// instead
const settingsOf = async (path: string) => {
  const { data, error } = await $try(readFile(path, 'utf8'));
  if (error === null) return data;
  throw new RefusalError({
    kind: 'ask',
    step: 'read settings',
    reason: `${path} is not readable`,
    next: 'ask the person for the path of the settings',
    cause: error,
  });
};
```

#### `@honeyglass/speclint/errortext`

An error, or its `.message`, stands in no template and no `+`: the text drops the stack and the
errors behind it. Say in your own words what failed, and pass the error on whole as the `cause`.

```ts
// reported
const settingsOf = async (path: string) => {
  const { data, error } = await $try(readFile(path, 'utf8'));
  if (error === null) return data;
  throw new RefusalError({
    kind: 'ask',
    step: 'read settings',
    reason: `${path} is not readable: ${error.message}`,
    next: 'ask the person for the path of the settings',
    cause: error,
  });
};

// instead
const settingsOf = async (path: string) => {
  const { data, error } = await $try(readFile(path, 'utf8'));
  if (error === null) return data;
  throw new RefusalError({
    kind: 'ask',
    step: 'read settings',
    reason: `${path} is not readable`,
    next: 'ask the person for the path of the settings',
    cause: error,
  });
};
```

#### `@honeyglass/speclint/jsonparse`

`parseJson` checks the value against a schema. It answers a promise of that value, or of a refusal
where the text is no JSON or does not match.

```ts
// reported
const userOf = (text: string): User => JSON.parse(text);

// instead
import { parseJson } from '@honeyglass/utils/ts';
import { User } from './user.schema.ts';

const userOf = (text: string) => parseJson(text, User);
```

A repository with a helper of its own names it in `eslint.config.ts`. That function may then call
`JSON.parse`, in that file only, and the message names it instead of `parseJson`. `file` is the end
of the file's path:

```ts
{
  rules: {
    '@honeyglass/speclint/jsonparse': ['error', { file: 'core/json.ts', helper: 'readJson' }],
  },
},
```

#### `@honeyglass/speclint/schemafile`

Every call on Zod stands in a `<name>.schema.ts` beside the module that reads the data. The endings
`.schema.tsx`, `.schema.mts` and `.schema.cts` count too, and no JavaScript ending does. This covers a
call that builds no schema, such as `z.prettifyError(error)`: export a function that makes it. The
rule is off in test files, `tests/` and `mocks/`.

```ts
// reported, in user.ts
import { z } from 'zod';

const User = z.object({ name: z.string() });

// instead, in user.schema.ts
import { z } from 'zod';

export const User = z.object({ name: z.string() });
```

#### `@typescript-eslint/only-throw-error`

```ts
// reported
const portOf = (port: number) => {
  if (port > 65535) throw `${port} is no port`;
  return port;
};

// instead
const portOf = (port: number) => {
  if (port <= 65535) return port;
  throw new RefusalError({
    kind: 'fix',
    step: 'read port',
    reason: `${port} is no port`,
    next: 'pass a port from 0 to 65535',
  });
};
```

#### `no-eval`

```ts
// reported
const priceOf = (name: string): unknown => eval(`prices.${name}`);

// instead
const priceOf = (name: string) => prices[name];
```

#### `no-new-func`

```ts
// reported
const double = new Function('size', 'return size * 2');

// instead
const double = (size: number) => size * 2;
```

#### `no-script-url`

```ts
// reported
link.href = 'javascript:close()';

// instead
link.addEventListener('click', close);
```

#### `@typescript-eslint/no-implied-eval`

```ts
// reported
const code = 'close()';
setTimeout(code, 100);

// instead
setTimeout(close, 100);
```

### Comments

#### `jsdoc/no-restricted-syntax`

A comment in a TypeScript file takes no tag, `@deprecated` included: the signature says the
parameters and the result.

```ts
// reported
/** @param names - at least one name */
const firstOf = (names: string[]) => names[0];

// instead
/** `names` holds at least one name. */
const firstOf = (names: string[]) => names[0];
```

In a JavaScript file, the tags `@param`, `@returns`, `@type` and `@typedef` stay, since the type
checker reads them. They carry a type and no text after it.

```js
// reported
/**
 * @param {string} path - the path of the file
 * @throws {Error} when the path is empty
 */
export const nameOf = path => path.slice(path.lastIndexOf('/') + 1);

// instead
/** @param {string} path */
export const nameOf = path => path.slice(path.lastIndexOf('/') + 1);
```

> [!WARNING]
> A pragma written as a JSDoc block, such as `/** @jsx h */`, is reported too. Write it with one
> star: `/* @jsx h */`.

#### `jsdoc/reject-any-type`

It reports `{*}` too.

```js
// reported
/** @type {any[]} */
export const waiting = [];

// instead
/** @type {string[]} */
export const waiting = [];
```

#### `jsdoc/reject-function-type`

```js
// reported
/** @type {Function[]} */
export const listeners = [];

// instead
/** @type {(() => void)[]} */
export const listeners = [];
```

#### `jsdoc/check-types`

It reports `{Object}`, and a primitive type in upper case such as `{String}`.

> [!WARNING]
> `eslint --fix` turns `{Object}` into `{object}`, which says as little. Write the shape, or
> `{unknown}` where it is uncertain.

```js
// reported
/** @param {Object} user */
export const nameOf = user => user.name;

// instead
/** @param {{ name: string }} user */
export const nameOf = user => user.name;
```

#### `@honeyglass/speclint/commentlines`

A comment has up to 5 lines of text. A longer one says several things: each reason moves to the
code it concerns, and what the code already shows goes. Empty lines and the tags of a block
[count as none](comments/README.md#what-counts-as-a-line-of-text).

```ts
// reported
/*
 * The limit and the timeout of a read.
 * The limit is 64 KiB, since the server cuts
 * a longer file without an error.
 * The timeout is 2 seconds, since the
 * folder may be on a network drive.
 * Both are read by the loader.
 */
const LIMIT = 64 * 1024;
const TIMEOUT_MS = 2000;

// instead
// The server cuts a longer file without an error.
const LIMIT = 64 * 1024;
// The folder may be on a network drive.
const TIMEOUT_MS = 2000;
```

#### `@honeyglass/speclint/topcomment`

No comment stands above the imports, or apart from the code at the top of a file: its reason moves
to the declaration that carries it. A shebang, a licence and a few comments a tool reads there, such
as `// @ts-check` and `/* @jsx h */`, [always pass](comments/README.md#what-always-passes). A comment
for ESLint and `// @ts-nocheck` do not.

```ts
// reported
/* The API takes one request at a time. */
import { queueOf } from './queue.ts';

const requests = queueOf({ atOnce: 1 });

// instead
import { queueOf } from './queue.ts';

// The API takes one request at a time.
const requests = queueOf({ atOnce: 1 });
```

A repository whose tools read another comment there names it in `eslint.config.ts`, as a regular
expression. The pattern is matched against the text of the comment without its markers, so
`// @vitest-environment jsdom` is `@vitest-environment jsdom`. It may match anywhere in that text:
start it with `^`.

```ts
{
  rules: {
    '@honeyglass/speclint/topcomment': ['error', { allow: ['^@vitest-environment '] }],
  },
},
```

### `$try` and `RefusalError`

#### `@honeyglass/speclint/nativetry`

An error the code expects is caught with `$try`, which answers it as a value, and not with a native
`try` block. A `try` with `finally` and no `catch` passes.

```ts
// reported
const settingsOf = async (path: string) => {
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    if (isMissing(error)) return '';
    throw error;
  }
};

const hostOf = (href: string) => {
  try {
    return new URL(href).host;
  } catch (error) {
    throw new RefusalError({ ...noUrl, cause: error });
  }
};

// instead
const settingsOf = (path: string) =>
  $try(readFile(path, 'utf8'), { or: '', expected: isMissing });

const hostOf = (href: string) => {
  const { data, error } = trySync$(() => new URL(href).host);
  if (error === null) return data;
  throw new RefusalError({ ...noUrl, cause: error });
};
```

`trySync$` is for a function that must stay synchronous, since its caller uses the answer at once.
A `return`, `break`, `continue` or `yield` in the block cannot leave the function handed to `$try`:
[try/README.md](try/README.md#nativetry) shows what to write for each.

#### `@honeyglass/speclint/tryawait`

`$try` answers a promise, so its call is awaited before `data` and `error` are taken from it.
Without `await`, both are `undefined`. In TypeScript the compiler reports the missing property; in
JavaScript only this rule does.

```ts
// reported
const settingsOf = async (path: string) => {
  const { data, error } = $try(readFile(path, 'utf8'));
  if (error !== null) throw error;
  return data;
};

// instead
const settingsOf = async (path: string) => {
  const { data, error } = await $try(readFile(path, 'utf8'));
  if (error !== null) throw error;
  return data;
};
```

A function that must stay synchronous calls `trySync$` instead, which answers `{ data, error }` at
once. A `$try` call that is returned passes: the caller awaits it.

#### `@honeyglass/speclint/trycause`

The error of `$try` or `trySync$` is thrown again, or stands whole as the `cause` of another error.
Its message alone is not enough: the stack and the errors behind it would be lost. A call started
with `void` is reported too.

```ts
// reported
const settingsOf = async (path: string) => {
  const { data } = await $try(readFile(path, 'utf8'));
  return data;
};

// instead
const settingsOf = async (path: string) => {
  const { data, error } = await $try(readFile(path, 'utf8'));
  if (error === null) return data;
  throw new RefusalError({
    kind: 'ask',
    step: 'read settings',
    reason: `${path} is not readable`,
    next: 'ask the person for the path of the settings',
    cause: error,
  });
};
```

Where the code expects a failure, name it and the value that stands for it. Every other error is
thrown:

```ts
// reported
const settingsOf = async (path: string) => (await $try(readFile(path, 'utf8'))).data ?? '';

// instead
const settingsOf = (path: string) =>
  $try(readFile(path, 'utf8'), { or: '', expected: isMissing });
```

#### `@honeyglass/speclint/promisechain`

A promise is awaited. Its result does not go into a `.then` callback, and its error not into a
`.catch` callback: `$try` answers the error as a value.

```ts
// reported
const settingsOf = (path: string) =>
  readFile(path, 'utf8').then(text => parseJson(text, Settings));

const notesOf = (path: string) => readFile(path, 'utf8').catch(() => '');

// instead
const settingsOf = async (path: string) => {
  const text = await readFile(path, 'utf8');
  return parseJson(text, Settings);
};

const notesOf = (path: string) =>
  $try(readFile(path, 'utf8'), { or: '', expected: isMissing });
```

The type decides. A call is reported when the value before it is the built-in `Promise` or
`PromiseLike`, or inherits from one. An object of your own with a `then` or a `catch` passes, whatever
the method takes, such as a Zod schema or the registration of a hook.
[try/README.md](try/README.md#promisechain) shows each case and lists what else passes.

`@typescript-eslint/no-floating-promises` offers `.catch` as a way to end a promise nobody waits
for. This rule refuses it: handle the error with `$try` in an async function, and start that function
with `void`.

#### `@honeyglass/speclint/refusalthrow`

A `throw` takes a `RefusalError`, whose `kind` says who acts next, or an error the code caught.

```ts
// reported
const portOf = (port: number) => {
  if (port > 65535) throw new Error(`${port} is no port`);
  return port;
};

// instead
const portOf = (port: number) => {
  if (port <= 65535) return port;
  throw new RefusalError({
    kind: 'fix',
    step: 'read port',
    reason: `${port} is no port`,
    next: 'pass a port from 0 to 65535',
  });
};
```

The type at the `throw` decides: a value typed `RefusalError`, or a class that extends it, passes, such
as `throw portRefused(port)`. The error of a `catch` or of `$try` is thrown again as it is, with
no cast: `throw error as Error` is reported.

```ts
const settingsOf = async (path: string) => {
  const { data, error } = await $try(readFile(path, 'utf8'));
  if (error !== null) throw error;
  return data;
};
```

A variable that keeps a caught error for later passes with no annotation, or with `unknown`, as in
`let last: unknown`. A parameter with `unknown` is reported.

The rule looks into no conditional, `??`, `||` or `&&`. One directly behind `throw` is reported, so write an
`if`, and let each `throw` throw one value:

```ts
// reported
throw findRefusal() ?? error;

// instead
const refusal = findRefusal();
if (refusal !== null) throw refusal;
throw error;
```

A `const` that holds one is reported too, also after a check, until it has an annotation:

```ts
// reported
const found = isLate ? cached : null;
if (found !== null) throw found;

// instead
const found: RefusalError | null = isLate ? cached : null;
if (found !== null) throw found;
```

A repository with error classes of its own names them in `eslint.config.ts`. They stand in place of
`RefusalError`, so name it too where both are thrown:

```ts
{
  rules: {
    '@honeyglass/speclint/refusalthrow': ['error', { classes: ['RefusalError', 'HttpError'] }],
  },
},
```

The rule compares the names of the classes, not the module they come from. It reads `throw` alone:
`Promise.reject(new Error('late'))` and `reject(new Error('late'))` pass.

#### `@honeyglass/speclint/tryimport`

`$try`, `trySync$` and `anyError` come from `@honeyglass/utils/ts` alone. A copy in the project
misses the fixes of the package, and another function under one of these names misleads the reader.

```ts
// reported
import { $try } from './try-catch.ts';

const trySync$ = <Value>(work: () => Value) => ({ data: work(), error: null });

// instead
import { $try, trySync$ } from '@honeyglass/utils/ts';
```

Where the runtime takes no package name, one file re-exports the helpers, and the others import them
from it. Name that file in `eslint.config.ts`; every other re-export is reported:

```ts
{
  rules: {
    '@honeyglass/speclint/tryimport': ['error', { reexport: 'core/try.ts' }],
  },
},
```

`reexport` is the end of the file's path, with at least one folder. An import counts as one from that
file when its source is a relative path that leads there, `../core/try.ts`, or a `#…` import that
`package.json` leads there. For that, its entry is one string, the path of the file itself:

```json
{ "imports": { "#try": "./core/try.ts" } }
```

A key may hold one `*`: `"#*": "./*/index.ts"` leads `#core` to `core/index.ts`. Every other source is
reported: an alias such as `@/core/try` or `$lib/core/try`, a `#…` import whose entry holds
conditions or a list, and one with no entry. [try/](try/README.md#the-option-reexport) lists them.

A copy under another name stays invisible to this rule, such as `const attempt = async work => …`.

### The other rules

These come from two presets, `recommended` of `@eslint/js` and `strictTypeChecked` of
typescript-eslint. Their official pages show the examples. In a TypeScript file the core rules that
`strictTypeChecked` switches off are off here too: a rule of typescript-eslint replaces them, or
the compiler reports the same.

`recommended` differs from the two presets in four rules:

| Rule | In `recommended` | Why |
| :-- | :-- | :-- |
| `@typescript-eslint/no-unnecessary-boolean-literal-compare` | left out | it reports `ok === false`, which stands here in place of `!ok` |
| `@typescript-eslint/no-unnecessary-condition` | left out | it reports guards that are needed while a `tsconfig.json` does not set `noUncheckedIndexedAccess` |
| `@typescript-eslint/restrict-template-expressions` | allows a number | `String(size)` in a template is a needless conversion |
| `@typescript-eslint/no-floating-promises` | lets `describe`, `it` and `test` of `node:test` pass | the test runner waits for them itself |

<details>
<summary>The rules of ESLint's core</summary>

- [`constructor-super`](https://eslint.org/docs/latest/rules/constructor-super)
- [`for-direction`](https://eslint.org/docs/latest/rules/for-direction)
- [`getter-return`](https://eslint.org/docs/latest/rules/getter-return)
- [`no-async-promise-executor`](https://eslint.org/docs/latest/rules/no-async-promise-executor)
- [`no-case-declarations`](https://eslint.org/docs/latest/rules/no-case-declarations)
- [`no-class-assign`](https://eslint.org/docs/latest/rules/no-class-assign)
- [`no-compare-neg-zero`](https://eslint.org/docs/latest/rules/no-compare-neg-zero)
- [`no-cond-assign`](https://eslint.org/docs/latest/rules/no-cond-assign)
- [`no-const-assign`](https://eslint.org/docs/latest/rules/no-const-assign)
- [`no-constant-binary-expression`](https://eslint.org/docs/latest/rules/no-constant-binary-expression)
- [`no-constant-condition`](https://eslint.org/docs/latest/rules/no-constant-condition)
- [`no-control-regex`](https://eslint.org/docs/latest/rules/no-control-regex)
- [`no-debugger`](https://eslint.org/docs/latest/rules/no-debugger)
- [`no-delete-var`](https://eslint.org/docs/latest/rules/no-delete-var)
- [`no-dupe-args`](https://eslint.org/docs/latest/rules/no-dupe-args)
- [`no-dupe-class-members`](https://eslint.org/docs/latest/rules/no-dupe-class-members)
- [`no-dupe-else-if`](https://eslint.org/docs/latest/rules/no-dupe-else-if)
- [`no-dupe-keys`](https://eslint.org/docs/latest/rules/no-dupe-keys)
- [`no-duplicate-case`](https://eslint.org/docs/latest/rules/no-duplicate-case)
- [`no-empty`](https://eslint.org/docs/latest/rules/no-empty)
- [`no-empty-character-class`](https://eslint.org/docs/latest/rules/no-empty-character-class)
- [`no-empty-pattern`](https://eslint.org/docs/latest/rules/no-empty-pattern)
- [`no-empty-static-block`](https://eslint.org/docs/latest/rules/no-empty-static-block)
- [`no-ex-assign`](https://eslint.org/docs/latest/rules/no-ex-assign)
- [`no-extra-boolean-cast`](https://eslint.org/docs/latest/rules/no-extra-boolean-cast)
- [`no-fallthrough`](https://eslint.org/docs/latest/rules/no-fallthrough)
- [`no-func-assign`](https://eslint.org/docs/latest/rules/no-func-assign)
- [`no-global-assign`](https://eslint.org/docs/latest/rules/no-global-assign)
- [`no-import-assign`](https://eslint.org/docs/latest/rules/no-import-assign)
- [`no-invalid-regexp`](https://eslint.org/docs/latest/rules/no-invalid-regexp)
- [`no-irregular-whitespace`](https://eslint.org/docs/latest/rules/no-irregular-whitespace)
- [`no-loss-of-precision`](https://eslint.org/docs/latest/rules/no-loss-of-precision)
- [`no-misleading-character-class`](https://eslint.org/docs/latest/rules/no-misleading-character-class)
- [`no-new-native-nonconstructor`](https://eslint.org/docs/latest/rules/no-new-native-nonconstructor)
- [`no-nonoctal-decimal-escape`](https://eslint.org/docs/latest/rules/no-nonoctal-decimal-escape)
- [`no-obj-calls`](https://eslint.org/docs/latest/rules/no-obj-calls)
- [`no-octal`](https://eslint.org/docs/latest/rules/no-octal)
- [`no-prototype-builtins`](https://eslint.org/docs/latest/rules/no-prototype-builtins)
- [`no-redeclare`](https://eslint.org/docs/latest/rules/no-redeclare)
- [`no-regex-spaces`](https://eslint.org/docs/latest/rules/no-regex-spaces)
- [`no-self-assign`](https://eslint.org/docs/latest/rules/no-self-assign)
- [`no-setter-return`](https://eslint.org/docs/latest/rules/no-setter-return)
- [`no-shadow-restricted-names`](https://eslint.org/docs/latest/rules/no-shadow-restricted-names)
- [`no-sparse-arrays`](https://eslint.org/docs/latest/rules/no-sparse-arrays)
- [`no-this-before-super`](https://eslint.org/docs/latest/rules/no-this-before-super)
- [`no-unassigned-vars`](https://eslint.org/docs/latest/rules/no-unassigned-vars)
- [`no-undef`](https://eslint.org/docs/latest/rules/no-undef)
- [`no-unexpected-multiline`](https://eslint.org/docs/latest/rules/no-unexpected-multiline)
- [`no-unreachable`](https://eslint.org/docs/latest/rules/no-unreachable)
- [`no-unsafe-finally`](https://eslint.org/docs/latest/rules/no-unsafe-finally)
- [`no-unsafe-negation`](https://eslint.org/docs/latest/rules/no-unsafe-negation)
- [`no-unsafe-optional-chaining`](https://eslint.org/docs/latest/rules/no-unsafe-optional-chaining)
- [`no-unused-labels`](https://eslint.org/docs/latest/rules/no-unused-labels)
- [`no-unused-private-class-members`](https://eslint.org/docs/latest/rules/no-unused-private-class-members)
- [`no-unused-vars`](https://eslint.org/docs/latest/rules/no-unused-vars)
- [`no-useless-assignment`](https://eslint.org/docs/latest/rules/no-useless-assignment)
- [`no-useless-backreference`](https://eslint.org/docs/latest/rules/no-useless-backreference)
- [`no-useless-catch`](https://eslint.org/docs/latest/rules/no-useless-catch)
- [`no-useless-escape`](https://eslint.org/docs/latest/rules/no-useless-escape)
- [`no-with`](https://eslint.org/docs/latest/rules/no-with)
- [`prefer-rest-params`](https://eslint.org/docs/latest/rules/prefer-rest-params)
- [`prefer-spread`](https://eslint.org/docs/latest/rules/prefer-spread)
- [`require-yield`](https://eslint.org/docs/latest/rules/require-yield)
- [`use-isnan`](https://eslint.org/docs/latest/rules/use-isnan)
- [`valid-typeof`](https://eslint.org/docs/latest/rules/valid-typeof)

</details>

<details>
<summary>The rules of typescript-eslint</summary>

- [`@typescript-eslint/await-thenable`](https://typescript-eslint.io/rules/await-thenable/)
- [`@typescript-eslint/no-array-constructor`](https://typescript-eslint.io/rules/no-array-constructor/)
- [`@typescript-eslint/no-array-delete`](https://typescript-eslint.io/rules/no-array-delete/)
- [`@typescript-eslint/no-base-to-string`](https://typescript-eslint.io/rules/no-base-to-string/)
- [`@typescript-eslint/no-confusing-void-expression`](https://typescript-eslint.io/rules/no-confusing-void-expression/)
- [`@typescript-eslint/no-deprecated`](https://typescript-eslint.io/rules/no-deprecated/)
- [`@typescript-eslint/no-duplicate-enum-values`](https://typescript-eslint.io/rules/no-duplicate-enum-values/)
- [`@typescript-eslint/no-duplicate-type-constituents`](https://typescript-eslint.io/rules/no-duplicate-type-constituents/)
- [`@typescript-eslint/no-dynamic-delete`](https://typescript-eslint.io/rules/no-dynamic-delete/)
- [`@typescript-eslint/no-empty-object-type`](https://typescript-eslint.io/rules/no-empty-object-type/)
- [`@typescript-eslint/no-extra-non-null-assertion`](https://typescript-eslint.io/rules/no-extra-non-null-assertion/)
- [`@typescript-eslint/no-extraneous-class`](https://typescript-eslint.io/rules/no-extraneous-class/)
- [`@typescript-eslint/no-floating-promises`](https://typescript-eslint.io/rules/no-floating-promises/)
- [`@typescript-eslint/no-for-in-array`](https://typescript-eslint.io/rules/no-for-in-array/)
- [`@typescript-eslint/no-generated-empty-object-type`](https://typescript-eslint.io/rules/no-generated-empty-object-type/)
- [`@typescript-eslint/no-invalid-void-type`](https://typescript-eslint.io/rules/no-invalid-void-type/)
- [`@typescript-eslint/no-meaningless-void-operator`](https://typescript-eslint.io/rules/no-meaningless-void-operator/)
- [`@typescript-eslint/no-misused-new`](https://typescript-eslint.io/rules/no-misused-new/)
- [`@typescript-eslint/no-misused-promises`](https://typescript-eslint.io/rules/no-misused-promises/)
- [`@typescript-eslint/no-misused-spread`](https://typescript-eslint.io/rules/no-misused-spread/)
- [`@typescript-eslint/no-mixed-enums`](https://typescript-eslint.io/rules/no-mixed-enums/)
- [`@typescript-eslint/no-namespace`](https://typescript-eslint.io/rules/no-namespace/)
- [`@typescript-eslint/no-non-null-asserted-nullish-coalescing`](https://typescript-eslint.io/rules/no-non-null-asserted-nullish-coalescing/)
- [`@typescript-eslint/no-non-null-asserted-optional-chain`](https://typescript-eslint.io/rules/no-non-null-asserted-optional-chain/)
- [`@typescript-eslint/no-redundant-type-constituents`](https://typescript-eslint.io/rules/no-redundant-type-constituents/)
- [`@typescript-eslint/no-require-imports`](https://typescript-eslint.io/rules/no-require-imports/)
- [`@typescript-eslint/no-this-alias`](https://typescript-eslint.io/rules/no-this-alias/)
- [`@typescript-eslint/no-unnecessary-template-expression`](https://typescript-eslint.io/rules/no-unnecessary-template-expression/)
- [`@typescript-eslint/no-unnecessary-type-arguments`](https://typescript-eslint.io/rules/no-unnecessary-type-arguments/)
- [`@typescript-eslint/no-unnecessary-type-assertion`](https://typescript-eslint.io/rules/no-unnecessary-type-assertion/)
- [`@typescript-eslint/no-unnecessary-type-constraint`](https://typescript-eslint.io/rules/no-unnecessary-type-constraint/)
- [`@typescript-eslint/no-unnecessary-type-parameters`](https://typescript-eslint.io/rules/no-unnecessary-type-parameters/)
- [`@typescript-eslint/no-unsafe-class-instance-assignment`](https://typescript-eslint.io/rules/no-unsafe-class-instance-assignment/)
- [`@typescript-eslint/no-unsafe-declaration-merging`](https://typescript-eslint.io/rules/no-unsafe-declaration-merging/)
- [`@typescript-eslint/no-unsafe-enum-assignment`](https://typescript-eslint.io/rules/no-unsafe-enum-assignment/)
- [`@typescript-eslint/no-unsafe-enum-comparison`](https://typescript-eslint.io/rules/no-unsafe-enum-comparison/)
- [`@typescript-eslint/no-unsafe-function-type`](https://typescript-eslint.io/rules/no-unsafe-function-type/)
- [`@typescript-eslint/no-unsafe-unary-minus`](https://typescript-eslint.io/rules/no-unsafe-unary-minus/)
- [`@typescript-eslint/no-unused-destructure-type-properties`](https://typescript-eslint.io/rules/no-unused-destructure-type-properties/)
- [`@typescript-eslint/no-unused-expressions`](https://typescript-eslint.io/rules/no-unused-expressions/)
- [`@typescript-eslint/no-unused-vars`](https://typescript-eslint.io/rules/no-unused-vars/)
- [`@typescript-eslint/no-useless-constructor`](https://typescript-eslint.io/rules/no-useless-constructor/)
- [`@typescript-eslint/no-useless-default-assignment`](https://typescript-eslint.io/rules/no-useless-default-assignment/)
- [`@typescript-eslint/no-wrapper-object-types`](https://typescript-eslint.io/rules/no-wrapper-object-types/)
- [`@typescript-eslint/prefer-as-const`](https://typescript-eslint.io/rules/prefer-as-const/)
- [`@typescript-eslint/prefer-literal-enum-member`](https://typescript-eslint.io/rules/prefer-literal-enum-member/)
- [`@typescript-eslint/prefer-namespace-keyword`](https://typescript-eslint.io/rules/prefer-namespace-keyword/)
- [`@typescript-eslint/prefer-promise-reject-errors`](https://typescript-eslint.io/rules/prefer-promise-reject-errors/)
- [`@typescript-eslint/prefer-reduce-type-parameter`](https://typescript-eslint.io/rules/prefer-reduce-type-parameter/)
- [`@typescript-eslint/prefer-return-this-type`](https://typescript-eslint.io/rules/prefer-return-this-type/)
- [`@typescript-eslint/related-getter-setter-pairs`](https://typescript-eslint.io/rules/related-getter-setter-pairs/)
- [`@typescript-eslint/require-await`](https://typescript-eslint.io/rules/require-await/)
- [`@typescript-eslint/restrict-plus-operands`](https://typescript-eslint.io/rules/restrict-plus-operands/)
- [`@typescript-eslint/restrict-template-expressions`](https://typescript-eslint.io/rules/restrict-template-expressions/)
- [`@typescript-eslint/return-await`](https://typescript-eslint.io/rules/return-await/)
- [`@typescript-eslint/triple-slash-reference`](https://typescript-eslint.io/rules/triple-slash-reference/)
- [`@typescript-eslint/unbound-method`](https://typescript-eslint.io/rules/unbound-method/)
- [`@typescript-eslint/unified-signatures`](https://typescript-eslint.io/rules/unified-signatures/)
- [`@typescript-eslint/use-unknown-in-catch-callback-variable`](https://typescript-eslint.io/rules/use-unknown-in-catch-callback-variable/)

</details>

## More

- [resolver/README.md](resolver/README.md): what a name in linted code stands for, for a rule of your own
- [tester/README.md](tester/README.md): run the cases of such a rule, and measure its time
- [CONTRIBUTING.md](CONTRIBUTING.md): how to work on speclint
- [SECURITY.md](SECURITY.md): how this repository guards its supply chain
- [TODO.md](TODO.md): what comes later

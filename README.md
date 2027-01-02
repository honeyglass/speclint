<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/header-dark.svg">
  <img src="brand/header.svg" alt="speclint" width="520">
</picture>

**Speclint explores what lint rules can be when AI agents write the code. ESLint rules catch the simple things today. Speclint asks what rules can do in combination with an LLM.**

[Quickstart](#-quickstart) · [The rules](#-the-rules) · [Roadmap](#-roadmap) · [Report an issue](https://github.com/honeyglass/speclint/issues)

![Status](https://img.shields.io/badge/status-in%20development-d97706.svg)
![License](https://img.shields.io/github/license/honeyglass/speclint?color=1d4ed8)
![Node](https://img.shields.io/badge/node-24.15+-1d4ed8.svg)
[![CI](https://github.com/honeyglass/speclint/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/honeyglass/speclint/actions/workflows/ci.yml)

</div>

> [!WARNING]
> Speclint is in development, so it can still change. It is not on npm yet: install it from GitHub,
> pinned to one commit by its sha.

---

## <picture><source media="(prefers-color-scheme: dark)" srcset="brand/icons/file-text-dark.svg"><img src="brand/icons/file-text.svg" width="24" height="24" alt=""></picture> What is speclint?

ESLint is a program that reads your code and reports each place that breaks a rule, a lint error.
Speclint is one plugin for it with one config, `recommended`, which your repository switches on instead
of keeping a list of rules of its own.

TypeScript accepts code that is hard to read or hides an error. Here is a function it accepts:

```ts
const nameOf = async (id: string) => {
  try {
    const user = await fetchUser(id);
    return user.name;
  } catch {
    throw new Error('no user'); // the real error is gone
  }
};
```

`recommended` reports two lint errors in it:

- `@honeyglass/speclint/nativetry`: a native `try` handles the error in its `catch`.
- `@honeyglass/speclint/refusalthrow`: the code throws a plain `Error`, which does not say who acts next.

This is the same function without them. `$try` answers the error as a value. `noUser` is an object that
says what failed and who acts next. The new error keeps the real one as its `cause`:

```ts
const nameOf = async (id: string) => {
  const { data, error } = await $try(fetchUser(id));
  if (error === null) return data.name;
  throw new RefusalError({ ...noUser, cause: error });
};
```

Where this leads is open. The direction is clear: a linter and a compiler in combination with LLMs. Speclint starts with ESLint and TypeScript. It may become something more general later, to support many programming languages.

Speclint also has rules of its own of the kind everyone knows. Agents wrote them too: by hand, nobody would have had the time or the budget.

Structure makes a code base predictable, for a person and for an agent. `$try` is the example: it looks simple, and it solves a big problem.

## <picture><source media="(prefers-color-scheme: dark)" srcset="brand/icons/terminal-dark.svg"><img src="brand/icons/terminal.svg" width="24" height="24" alt=""></picture> Quickstart

### Install it

Speclint needs a second package beside it, `@honeyglass/utils`. Both come from GitHub, not from npm.
Add both to your `package.json`, each at the full 40-character id (the sha) of a commit of its branch
`main`:

```json
"@honeyglass/speclint": "github:honeyglass/speclint#<sha>",
"@honeyglass/utils": "github:honeyglass/utils#a6c8b941393ba0831b2909a54dae0a59d40f50bf"
```

The commit of `@honeyglass/utils` is the one speclint's [package.json](package.json) names under
`peerDependencies`, the packages you install beside speclint yourself. You update both by hand. Write
the new id of speclint into your `package.json`. If speclint now names another commit of
`@honeyglass/utils`, write that id too. Then run `pnpm install`.

Your repository also needs Node, `eslint`, `typescript`, `jiti` and a `tsconfig.json`.
[Compatibility](#-compatibility) says which versions, and what each is for.

### Switch it on

In `eslint.config.ts`:

```ts
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import speclint from '@honeyglass/speclint';

export default defineConfig([
  includeIgnoreFile(`${import.meta.dirname}/.gitignore`),
  speclint.configs.recommended,
]);
```

> [!WARNING]
> Register none of the plugins `@typescript-eslint`, `unicorn` and `jsdoc` yourself.
> `recommended` brings them, and a second copy stops ESLint with `Cannot redefine plugin`. To
> change one of their rules, set it by its id, such as `'unicorn/prefer-switch': 'off'`.

### Use it in an editor

The ESLint extension of your editor reads the `eslint.config.ts` that
[Switch it on](#switch-it-on) shows, and a lint error shows up in the file while you write. ESLint
lists the extensions on its [page of integrations](https://eslint.org/docs/latest/use/integrations#editors).

### Use it with a coding agent

An agent corrects a lint error only when it sees one. A hook is a command your tool runs by itself: here
it runs ESLint after each edit and shows the agent the result. A tool without hooks gets a line in the
file with the agent's instructions instead. Open your tool and copy its code:

<details>
<summary>Claude Code</summary>

Put this into `.claude/settings.json` in the root folder of your project:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "f=$(realpath \"$(jq -r '.tool_input.file_path')\") && cd \"${CLAUDE_PROJECT_DIR}\" && node_modules/.bin/eslint -c eslint.config.ts \"$f\" >&2 || exit 2"
          }
        ]
      }
    ]
  }
}
```

- Install `jq` first: the hook reads the path of the file with it.
- [The hook](https://code.claude.com/docs/en/hooks-guide#auto-format-code-after-edits) runs ESLint on
  the file Claude changed with its `Edit` or `Write` tool, not on one a `Bash` command changed.
- On a lint error and on every other failure, such as a missing `jq`, it ends with
  [exit code 2](https://code.claude.com/docs/en/hooks#exit-code-2-behavior-per-event), so Claude sees
  what was printed.
- Claude Code finds the hook when you
  [start it in that root folder](https://code.claude.com/docs/en/settings#where-claude-code-looks-for-each-file).
  An interactive session runs it once you
  [trust the folder](https://code.claude.com/docs/en/hooks#workspace-trust).

</details>

<details>
<summary>Codex</summary>

Put this into `.codex/hooks.json` in the root folder of your project:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "cd \"$(git rev-parse --show-toplevel)\" && node_modules/.bin/eslint -c eslint.config.ts . >&2 || exit 2"
          }
        ]
      }
    ]
  }
}
```

- [The hook](https://learn.chatgpt.com/docs/hooks#posttooluse) runs ESLint after Codex edits a file with
  its `apply_patch` tool, not after a shell command changes one.
- It lints the whole project, since a hook gets the patch and not the path of the file. That takes
  longer in a large repository, and lint errors of files Codex did not touch show up too.
- On a lint error and on every other failure it ends with exit code 2, so Codex gets what was printed.
  Of a long output it gets the start and the end.
- Codex runs the hook once you trust the project and, with `/hooks`, the hook itself.

</details>

<details>
<summary>Any other agent</summary>

Put this line into `AGENTS.md` in the root folder of your repository:

```md
- In the root of the repository, run `node_modules/.bin/eslint -c eslint.config.ts -- <file>...` on the
  TypeScript files you changed, and correct every lint error before you call your work done.
```

- Many coding agents read [`AGENTS.md`](https://agents.md), a file with instructions for them.

</details>

The code reads the `eslint.config.ts` in the root of your project and leaves out a file outside that
folder. If your config file has another name, put that name after `-c`.

## <picture><source media="(prefers-color-scheme: dark)" srcset="brand/icons/list-checks-dark.svg"><img src="brand/icons/list-checks.svg" width="24" height="24" alt=""></picture> The rules

Code that breaks a rule is always a lint error, never only a warning. The rules of speclint itself
come first, each folded under its id. An example shows code the rule reports, then the code to write
instead. That code follows every rule of `recommended`. The rules of ESLint and of other plugins come
next: those [set differently here](#where-recommended-differs), then [all the rest](#the-other-rules).

> [!WARNING]
> An `eslint-disable` comment switches nothing off: `recommended` sets `noInlineConfig`. Change the
> code, or set the rule in `eslint.config.ts`.

> [!WARNING]
> `eslint --fix` turns `if (user !== undefined)` into `if (!(user !== undefined))` for
> `unicorn/prefer-early-return`, and `if (user.isActive)` into `if (!user.isActive)` for
> `unicorn/prefer-continue`. Both start with a negation, which `@honeyglass/speclint/leadingnot`
> reports: write the comparison instead.

### The rules of speclint

Several examples use three names of the package `@honeyglass/utils`:

- `$try` runs code that can fail and answers a promise of `{ data, error }`, so your code handles a
  failure as a value. With a second argument, `{ or, expected }`, it answers a promise of the data
  itself. `expected` is a function of yours that says which errors you expect, such as `isMissing` in
  the examples. For such an error `$try` answers the value of `or`. It throws every other error again.
- `trySync$` answers `{ data, error }` at once, without a promise. It is for a function that must stay
  synchronous.
- `RefusalError` is the error to throw. Its `kind` says who acts next: with `'ask'`, for example, it is
  a person.

<details>
<summary><a name="honeyglassspeclintnativetry"></a><code>@honeyglass/speclint/nativetry</code></summary>

Catch an error the code expects with `$try`, which answers it as a value, and not with a native `try`
block. A `try` with `finally` and no `catch` is allowed.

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
A `return`, `break`, `continue` or `yield` in a `try` block acts on the function or the loop around the
block. Inside the function you pass to `$try` it cannot do that.

If your repository builds helpers of its own for this, name them in `eslint.config.ts`. These functions
may then hold a native `try` with a `catch`, in that file only. `file` is the end of the file's path:

```ts
{
  rules: {
    '@honeyglass/speclint/nativetry': ['error', { file: 'core/run.ts', helpers: ['run', 'runSync'] }],
  },
},
```

</details>

<details>
<summary><a name="honeyglassspeclinttryawait"></a><code>@honeyglass/speclint/tryawait</code></summary>

`$try` answers a promise, so await the call before you take `data` and `error` from it. Without
`await`, both are `undefined`.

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
once. A function may return a `$try` call without `await`: its caller awaits it.

</details>

<details>
<summary><a name="honeyglassspeclinttrycause"></a><code>@honeyglass/speclint/trycause</code></summary>

Throw the error of `$try` or `trySync$` again, or pass it on whole as the `cause` of another error.
Its message alone is not enough: the stack and the errors behind it would be lost. A call started
with `void`, such as `void $try(save())`, is a lint error too.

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

If the code expects a failure, name that failure in `expected` and the value to use for it in `or`.
`$try` throws every other error again:

```ts
// reported
const settingsOf = async (path: string) => (await $try(readFile(path, 'utf8'))).data ?? '';

// instead
const settingsOf = (path: string) =>
  $try(readFile(path, 'utf8'), { or: '', expected: isMissing });
```

</details>

<details>
<summary><a name="honeyglassspeclintpromisechain"></a><code>@honeyglass/speclint/promisechain</code></summary>

Await a promise. Do not handle its result in a `.then` callback or its error in a `.catch` callback:
`$try` answers the error as a value.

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

The rule goes by the type of the value before `.then` or `.catch`. The call is a lint error when that
type is the built-in `Promise` or `PromiseLike`, or inherits from one. An object that is no promise may
have a `then` or a `catch` of its own, whatever the method takes, such as a Zod schema or the
registration of a hook. Zod is a library that checks data against a schema.

For a promise nobody waits for, `@typescript-eslint/no-floating-promises` offers `.catch` as a way out.
`promisechain` does not allow it: handle the error with `$try` in an async function, and start that
function with `void`.

</details>

<details>
<summary><a name="honeyglassspeclinttryimport"></a><code>@honeyglass/speclint/tryimport</code></summary>

Use the names `$try`, `trySync$` and `anyError` only for the helpers of `@honeyglass/utils/ts`.
`anyError` is the helper for `expected` that accepts every error. A copy in the project misses the fixes
of the package, and another value under one of these names misleads the reader.

```ts
// reported
import { $try } from './try-catch.ts';

const trySync$ = <Value>(work: () => Value) => ({ data: work(), error: null });

// instead
import { $try, trySync$ } from '@honeyglass/utils/ts';
```

A file of your own may export the helpers again, under any path. The rule asks the TypeScript compiler
where the import leads:

```ts
// core/try.ts
export { $try } from '@honeyglass/utils/ts';

// let through
import { $try } from '#core/try.ts';
```

Each of these names is allowed in five places. In the two imports and the export, `'…'` has to lead to
the package:

- an import: `import { $try } from '…'`
- an export from another file: `export { $try } from '…'`
- an import while the program runs: `const { $try } = await import('…')`
- a use of a name that one of the two imports above declares
- a type

Every other place is a lint error, also for the helper of the package itself:

- a member: `utils.$try`
- another name: `import { $try as attempt }`
- a `require(…)`
- something of your own with such a name, as the key in `{ $try: run }`
- a helper in a file linted without types, where the rule cannot ask the TypeScript compiler. Then only
  the last of the five places, a type, is still allowed

Instead of a member, another name or a `require(…)`, write the import at the top of the first list. Give
something of your own another name.

Inside the package `@honeyglass/utils` itself, `'@honeyglass/utils/ts'` leads to its own source or to its
own build: the compiler decides that for each linted file. `'…'` has to lead to the same one. A name is
also allowed where a `function` or a `const` declares the helper, and where that file uses it. The rule
knows the package by its name: every `package.json` above the linted file has to have the `name`
`@honeyglass/utils`.

</details>

<details>
<summary><a name="honeyglassspeclintrefusalthrow"></a><code>@honeyglass/speclint/refusalthrow</code></summary>

Throw only a `RefusalError`, whose `kind` says who acts next, or an error the code caught.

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

The rule goes by the type of the value you throw. The type `RefusalError` is allowed, and so is a class
that extends it. So `throw portRefused(port)` is allowed if that function returns a `RefusalError`.
Throw the error of a `catch` or of `$try` again as it is, without a cast. A cast states another type for
a value, as in `throw error as Error`, which is a lint error.

```ts
const settingsOf = async (path: string) => {
  const { data, error } = await $try(readFile(path, 'utf8'));
  if (error !== null) throw error;
  return data;
};
```

A variable may keep a caught error, so that you throw it later. Declare the variable without a type, or
as `unknown`, as in `let last: unknown`. To throw a parameter declared as `unknown` is a lint error.

The rule does not look inside a ternary (`a ? b : c`), `??`, `||` or `&&`. One of them directly behind
`throw` is a lint error, so write an `if`, and let each `throw` throw one value:

```ts
// reported
throw findRefusal() ?? error;

// instead
const refusal = findRefusal();
if (refusal !== null) throw refusal;
throw error;
```

To throw a `const` that holds one of them is a lint error too, also after a check. If you declare the
`const` with a type, the rule goes by that type:

```ts
// reported
const found = isLate ? cached : null;
if (found !== null) throw found;

// instead
const found: Error | null = isLate ? cached : null;
if (found instanceof RefusalError) throw found;
```

If your repository has error classes of its own, name them in `eslint.config.ts`. They replace
`RefusalError`, so name it too if your code throws both:

```ts
{
  rules: {
    '@honeyglass/speclint/refusalthrow': ['error', { classes: ['RefusalError', 'HttpError'] }],
  },
},
```

The rule compares the names of the classes, not the module they come from. It checks only `throw`, so it
allows `Promise.reject(new Error('late'))` and `reject(new Error('late'))`.

</details>

<details>
<summary><a name="honeyglassspeclintvoidreturn"></a><code>@honeyglass/speclint/voidreturn</code></summary>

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

</details>

<details>
<summary><a name="honeyglassspeclintinlinetype"></a><code>@honeyglass/speclint/inlinetype</code></summary>

Import a type with an `import type` of its own, not marked with `type` between the values of an
import. The words `import type` then say that the program loads nothing through the line.
`@typescript-eslint/consistent-type-imports` allows the mark.

```ts
// reported
import { type User, load } from './user.ts';

const nameOf = async (user: User) => (await load(user)).name;

// instead
import type { User } from './user.ts';
import { load } from './user.ts';

const nameOf = async (user: User) => (await load(user)).name;
```

</details>

<details>
<summary><a name="honeyglassspeclintleadingnot"></a><code>@honeyglass/speclint/leadingnot</code></summary>

Do not start the condition of an `if` with `!`: compare with the value the code expects. A `!` further
back is allowed, as in `if (isOpen && !isLate)`, and so is one outside an `if`, as in
`while (!isDone)`.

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

In a condition of several parts, the first one decides:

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

</details>

<details>
<summary><a name="honeyglassspeclintnamedcondition"></a><code>@honeyglass/speclint/namedcondition</code></summary>

Give a condition of three or more parts joined by `&&` or `||` a name. The rule checks the condition of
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

</details>

<details>
<summary><a name="honeyglassspeclintprivatefield"></a><code>@honeyglass/speclint/privatefield</code></summary>

Give a private field a name with `#`. Only the type checker enforces the keyword `private`: in the
running program any code can read and write the field. `private` on a constructor, a method or an
accessor is allowed.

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

A parameter cannot have a name with `#`. Declare the field in the class, with `readonly` if the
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

</details>

<details>
<summary><a name="honeyglassspeclintelseblock"></a><code>@honeyglass/speclint/elseblock</code></summary>

Do not end an `if` with an `else` block, whether its branches return or not. End the branch above early,
with `return` or in a loop with `continue`. From 3 `else if` on, write a `switch` instead. This rule
allows an `else if`.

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

</details>

<details>
<summary><a name="honeyglassspeclintcommentlines"></a><code>@honeyglass/speclint/commentlines</code></summary>

Write a comment in up to 5 lines of text. A longer one says several things: move each reason to the
code it concerns, and delete what the code already shows. Empty lines and the tags of a block comment,
such as `@jsx` in `/* @jsx h */`, count as none.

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

</details>

<details>
<summary><a name="honeyglassspeclinttopcomment"></a><code>@honeyglass/speclint/topcomment</code></summary>

Write no comment above the imports, and none at the top of a file with an empty line between it and the
code. Move its reason to the declaration it explains. A shebang (a first line such as
`#!/usr/bin/env node`), a licence and a few comments a tool reads there, such as `// @ts-check` and
`/* @jsx h */`, always pass. A comment for ESLint and
`// @ts-nocheck` do not.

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

If a tool of your repository reads another comment there, allow that comment in `eslint.config.ts` with
a regular expression. The rule matches the expression against the text of the comment without its
markers, such as `//`: for `// @vitest-environment jsdom` the text is `@vitest-environment jsdom`. The
expression may match anywhere in that text, so start it with `^`.

```ts
{
  rules: {
    '@honeyglass/speclint/topcomment': ['error', { allow: ['^@vitest-environment '] }],
  },
},
```

</details>

<details>
<summary><a name="honeyglassspeclintschemafile"></a><code>@honeyglass/speclint/schemafile</code></summary>

Call Zod only in a `<name>.schema.ts` beside the module that reads the data. The endings `.schema.tsx`
and `.schema.mts` are allowed too. The rule also covers a call that builds no schema, such as
`z.prettifyError(error)`: export a function from that file that makes the call. The rule is off in test
files, `tests/` and `mocks/`.

```ts
// reported, in user.ts
import { z } from 'zod';

const User = z.object({ name: z.string() });

// instead, in user.schema.ts
import { z } from 'zod';

export const User = z.object({ name: z.string() });
```

</details>

<details>
<summary><a name="honeyglassspeclintjsonparse"></a><code>@honeyglass/speclint/jsonparse</code></summary>

Read JSON with `parseJson` of `@honeyglass/utils`, not with `JSON.parse`. `parseJson` checks the value
against a schema. It answers a promise of that value. If the text is no JSON or does not match the
schema, it answers a promise of a refusal, an object that says what failed and who acts next.

```ts
// reported
const userOf = (text: string): User => JSON.parse(text);

// instead
import { parseJson } from '@honeyglass/utils/ts';
import { User } from './user.schema.ts';

const userOf = (text: string) => parseJson(text, User);
```

If your repository has a helper of its own for this, name it in `eslint.config.ts`. That function may
then call `JSON.parse`, in that file only, and the message of the lint error names it instead of
`parseJson`. `file` is the end of the file's path:

```ts
{
  rules: {
    '@honeyglass/speclint/jsonparse': ['error', { file: 'core/json.ts', helper: 'readJson' }],
  },
},
```

</details>

<details>
<summary><a name="honeyglassspeclinterrortext"></a><code>@honeyglass/speclint/errortext</code></summary>

Do not put an error, or its `.message`, into a text with a template or a `+`: the text drops the stack
and the errors behind it. Say in your own words what failed, and pass the error on whole as the
`cause`.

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

</details>

### Where `recommended` differs

These rules come from ESLint's core and from the plugins typescript-eslint, unicorn and jsdoc. Speclint
gives each one other options than its default, or leaves it off although a preset switches it on. A
preset is a ready config that others publish. The two presets here are `recommended` of `@eslint/js` and
`strictTypeChecked` of typescript-eslint.

<details>
<summary><code>eqeqeq</code></summary>

- **Default:** `value == null` is an error.
- **speclint:** `value == null` is allowed.
- **Why:** it checks for `null` and `undefined` at once.

[Official page](https://eslint.org/docs/latest/rules/eqeqeq)

</details>

<details>
<summary><code>no-else-return</code></summary>

- **Default:** an `else if` after a branch that returns is allowed.
- **speclint:** an `else if` after a branch that returns is an error.
- **Why:** after a `return` the next `if` needs no `else`.

[Official page](https://eslint.org/docs/latest/rules/no-else-return)

</details>

<details>
<summary><code>@typescript-eslint/ban-ts-comment</code></summary>

- **Default:** `// @ts-expect-error` needs a reason of at least 3 characters.
- **speclint:** `// @ts-expect-error` needs a reason of at least 10 characters.
- **Why:** 3 characters name no reason.

[Official page](https://typescript-eslint.io/rules/ban-ts-comment/)

</details>

<details>
<summary><code>@typescript-eslint/consistent-type-assertions</code></summary>

- **Default:** a cast such as `value as User` is allowed.
- **speclint:** a cast is an error. `as const` and `satisfies` are allowed.
- **Why:** nothing checks whether a cast is true.

[Official page](https://typescript-eslint.io/rules/consistent-type-assertions/)

</details>

<details>
<summary><code>@typescript-eslint/naming-convention</code></summary>

- **Default:** a type is in PascalCase, a default or namespace import in camelCase or PascalCase, a
  variable in camelCase or `UPPER_CASE`, and every other name in camelCase. The last two may also have
  one underscore at the start and one at the end. Another form is an error.
- **speclint:** an interface or a type alias named `IUser` and a type parameter named `T` or `TItem`
  are errors. Upper and lower case are not checked.
- **Why:** the `I` says only how the type is declared, and a whole word says what a type parameter
  stands for.

[Official page](https://typescript-eslint.io/rules/naming-convention/)

</details>

<details>
<summary><code>@typescript-eslint/no-floating-promises</code></summary>

- **Default:** a call of `it` of `node:test` without `await` is an error.
- **speclint:** a call of `describe`, `it` or `test` of `node:test` without `await` is allowed.
- **Why:** the test runner waits for them itself.

[Official page](https://typescript-eslint.io/rules/no-floating-promises/)

</details>

<details>
<summary><code>@typescript-eslint/no-unnecessary-boolean-literal-compare</code></summary>

- **Default:** in `strictTypeChecked`, `ok === false` is an error.
- **speclint:** `ok === false` is allowed, since the rule is off.
- **Why:** `ok === false` stands here in place of `!ok`.

[Official page](https://typescript-eslint.io/rules/no-unnecessary-boolean-literal-compare/)

</details>

<details>
<summary><code>@typescript-eslint/no-unnecessary-condition</code></summary>

- **Default:** in `strictTypeChecked`, a check that the types call needless is an error.
- **speclint:** a check that the types call needless is allowed, since the rule is off.
- **Why:** without `noUncheckedIndexedAccess` the types say `list[0]` is always there, and a needed
  check would be an error.

[Official page](https://typescript-eslint.io/rules/no-unnecessary-condition/)

</details>

<details>
<summary><code>@typescript-eslint/prefer-nullish-coalescing</code></summary>

- **Default:** `name || 'guest'` is an error where `name` may be `undefined`. So is
  `start !== null ? start : other`.
- **speclint:** `name || 'guest'` is allowed for a string, a number, a boolean and a bigint. So is
  `start !== null ? start : other`.
- **Why:** `''`, `0` and `false` may be meant to fall back too.

[Official page](https://typescript-eslint.io/rules/prefer-nullish-coalescing/)

</details>

<details>
<summary><code>@typescript-eslint/restrict-plus-operands</code></summary>

- **Default:** `'size ' + 5` is allowed, and so is a string with an `any`, a boolean, `null`,
  `undefined` or a regular expression.
- **speclint:** `'size ' + 5` is an error, and so is a string with an `any`, a boolean, `null`,
  `undefined` or a regular expression.
- **Why:** `+` turns the value into text without a word about it.

[Official page](https://typescript-eslint.io/rules/restrict-plus-operands/)

</details>

<details>
<summary><code>@typescript-eslint/restrict-template-expressions</code></summary>

- **Default:** a number, an `any`, a boolean, `null`, `undefined` and a regular expression are allowed
  in a template.
- **speclint:** a number is allowed in a template. An `any`, a boolean, `null`, `undefined` and a
  regular expression are errors.
- **Why:** `String(size)` in a template is a needless conversion, and `undefined` in a text is a
  mistake.

[Official page](https://typescript-eslint.io/rules/restrict-template-expressions/)

</details>

<details>
<summary><code>@typescript-eslint/return-await</code></summary>

- **Default:** `return await load()` is an error in a function without `try` and `using`, and inside a
  `try` block the `await` is needed.
- **speclint:** `return await load()` is allowed in a function without `try` and `using`, and inside a
  `try` block the `await` is needed.
- **Why:** only inside a `try` block does the `await` decide who gets the error.

[Official page](https://typescript-eslint.io/rules/return-await/)

</details>

<details>
<summary><code>unicorn/prefer-switch</code></summary>

- **Default:** an `if` chain of 3 branches that compare one value is an error.
- **speclint:** an `if` chain of 3 branches that compare one value is allowed, and one of 4 is an
  error.
- **Why:** a `switch` names the value once, and a chain names it in every branch. A chain of 3 is still
  short to read.

[Official page](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/prefer-switch.md)

</details>

<details>
<summary><code>jsdoc/no-restricted-syntax</code></summary>

- **Default:** the rule has no options and reports only that they are missing.
- **speclint:** a tag in a JSDoc comment is an error, `@deprecated` included.
- **Why:** the signature says the parameters and the result.

> [!WARNING]
> A pragma, a comment that gives the compiler a setting, is a lint error too when it is a JSDoc block,
> such as `/** @jsx h */`. Write it with one star: `/* @jsx h */`.

[Official page](https://github.com/gajus/eslint-plugin-jsdoc/blob/main/docs/rules/no-restricted-syntax.md)

</details>

### The other rules

These rules run with their default options, and their official pages show the examples. Most come
from the two presets. The core rules that `strictTypeChecked` switches off are off here too: a rule
of typescript-eslint replaces them, or the compiler reports the same.

<details>
<summary>The rules of ESLint's core</summary>

- [`for-direction`](https://eslint.org/docs/latest/rules/for-direction)
- [`no-async-promise-executor`](https://eslint.org/docs/latest/rules/no-async-promise-executor)
- [`no-case-declarations`](https://eslint.org/docs/latest/rules/no-case-declarations)
- [`no-compare-neg-zero`](https://eslint.org/docs/latest/rules/no-compare-neg-zero)
- [`no-cond-assign`](https://eslint.org/docs/latest/rules/no-cond-assign)
- [`no-constant-binary-expression`](https://eslint.org/docs/latest/rules/no-constant-binary-expression)
- [`no-constant-condition`](https://eslint.org/docs/latest/rules/no-constant-condition)
- [`no-control-regex`](https://eslint.org/docs/latest/rules/no-control-regex)
- [`no-debugger`](https://eslint.org/docs/latest/rules/no-debugger)
- [`no-delete-var`](https://eslint.org/docs/latest/rules/no-delete-var)
- [`no-dupe-else-if`](https://eslint.org/docs/latest/rules/no-dupe-else-if)
- [`no-duplicate-case`](https://eslint.org/docs/latest/rules/no-duplicate-case)
- [`no-empty`](https://eslint.org/docs/latest/rules/no-empty)
- [`no-empty-character-class`](https://eslint.org/docs/latest/rules/no-empty-character-class)
- [`no-empty-pattern`](https://eslint.org/docs/latest/rules/no-empty-pattern)
- [`no-empty-static-block`](https://eslint.org/docs/latest/rules/no-empty-static-block)
- [`no-eval`](https://eslint.org/docs/latest/rules/no-eval)
- [`no-ex-assign`](https://eslint.org/docs/latest/rules/no-ex-assign)
- [`no-extra-boolean-cast`](https://eslint.org/docs/latest/rules/no-extra-boolean-cast)
- [`no-fallthrough`](https://eslint.org/docs/latest/rules/no-fallthrough)
- [`no-global-assign`](https://eslint.org/docs/latest/rules/no-global-assign)
- [`no-invalid-regexp`](https://eslint.org/docs/latest/rules/no-invalid-regexp)
- [`no-irregular-whitespace`](https://eslint.org/docs/latest/rules/no-irregular-whitespace)
- [`no-lonely-if`](https://eslint.org/docs/latest/rules/no-lonely-if)
- [`no-loss-of-precision`](https://eslint.org/docs/latest/rules/no-loss-of-precision)
- [`no-misleading-character-class`](https://eslint.org/docs/latest/rules/no-misleading-character-class)
- [`no-nested-ternary`](https://eslint.org/docs/latest/rules/no-nested-ternary)
- [`no-new-func`](https://eslint.org/docs/latest/rules/no-new-func)
- [`no-nonoctal-decimal-escape`](https://eslint.org/docs/latest/rules/no-nonoctal-decimal-escape)
- [`no-octal`](https://eslint.org/docs/latest/rules/no-octal)
- [`no-prototype-builtins`](https://eslint.org/docs/latest/rules/no-prototype-builtins)
- [`no-regex-spaces`](https://eslint.org/docs/latest/rules/no-regex-spaces)
- [`no-script-url`](https://eslint.org/docs/latest/rules/no-script-url)
- [`no-self-assign`](https://eslint.org/docs/latest/rules/no-self-assign)
- [`no-shadow-restricted-names`](https://eslint.org/docs/latest/rules/no-shadow-restricted-names)
- [`no-sparse-arrays`](https://eslint.org/docs/latest/rules/no-sparse-arrays)
- [`no-unassigned-vars`](https://eslint.org/docs/latest/rules/no-unassigned-vars)
- [`no-unexpected-multiline`](https://eslint.org/docs/latest/rules/no-unexpected-multiline)
- [`no-unsafe-finally`](https://eslint.org/docs/latest/rules/no-unsafe-finally)
- [`no-unsafe-optional-chaining`](https://eslint.org/docs/latest/rules/no-unsafe-optional-chaining)
- [`no-unused-labels`](https://eslint.org/docs/latest/rules/no-unused-labels)
- [`no-unused-private-class-members`](https://eslint.org/docs/latest/rules/no-unused-private-class-members)
- [`no-useless-assignment`](https://eslint.org/docs/latest/rules/no-useless-assignment)
- [`no-useless-backreference`](https://eslint.org/docs/latest/rules/no-useless-backreference)
- [`no-useless-catch`](https://eslint.org/docs/latest/rules/no-useless-catch)
- [`no-useless-escape`](https://eslint.org/docs/latest/rules/no-useless-escape)
- [`no-var`](https://eslint.org/docs/latest/rules/no-var)
- [`object-shorthand`](https://eslint.org/docs/latest/rules/object-shorthand)
- [`prefer-const`](https://eslint.org/docs/latest/rules/prefer-const)
- [`prefer-rest-params`](https://eslint.org/docs/latest/rules/prefer-rest-params)
- [`prefer-spread`](https://eslint.org/docs/latest/rules/prefer-spread)
- [`prefer-template`](https://eslint.org/docs/latest/rules/prefer-template)
- [`preserve-caught-error`](https://eslint.org/docs/latest/rules/preserve-caught-error)
- [`require-yield`](https://eslint.org/docs/latest/rules/require-yield)
- [`use-isnan`](https://eslint.org/docs/latest/rules/use-isnan)
- [`valid-typeof`](https://eslint.org/docs/latest/rules/valid-typeof)

</details>

<details>
<summary>The rules of typescript-eslint</summary>

- [`@typescript-eslint/array-type`](https://typescript-eslint.io/rules/array-type/)
- [`@typescript-eslint/await-thenable`](https://typescript-eslint.io/rules/await-thenable/)
- [`@typescript-eslint/consistent-type-imports`](https://typescript-eslint.io/rules/consistent-type-imports/)
- [`@typescript-eslint/no-array-constructor`](https://typescript-eslint.io/rules/no-array-constructor/)
- [`@typescript-eslint/no-array-delete`](https://typescript-eslint.io/rules/no-array-delete/)
- [`@typescript-eslint/no-base-to-string`](https://typescript-eslint.io/rules/no-base-to-string/)
- [`@typescript-eslint/no-confusing-void-expression`](https://typescript-eslint.io/rules/no-confusing-void-expression/)
- [`@typescript-eslint/no-deprecated`](https://typescript-eslint.io/rules/no-deprecated/)
- [`@typescript-eslint/no-duplicate-enum-values`](https://typescript-eslint.io/rules/no-duplicate-enum-values/)
- [`@typescript-eslint/no-duplicate-type-constituents`](https://typescript-eslint.io/rules/no-duplicate-type-constituents/)
- [`@typescript-eslint/no-dynamic-delete`](https://typescript-eslint.io/rules/no-dynamic-delete/)
- [`@typescript-eslint/no-empty-object-type`](https://typescript-eslint.io/rules/no-empty-object-type/)
- [`@typescript-eslint/no-explicit-any`](https://typescript-eslint.io/rules/no-explicit-any/)
- [`@typescript-eslint/no-extra-non-null-assertion`](https://typescript-eslint.io/rules/no-extra-non-null-assertion/)
- [`@typescript-eslint/no-extraneous-class`](https://typescript-eslint.io/rules/no-extraneous-class/)
- [`@typescript-eslint/no-for-in-array`](https://typescript-eslint.io/rules/no-for-in-array/)
- [`@typescript-eslint/no-generated-empty-object-type`](https://typescript-eslint.io/rules/no-generated-empty-object-type/)
- [`@typescript-eslint/no-implied-eval`](https://typescript-eslint.io/rules/no-implied-eval/)
- [`@typescript-eslint/no-invalid-void-type`](https://typescript-eslint.io/rules/no-invalid-void-type/)
- [`@typescript-eslint/no-meaningless-void-operator`](https://typescript-eslint.io/rules/no-meaningless-void-operator/)
- [`@typescript-eslint/no-misused-new`](https://typescript-eslint.io/rules/no-misused-new/)
- [`@typescript-eslint/no-misused-promises`](https://typescript-eslint.io/rules/no-misused-promises/)
- [`@typescript-eslint/no-misused-spread`](https://typescript-eslint.io/rules/no-misused-spread/)
- [`@typescript-eslint/no-mixed-enums`](https://typescript-eslint.io/rules/no-mixed-enums/)
- [`@typescript-eslint/no-namespace`](https://typescript-eslint.io/rules/no-namespace/)
- [`@typescript-eslint/no-non-null-asserted-nullish-coalescing`](https://typescript-eslint.io/rules/no-non-null-asserted-nullish-coalescing/)
- [`@typescript-eslint/no-non-null-asserted-optional-chain`](https://typescript-eslint.io/rules/no-non-null-asserted-optional-chain/)
- [`@typescript-eslint/no-non-null-assertion`](https://typescript-eslint.io/rules/no-non-null-assertion/)
- [`@typescript-eslint/no-redundant-type-constituents`](https://typescript-eslint.io/rules/no-redundant-type-constituents/)
- [`@typescript-eslint/no-require-imports`](https://typescript-eslint.io/rules/no-require-imports/)
- [`@typescript-eslint/no-this-alias`](https://typescript-eslint.io/rules/no-this-alias/)
- [`@typescript-eslint/no-unnecessary-template-expression`](https://typescript-eslint.io/rules/no-unnecessary-template-expression/)
- [`@typescript-eslint/no-unnecessary-type-annotations`](https://typescript-eslint.io/rules/no-unnecessary-type-annotations/)
- [`@typescript-eslint/no-unnecessary-type-arguments`](https://typescript-eslint.io/rules/no-unnecessary-type-arguments/)
- [`@typescript-eslint/no-unnecessary-type-assertion`](https://typescript-eslint.io/rules/no-unnecessary-type-assertion/)
- [`@typescript-eslint/no-unnecessary-type-constraint`](https://typescript-eslint.io/rules/no-unnecessary-type-constraint/)
- [`@typescript-eslint/no-unnecessary-type-conversion`](https://typescript-eslint.io/rules/no-unnecessary-type-conversion/)
- [`@typescript-eslint/no-unnecessary-type-parameters`](https://typescript-eslint.io/rules/no-unnecessary-type-parameters/)
- [`@typescript-eslint/no-unsafe-argument`](https://typescript-eslint.io/rules/no-unsafe-argument/)
- [`@typescript-eslint/no-unsafe-assignment`](https://typescript-eslint.io/rules/no-unsafe-assignment/)
- [`@typescript-eslint/no-unsafe-call`](https://typescript-eslint.io/rules/no-unsafe-call/)
- [`@typescript-eslint/no-unsafe-class-instance-assignment`](https://typescript-eslint.io/rules/no-unsafe-class-instance-assignment/)
- [`@typescript-eslint/no-unsafe-declaration-merging`](https://typescript-eslint.io/rules/no-unsafe-declaration-merging/)
- [`@typescript-eslint/no-unsafe-enum-assignment`](https://typescript-eslint.io/rules/no-unsafe-enum-assignment/)
- [`@typescript-eslint/no-unsafe-enum-comparison`](https://typescript-eslint.io/rules/no-unsafe-enum-comparison/)
- [`@typescript-eslint/no-unsafe-function-type`](https://typescript-eslint.io/rules/no-unsafe-function-type/)
- [`@typescript-eslint/no-unsafe-member-access`](https://typescript-eslint.io/rules/no-unsafe-member-access/)
- [`@typescript-eslint/no-unsafe-never`](https://typescript-eslint.io/rules/no-unsafe-never/)
- [`@typescript-eslint/no-unsafe-return`](https://typescript-eslint.io/rules/no-unsafe-return/)
- [`@typescript-eslint/no-unsafe-unary-minus`](https://typescript-eslint.io/rules/no-unsafe-unary-minus/)
- [`@typescript-eslint/no-unused-destructure-type-properties`](https://typescript-eslint.io/rules/no-unused-destructure-type-properties/)
- [`@typescript-eslint/no-unused-expressions`](https://typescript-eslint.io/rules/no-unused-expressions/)
- [`@typescript-eslint/no-unused-vars`](https://typescript-eslint.io/rules/no-unused-vars/)
- [`@typescript-eslint/no-useless-constructor`](https://typescript-eslint.io/rules/no-useless-constructor/)
- [`@typescript-eslint/no-useless-default-assignment`](https://typescript-eslint.io/rules/no-useless-default-assignment/)
- [`@typescript-eslint/no-wrapper-object-types`](https://typescript-eslint.io/rules/no-wrapper-object-types/)
- [`@typescript-eslint/only-throw-error`](https://typescript-eslint.io/rules/only-throw-error/)
- [`@typescript-eslint/prefer-as-const`](https://typescript-eslint.io/rules/prefer-as-const/)
- [`@typescript-eslint/prefer-for-of`](https://typescript-eslint.io/rules/prefer-for-of/)
- [`@typescript-eslint/prefer-literal-enum-member`](https://typescript-eslint.io/rules/prefer-literal-enum-member/)
- [`@typescript-eslint/prefer-namespace-keyword`](https://typescript-eslint.io/rules/prefer-namespace-keyword/)
- [`@typescript-eslint/prefer-optional-chain`](https://typescript-eslint.io/rules/prefer-optional-chain/)
- [`@typescript-eslint/prefer-promise-reject-errors`](https://typescript-eslint.io/rules/prefer-promise-reject-errors/)
- [`@typescript-eslint/prefer-reduce-type-parameter`](https://typescript-eslint.io/rules/prefer-reduce-type-parameter/)
- [`@typescript-eslint/prefer-return-this-type`](https://typescript-eslint.io/rules/prefer-return-this-type/)
- [`@typescript-eslint/related-getter-setter-pairs`](https://typescript-eslint.io/rules/related-getter-setter-pairs/)
- [`@typescript-eslint/require-await`](https://typescript-eslint.io/rules/require-await/)
- [`@typescript-eslint/restrict-comparison-operands`](https://typescript-eslint.io/rules/restrict-comparison-operands/)
- [`@typescript-eslint/switch-exhaustiveness-check`](https://typescript-eslint.io/rules/switch-exhaustiveness-check/)
- [`@typescript-eslint/triple-slash-reference`](https://typescript-eslint.io/rules/triple-slash-reference/)
- [`@typescript-eslint/unbound-method`](https://typescript-eslint.io/rules/unbound-method/)
- [`@typescript-eslint/unified-signatures`](https://typescript-eslint.io/rules/unified-signatures/)
- [`@typescript-eslint/use-unknown-in-catch-callback-variable`](https://typescript-eslint.io/rules/use-unknown-in-catch-callback-variable/)

</details>

<details>
<summary>The rules of unicorn</summary>

- [`unicorn/consistent-function-scoping`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/consistent-function-scoping.md)
- [`unicorn/explicit-length-check`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/explicit-length-check.md)
- [`unicorn/prefer-continue`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/prefer-continue.md)
- [`unicorn/prefer-early-return`](https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/docs/rules/prefer-early-return.md)

</details>

### A rule of your own

- [resolver/README.md](resolver/README.md): functions that tell a rule of your own what a name in the
  linted code stands for
- [tester/README.md](tester/README.md): functions that run the test cases of such a rule and measure its
  time

## <picture><source media="(prefers-color-scheme: dark)" srcset="brand/icons/plug-dark.svg"><img src="brand/icons/plug.svg" width="24" height="24" alt=""></picture> Compatibility

Speclint checks `.ts`, `.tsx` and `.mts` files. A JavaScript file and a `.cts` file get no rule.

| Package             | Why                                                                                   |
| :------------------ | :------------------------------------------------------------------------------------ |
| Node                | 24.15 or newer; it runs ESLint                                                        |
| `eslint`            | 10.4 or newer; it runs the rules                                                      |
| `typescript`        | 5.9.3 or newer, the last 5.x version; below 6.1.0 for typescript-eslint               |
| `jiti`              | ESLint loads an `eslint.config.ts` through it                                         |
| a `tsconfig.json`   | it covers every TypeScript file ESLint reads; a file it leaves out is a lint error, since some rules need types |
| `@honeyglass/utils` | `$try` and `RefusalError` come from it; speclint does not load without it; not on npm |

## <picture><source media="(prefers-color-scheme: dark)" srcset="brand/icons/map-dark.svg"><img src="brand/icons/map.svg" width="24" height="24" alt=""></picture> Roadmap

- [x] Build `recommended`, the config for every TypeScript repository.
- [ ] A config for the layout of folders.
- [ ] A config for tests.
- [ ] A config for React.
- [ ] A config for unit tests in Angular.
- [ ] Look again at the rules that were held back.
- [ ] A command for agents, with answers in JSON.
- [ ] Decide whether ESLint stays the engine, and when the rules that need types move to TypeScript 7.
- [ ] Switch `recommended` on in each honeyglass repository.
- [ ] Publish speclint on npm, so a repository installs it without a commit sha.

[TODO.md](TODO.md) says more about each open line except the one on npm.

## <picture><source media="(prefers-color-scheme: dark)" srcset="brand/icons/wrench-dark.svg"><img src="brand/icons/wrench.svg" width="24" height="24" alt=""></picture> Development

Ideas and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) says how to start and which
checks must pass. Everyone here follows the [Code of Conduct](CODE_OF_CONDUCT.md).
[SECURITY.md](SECURITY.md) says how to report a vulnerability. It also says how this repository guards
its supply chain.

## <picture><source media="(prefers-color-scheme: dark)" srcset="brand/icons/scale-dark.svg"><img src="brand/icons/scale.svg" width="24" height="24" alt=""></picture> License

Speclint is licensed under the [AGPL-3.0](LICENSE). This license does not cover the header and the icon
tiles in [brand/](brand/). All rights to them stay with Serkan Sipahi. The icon drawings come from
Lucide, under the license in [brand/icons/LICENSE](brand/icons/LICENSE).

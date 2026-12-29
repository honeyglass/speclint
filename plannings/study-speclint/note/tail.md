## Code a declaration refuses although no rule reports it

Own everyday code, compiled against each declaration alone, showed two kinds the probe files had
missed.

### Stand-ins

A function with an added signature that answers `Refused` cannot be replaced by a plain function.

| Statement | Refused by |
|---|---|
| `globalThis.fetch = async () => new Response('{}');` | the wider declaration of `no-unnecessary-fetch-options` |
| `globalThis.atob = (text: string): string => text;` and the same for `btoa` | `prefer-uint8array-base64` |
| `globalThis.parseInt = (text: string): number => Number(text);` | `prefer-number-coercion`, `prefer-number-properties` |
| `globalThis.isNaN = (value: number): boolean => value !== value;` | `prefer-number-properties` |
| `document.getElementById = () => null;` | `prefer-query-selector` |
| `const page: Pick<Document, 'getElementById'> = { getElementById: () => null };` | `prefer-query-selector` |
| `document.querySelector = () => null;` | `prefer-scoped-selector` |
| `JSON.stringify = () => '';` | `no-unsafe-json-serialization` |
| `Number.isInteger = (value: unknown): boolean => typeof value === 'number';` | `prefer-number-is-safe-integer` |
| `const clock: Pick<Window, 'setTimeout'> = { setTimeout: () => 0 };` | `explicit-timer-delay` |

A stand-in for `fetch` is ordinary code in a test, so that declaration is ruled out and the rule
is measured with its strict one, which compiles the stand-in. The other stand-ins are counted
`rare`.

### Borrowed methods

```ts
// refused by prefer-at
const copied: number[] = Array.prototype.slice.call(bar);
// refused by no-array-method-this-argument
const tags: string[] = Array.prototype.map.call(nodes, (node: Element) => node.tagName) as string[];
```

`.call` on the changed method is counted `rare`. It is also the form unicorn's own
`prefer-prototype-methods` recommends. A project that writes it drops `prefer-at` and
`no-array-method-this-argument`.

## How a declaration stays narrow

- Decide in the return type of a generic signature, never in a parameter type: the signature
  matches every call, and overload resolution stays as the library has it.
- Let `any` through with `IsAny`, and let a wide type through (`number extends D`), so that only a
  literal is refused.
- Put the library's real signature last: `map(parseFloat)`, `bind`, `call` and `ReturnType` read
  the last signature.
- `method<Self>(this: Self)` keeps a subclass that overrides the method compiling; a construct
  signature with an extra type parameter keeps `class X extends Array` compiling.
- Write `Refused<'…'>` inline. Behind a type alias the error names the alias and hides the advice.
- A declaration against a signature from `declare global`, such as the Node.js types, is itself a
  module with `declare global`.

## What a declaration file cannot do

- It can add a signature and cannot change one: a property's type stays (TS2717), and `Request`,
  `Response` and `URL` are variables with anonymous types (TS2403).
- It sees no syntax, no name, no comment, no order, no scope, no body of a callback, no content of
  a regular expression and no value that is not a literal type.
- It gives no error for a result nobody uses.
- A mark on a return type stays on the variable that holds the result, so a later, allowed use is
  refused too. This is the main reason of the rules where nothing is left.

## Not built

- A generator that writes the declaration file from the rules.
- One signature per method for the rules that change the same method, see "All declarations at
  once".

## This folder

Everything the study produced lies beside this note. A script finds this folder and the repository
by its own place, so it runs from any working directory once `pnpm install` has run.

| Path | What it holds |
|---|---|
| `out/chunk-<n>/<rule>/` | per rule the probe files and its declarations: `base.d.ts` (the first draft), `tight.d.ts` (the strict one) and `practical.d.ts` (the one that may refuse `same` and `rare` statements) |
| `docs/` | the rule docs of eslint-plugin-unicorn at the tag v81.0.2, with its `license` |
| `rules.json`, `names.txt`, `chunks/`, `groups/` | the rules, and how they were split among the subagents |
| `BRIEF.md` to `BRIEF-4.md` | what the subagents were asked, pass by pass |
| `out/chunk-<n>.json`, `out2/`, `out3/`, `out4/` | what the subagents answered, pass by pass; `all.json` merges the first pass |
| `verify3.mjs` | the measure: `node verify3.mjs <base\|tight\|practical>` writes `verify3.json` (the first drafts), `verify4.json` (the strict declarations) and `verify5.json` (the declarations of the tables above) |
| `final.mjs` | the final table, written to `final.json` and `RESULT.md` |
| `together.mjs`, `single.mjs` | all declarations in one program (`together.json`), and one file against each declaration alone |
| `note.mjs`, `note/` | this note: `node note.mjs <absolute path of this README.md>` writes it from `note/`, `final.json` and `together.json` |
| `t/`, `t2/`, `typemsg/` | own everyday code, the worked example of "The idea", and the first probes of a message in a type |
| the other `.mjs` and `.sh` files | helpers of the earlier passes |

`tsconfig.json`, `.prettierignore` and `eslint.config.ts` leave this folder out: its probe files
hold reported code on purpose, and its declarations change global types.

Two probe folders had a `node_modules` folder with a stand-in package (`object-assign` for
`no-unnecessary-polyfills`, `lodash-es` for `prefer-module`). The repository's `.gitignore` leaves
it out, so the imports of these two probes do not resolve from a checkout.

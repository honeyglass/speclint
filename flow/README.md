# flow

The rules about conditions and branches: the code stays flat, and a condition says what it checks.

```ts
if (!items.length) return; // reported
if (items.length === 0) return; // let through
```

## elseblock

`elseblock` reports the final `else` of an `if`, with braces or without, also the one that ends a
chain of `else if`. An `else` inside another `else` is a finding of its own.

In its place stands an early `return` or `continue`, and from 3 `else if` on a `switch`.

It lets an `else if` through. `no-else-return` still reports one after a branch that returns.

## leadingnot

`leadingnot` reports an `if` whose test starts with `!`, also an `else if`. In a test joined by
`&&`, `||` or `??` the first operand decides, however deep it stands: `if ((!a && b) || c)` is
reported. So is `if (!!user)`.

It lets these through:

- a `!` further back, as in `if (a && !b)`
- a `!` outside an `if`, as in `while (!done)` or `const label = !done ? 'open' : 'done'`
- a `!` inside a larger first operand, as in `if (!a === b)`, `if (!a ? b : c)` or
  `if (!a as boolean)`

## namedcondition

`namedcondition` reports a test of three or more parts joined by `&&` or `||`: the test of an `if`,
also an `else if`, of a `while`, a `do…while`, a `for` and a ternary. The parts count at any depth,
also inside a `!( … )`, so `if (!(a && b) || c)` has three.

In its place stands a name: a `const`, or a function where the condition runs later or again.

It lets these through:

- a condition outside a test, as in `const isReady = a && b && c` or `return a || b || c`
- `??`, which joins no parts: `if (a && (b ?? c))` has two
- a condition inside a larger part, as in `if (items.some(item => item.isOpen && a && b))`

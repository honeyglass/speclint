# flow

The rules about conditions and branches: the code stays flat, and a condition says what it checks.

```ts
if (!items.length) return; // reported
if (items.length === 0) return; // let through
```

`leadingnot` reports an `if` whose test starts with `!`, also an `else if`. In a test joined by
`&&`, `||` or `??` the first operand decides, however deep it stands: `if ((!a && b) || c)` is
reported. So is `if (!!user)`.

It lets these through:

- a `!` further back, as in `if (a && !b)`
- a `!` outside an `if`, as in `while (!done)` or `const label = !done ? 'open' : 'done'`
- a `!` inside a larger first operand, as in `if (!a === b)`, `if (!a ? b : c)` or
  `if (!a as boolean)`

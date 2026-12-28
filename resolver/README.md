# resolver

The door behind `@honeyglass/speclint/resolver`: the functions that tell a rule what a name in the
linted code stands for, so the rule holds under another spelling.

```ts
import { originalName } from '@honeyglass/speclint/resolver';

// import { open as start } from 'files';
// start();
originalName(context, node.callee); // 'open'
```

| Function       | Answers                                                                                                    |
| :------------- | :--------------------------------------------------------------------------------------------------------- |
| `originalName` | the name an identifier was imported under, or its own                                                      |
| `variableOf`   | the variable an identifier names                                                                           |
| `readsOf`      | the places that variable is read                                                                           |
| `stringOf`     | the text of a literal, a template without expressions, or a `const` set to one                             |
| `keyOf`        | the key of a property or a member, also a computed one such as `['deny']`                                  |
| `usageOf`      | the node that uses a value, past `await`, `as` and the like                                                |
| `isInFunction` | whether a node lies in a function of that name                                                             |
| `typesOf`      | `typeOf(node)`, `typeOfSymbol(symbol, node)`, `checker` and `program`; it throws when the run has no types |

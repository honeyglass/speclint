# forms

Runs the cases of a rule in three forms, and measures the time a rule takes. A rule holds on the
shape of the code, so a case that passes as written has to pass in the two other forms too.

| Form      | The case `const kind = 1;`                                                    |
| :-------- | :---------------------------------------------------------------------------- |
| `written` | as it stands                                                                  |
| `spread`  | with a comment between every two tokens, on a line of its own where one may be |
| `renamed` | with every name it declares renamed: `const kindRenamed = 1;`                 |

Its callers come in through [tester/](../tester/README.md).

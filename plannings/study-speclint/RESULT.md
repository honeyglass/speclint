# Which rules of eslint-plugin-unicorn 81.0.2 a generated declaration file can enforce

Measured with TypeScript 6.0.3 (`strict`, `es2022`, `dom`) against the real rule, run with type
information. "Caught" counts the statements the real rule reports in the documented examples
whose result is used; "as written" counts them as the docs write them, where a result is often
unused. "Refused" counts allowed statements of the probes that the declaration refuses: each
was sorted by hand as the same fault through a constant (`same`) or an unusual form (`rare`).

| Answer | Rules |
| :-- | --: |
| Everything the rule reports is caught | 36 |
| A part of it is caught | 31 |
| Nothing is left once no ordinary code may be refused | 32 |
| TypeScript reports it already, without a declaration file | 12 |
| Cannot be done with types | 275 |

## Everything the rule reports is caught (36)

| Rule | Caught | As written | Strict | Refused (same / rare) | What it catches |
| :-- | :-- | :-- | :-- | :-- | :-- |
| `dom-node-dataset` | 2/2 | 0/4 | 0/2 | 3 (3 / 0) | getAttribute() and hasAttribute() with a literal data-* name whose result is used |
| `error-message` | 5/5 | 0/5 | 0/5 | 5 (1 / 4) | new without a message or with '' on Error, TypeError, RangeError, AggregateError and SuppressedError, where the result is used |
| `explicit-timer-delay` | 4/4 | 0/4 | 0/4 | 6 (1 / 5) | setTimeout() and setInterval() with only a () => void callback where the result is used, also on window and globalThis |
| `no-array-fill-with-reference-type` | 2/2 | 0/2 | 0/2 | 5 (4 / 1) | fill() with a mutable object where the result is used; any, functions, promises, branded primitives and all-readonly values pass |
| `no-array-front-mutation` | 2/2 | 0/2 | 0/2 | 7 (2 / 5) | shift() and unshift() on an array where the result is used |
| `no-array-method-this-argument` | 2/2 | 0/2 | 0/2 | 8 (4 / 4) | a thisArg on every, filter, find, findIndex, findLast, findLastIndex, flatMap, forEach, map and some, where the result is used |
| `no-array-reverse` | 1/1 | 0/1 | 0/1 | 5 (0 / 5) | reverse() on an array where the result is used |
| `no-array-sort` | 3/3 | 0/3 | 0/3 | 5 (0 / 5) | sort() on an array where the result is used |
| `no-confusing-array-splice` | 4/4 | 0/4 | 0/4 | 4 (4 / 0) | splice() and toSpliced() with delete count 1, or start -1 and delete count 0, and one item, where the result is used |
| `no-instanceof-builtins` | 7/7 | 7/7 | 0/7 | 5 (2 / 3) | instanceof String, Number, Boolean, BigInt, Symbol, Array and Function; a subclass of one of them is let through |
| `no-invalid-dom-token` | 2/2 | 0/5 | 2/2 | 2 (2 / 0) | toggle() and replace() with an empty token or one with whitespace, when the result is used |
| `no-new-buffer` | 3/3 | 0/3 | 0/3 | 2 (2 / 0) | new Buffer() with any arguments, when the result is used |
| `no-object-methods-with-collections` | 3/3 | 0/3 | 3/3 | 0 (0 / 0) | Object.keys(), values() and entries() on a value whose type has exactly the members of Map, Set, ReadonlyMap or ReadonlySet, when the result is used |
| `no-prevent-default-in-passive-listener` | 2/2 | 2/2 | 0/2 | 2 (2 / 0) | preventDefault() in an inline listener of an HTMLElement registered with {passive: true} |
| `no-return-array-push` | 4/4 | 0/4 | 4/4 | 0 (0 / 0) | push() and unshift() with arguments whose number result is assigned or returned as a number |
| `no-selector-as-dom-name` | 5/5 | 0/7 | 2/5 | 2 (2 / 0) | a name starting with . or # in classList contains(), toggle(), replace(), getElementById() and getElementsByClassName(), when the result is used |
| `no-single-promise-in-promise-methods` | 4/4 | 3/4 | 0/4 | 6 (6 / 0) | Promise.all(), any() and race() on a tuple of one element, when the result is awaited or used |
| `no-unnecessary-array-flat-depth` | 3/3 | 0/3 | 0/3 | 3 (3 / 0) | flat(1) on an array or readonly array, when the result is used |
| `no-unsafe-sqlite-interpolation` | 1/1 | 0/2 | 0/1 | 3 (3 / 0) | exec() and prepare() with an interpolated template, where the result is used |
| `prefer-await` | 3/3 | 0/3 | 3/3 | 0 (0 / 0) | A then(), catch() or finally() result that is used where a Promise is required; chains of calls that void discards stay allowed. |
| `prefer-bigint-literals` | 3/3 | 0/3 | 0/3 | 3 (2 / 1) | BigInt() of one number or string literal whose result is used |
| `prefer-code-point` | 3/3 | 1/3 | 2/3 | 2 (0 / 2) | charCodeAt() and String.fromCharCode() whose result is used |
| `prefer-dom-node-append` | 5/5 | 0/5 | 0/5 | 2 (0 / 2) | appendChild() whose result is used |
| `prefer-dom-node-remove` | 3/3 | 0/3 | 0/3 | 2 (0 / 2) | removeChild() whose result is used |
| `prefer-node-protocol` | 2/2 | 0/2 | 0/2 | 4 (4 / 0) | require() and process.getBuiltinModule() of a Node.js builtin without the node: prefix, where the result is used; import statements are not covered |
| `prefer-number-coercion` | 4/4 | 0/4 | 2/4 | 3 (2 / 1) | parseFloat() and parseInt() with radix 10, global and on Number, where the result is used |
| `prefer-number-properties` | 4/4 | 0/4 | 4/4 | 0 (0 / 0) | global parseInt with a literal radix other than 10, parseFloat, isNaN and isFinite, where the result is used |
| `prefer-query-selector` | 10/10 | 1/10 | 6/10 | 6 (0 / 6) | getElementById, getElementsByClassName, getElementsByTagName and getElementsByName called on a document; calls on elements are not covered |
| `prefer-scoped-selector` | 1/1 | 0/1 | 0/1 | 2 (2 / 0) | querySelector() and querySelectorAll() on an element with a literal selector that has a combinator and no :scope |
| `prefer-string-trim-start-end` | 2/2 | 0/2 | 0/2 | 3 (0 / 3) | every direct trimLeft() and trimRight() call (bad-used 2/2) |
| `prefer-then-catch` | 1/1 | 0/1 | 1/1 | 1 (1 / 0) | then(onFulfilled, onRejected) on a value typed Promise |
| `prefer-url-href` | 3/3 | 0/3 | 3/3 | 1 (1 / 0) | url.toString() and String(url) on a value typed URL |
| `require-array-join-separator` | 3/3 | 0/3 | 1/3 | 1 (0 / 1) | join() without a separator, also through [].join.call(list) and Array.prototype.join.call(list) (bad-used 3/3) |
| `require-array-sort-compare` | 3/3 | 0/3 | 3/3 | 0 (0 / 0) | sort() and toSorted() without an argument on arrays |
| `require-number-to-fixed-digits-argument` | 3/3 | 0/3 | 0/3 | 2 (0 / 2) | every direct toFixed() call without digits (bad-used 3/3) |
| `throw-new-error` | 3/3 | 0/3 | 0/3 | 5 (3 / 2) | Error, TypeError and the other built-in error constructors called without new, with at most a message (bad-used 3/3) |

## A part is caught (31)

| Rule | Caught | As written | Strict | Refused (same / rare) | What it catches |
| :-- | :-- | :-- | :-- | :-- | :-- |
| `new-for-builtins` | 2/3 (+1 tsc) | 0/3 | 0/3 | 5 (0 / 5) | Array(length) and Date() without new, where the result is used |
| `no-async-iterator-callback` | 4/5 (+1 tsc) | 0/6 | 4/5 | 0 (0 / 0) | a callback that returns only a promise in filter(), some(), every() and find() on iterators, where the result is used |
| `no-confusing-array-with` | 1/2 | 0/2 | 0/2 | 4 (3 / 1) | with() with a negative index |
| `no-duplicate-set-values` | 2/3 | 0/3 | 0/3 | 7 (7 / 0) | new Set() of an array with a repeated string or number literal type, where the result is used |
| `no-incorrect-query-selector` | 1/7 (+1 tsc) | 0/7 | 0/7 | 2 (2 / 0) | querySelectorAll() with a simple literal ID selector, where the result is used |
| `no-invalid-fetch-options` | 2/4 | 0/4 | 2/4 | 3 (3 / 0) | fetch() with a string or URL input, a body and no method or GET/HEAD, also with further options and a non-literal body, when the result is used |
| `no-invalid-intl-options` | 2/3 (+1 tsc) | 0/3 | 2/3 | 2 (2 / 0) | style 'currency' without currency; dateStyle with a date or time part; options of which no name is known |
| `no-invalid-property-descriptor` | 1/6 (+3 tsc) | 0/6 | 1/6 | 3 (3 / 0) | Object.defineProperty() with get or set next to value or writable, when the result is used |
| `no-invalid-temporal-arithmetic` | 2/4 (+1 tsc) | 0/4 | 2/4 | 2 (2 / 0) | Instant.add() with a nonzero calendar unit; PlainTime.round() with a minute increment that does not divide 60 |
| `no-new-array` | 2/3 | 0/3 | 0/3 | 1 (1 / 0) | new Array() with one argument, when the result is used |
| `no-unnecessary-array-flat-map` | 4/5 | 0/5 | 0/5 | 6 (6 / 0) | a callback whose every branch answers one non-array item or nothing, when the result is used |
| `no-unnecessary-fetch-options` | 3/5 | 0/5 | 3/5 | 1 (1 / 0) | fetch() with a string or URL input and an inline object holding only method 'GET', credentials 'same-origin' or signal undefined, when the result is used |
| `no-unnecessary-splice` | 3/5 | 0/6 | 2/5 | 3 (3 / 0) | splice(0, 1), splice(i, 0) and splice(0, 0, item), when the result is used |
| `no-unsafe-dom-html` | 1/2 | 0/10 | 1/2 | 0 (0 / 0) | range.createContextualFragment(html) where the result is used |
| `no-unsafe-json-serialization` | 2/5 | 0/5 | 2/5 | 0 (0 / 0) | JSON.stringify() with one argument that is itself a Map, Set, RegExp or bigint, where the result is used |
| `no-useless-coercion` | 8/11 | 0/11 | 5/11 | 3 (2 / 1) | Boolean(), String(), Number(), BigInt() and toString() on a value that already has that type, where the result is used |
| `no-useless-collection-argument` | 3/4 | 0/4 | 0/4 | 4 (4 / 0) | new Set, Map, WeakSet or WeakMap with [] or "", and a ?? "" fallback, where the result is used |
| `prefer-array-flat` | 3/9 | 0/9 | 0/9 | 2 (1 / 1) | [].concat(...array), and concat.apply() and concat.call() with a spread on an empty array, where the result is used and not typed any |
| `prefer-at` | 2/9 | 0/9 | 0/9 | 4 (4 / 0) | slice(-1)[0] whose result is used |
| `prefer-error-is-error` | 1/3 | 1/3 | 0/3 | 2 (0 / 2) | instanceof Error on an unknown value |
| `prefer-includes` | 4/14 | 0/14 | 0/14 | 1 (0 / 1) | some() that compares each element of a string[] or number[] with one literal |
| `prefer-number-is-safe-integer` | 3/5 | 0/5 | 0/5 | 3 (2 / 1) | Number.isInteger() where the result is used; the modulo and lodash checks are not covered |
| `prefer-prototype-methods` | 1/3 | 0/4 | 0/3 | 3 (2 / 1) | apply() on a method of an empty array literal, such as [].slice.apply(x); the {} and globalThis forms are not covered |
| `prefer-reflect-apply` | 2/4 | 0/8 | 1/4 | 3 (3 / 0) | Function.prototype.apply.call(fn, null, list); fn.apply() is not covered |
| `prefer-spread` | 1/6 | 1/6 | 0/6 | 1 (0 / 1) | Array.from() of an iterable that is no array; slice, toSpliced, concat and loops are not covered |
| `prefer-string-slice` | 1/3 | 0/3 | 1/3 | 0 (0 / 0) | every direct substr() call and every substring() call with one argument |
| `prefer-temporal` | 2/6 | 0/6 | 2/6 | 1 (1 / 0) | direct Date.parse() and Date.UTC() calls |
| `prefer-temporal-conversion` | 2/8 | 0/8 | 2/8 | 0 (0 / 0) | from() with one argument typed as a ZonedDateTime for Instant, PlainDate and PlainTime, or as a PlainDateTime for PlainDate and PlainTime |
| `prefer-uint8array-base64` | 6/9 (+1 tsc) | 1/9 | 3/9 | 3 (2 / 1) | atob(), btoa(), Buffer.from(text, 'base64' or 'base64url') and buffer.toString('base64' or 'base64url') (bad-used 6/9) |
| `prefer-uint8array-hex` | 4/13 (+4 tsc) | 0/13 | 0/13 | 2 (2 / 0) | Buffer.from(text, 'hex') and buffer.toString('hex') (bad-used 4/13) |
| `text-encoding-identifier-case` | 1/3 (+2 tsc) | 0/3 | 0/3 | 3 (3 / 0) | buffer.toString('utf-8') (measured bad-used 0/1: the one unit is a whole function that already fails to compile; compile.mjs shows line 10 refused) |

## Nothing is left (32)

| Rule | Why |
| :-- | :-- |
| `consistent-date-clone` | new Date(date.getTime()): it needs a mark on getTime(), which stays on a timestamp kept in a variable |
| `no-array-from-fill` | Array.from({ length }).fill(): it needs a mark on the returned array, which stays on a variable |
| `no-array-sort-for-min-max` | sort()[0] and toSorted().at(-1): they need a mark on the sorted array, which stays on a variable |
| `no-unnecessary-string-trim` | trim().startsWith() and trim().endsWith(): they need a mark on the result of trim(), which stays on a variable |
| `no-unsafe-buffer-conversion` | all forms: a value of type ArrayBufferLike that is no .buffer of a view has the same type as view.buffer |
| `no-unsafe-string-replacement` | all forms: String.raw and ' '.repeat(n) are allowed and have the type string, like htmlEscape(url) |
| `no-useless-boolean-cast` | all forms: they need a mark on the result of Boolean(), and !! cannot be declared |
| `no-useless-iterator-to-array` | all forms: they need a mark on the result of toArray(), which stays on a variable |
| `no-useless-set-construction` | all forms: they need a mark on the result of new Set(), keys() or union(), which stays on a variable |
| `prefer-array-find` | all forms: they need a mark on the result of filter(), which stays on a variable that the rule allows to read with [0] or shift() |
| `prefer-array-flat-map` | all forms: they need a mark on the result of map() or filter() |
| `prefer-array-from-map` | all forms: they need a mark on the result of Array.from() |
| `prefer-array-from-range` | all forms: they need a mark on the result of Array(n) and keys() |
| `prefer-array-last-methods` | all forms: they need a mark on the result of reverse() or toReversed() |
| `prefer-array-slice` | splice(start)[0] and splice(start).at(): a mark on the return type also refuses a splice result that is kept in a variable and read later, which the rule allows. |
| `prefer-array-some` | All forms: a comparison or condition cannot be typed, and a mark on find() refuses a kept result that is also used for something else, which the rule allows. |
| `prefer-date-now` | All forms: a mark on new Date() stays on a variable, which the rule allows, and Date must stay extendable. |
| `prefer-direct-iteration` | entries(), values() and keys(): a kept iterator has the same type as one that is consumed at once. |
| `prefer-flat-math-min-max` | Nested calls: they have the same types as a call on a result kept in a variable. |
| `prefer-import-meta-properties` | fileURLToPath(import.meta.url): the argument is a plain string, and a mark on import.meta.url would stay on a variable. |
| `prefer-iterator-helpers` | toArray().slice() and spread forms: a mark on toArray() stays on a variable, which the rule allows. |
| `prefer-iterator-to-array-at-end` | toArray().map(), filter() and flatMap(): a mark on toArray() stays on a variable, which the rule allows. |
| `prefer-json-import` | JSON.parse(readFileSync()) and require(): the rule reports only top-level declarations, and the types are the same inside a function or through a variable. |
| `prefer-math-trunc` | bitwise operators have no signature, and parseInt(String(x), 10) needs a mark that stays on a stored string |
| `prefer-modern-dom-apis` | the rule reads variable names and syntax; refusing insertBefore(x, null) would also refuse maybe?.insertBefore(x, null), which it allows |
| `prefer-module` | a require made with createRequire has the same type as the global one |
| `prefer-object-from-entries` | the rule reads the body of the reduce callback |
| `prefer-promise-try` | Promise.resolve().then(fn) needs a mark that stays on a stored promise, and the executor body of new Promise is not in the types |
| `prefer-single-replace` | the chain needs a mark that stays on a stored string |
| `prefer-string-coercion` | a version refusing only a single literal receiver refused nothing allowed but caught 0 of 2, probably because this is inferred as Number, not as the literal |
| `prefer-string-replace-all` | split().join() needs a mark that stays on a stored array, and regex flags are not in the types |
| `prefer-url-search-parameters` | every form needs a mark on split('&'), which stays on a variable |

## TypeScript reports it already (12)

| Rule | Limit |
| :-- | :-- |
| `consistent-json-file-read` | Only for the default 'string' option and with the Node.js types; the 'buffer' option is not covered. |
| `no-accidental-bitwise-operator` | Holds for operands typed as objects or strings; operands typed number or any pass, and the message carries no advice of the rule. |
| `no-boolean-sort-comparator` | The message carries no advice of the rule; a comparator typed any passes. |
| `no-chained-comparison` | Operands typed any or boolean can pass. |
| `no-collection-bracket-access` | Needs noImplicitAny, which strict sets. |
| `no-invalid-argument-count` | Proven for typed code. The spread example is TS2556; TypeScript also refuses spreading a plain array into new Set(...values), which the rule allows, so the good probe types it as a tuple. Custom configured patterns are not covered. |
| `no-nonstandard-builtin-properties` | TypeScript reports this without the rule's advice (TS2551, TS2339, TS2349, TS2351), and only for names its libraries do not declare. |
| `no-optional-chaining-on-undeclared-variable` | TypeScript is stricter than the rule: it also reports the passing examples (TS7017 on globalThis.iDontExist, TS2349 on the unassigned let). |
| `no-undeclared-class-members` | TypeScript also reports the passing example that declares a member only by assigning it in the constructor. |
| `no-unsafe-promise-all-settled-values` | TS2339 without any declaration file. |
| `no-unsafe-property-key` | The literal key 9007199254740992 is not reported (4 of 5). |
| `require-proxy-trap-boolean-return` | A trap whose return type is any is not reported by the compiler; only the two documented forms were probed. |

## Cannot be done with types (275)

| Rule | Reason | What stands in the way |
| :-- | :-- | :-- |
| `better-dom-traversing` | property | Four of five examples are property or index reads; the two errors come from strict mode itself (nullable parentElement and querySelector), and the rule does not report the chain written with ?. which TypeScript accepts. |
| `catch-error-name` | style | The rule is about a parameter's name. |
| `class-reference-in-static-methods` | syntax | It is about which expression is written as the receiver inside a class body. |
| `comma-spacing` | non-ts | The rule runs on JSON and SOML formatting only. |
| `comment-content` | style | Types do not see comments. |
| `consistent-arrow-return-style` | syntax | It is about the form of an arrow function body. |
| `consistent-assert` | unused-result | assert() is a statement that returns nothing, so no place carries a refused type. |
| `consistent-boolean-name` | style | The rule is about naming. |
| `consistent-class-member-order` | syntax | Types do not see the order of class members. |
| `consistent-compound-words` | style | The rule is about the spelling of names. |
| `consistent-conditional-object-spread` | syntax | It is about which operator is written inside an object spread. |
| `consistent-destructuring` | scope | It needs to follow which variables were destructured earlier. |
| `consistent-empty-array-spread` | syntax | It is about a ternary inside an array spread. |
| `consistent-existence-index-check` | syntax | It is about the comparison operator, which types cannot refuse on numbers. |
| `consistent-export-decorator-position` | syntax | It is about the position of a decorator. |
| `consistent-function-scoping` | scope | It needs to know which variables a function captures. |
| `consistent-function-style` | syntax | It is about declaration versus arrow versus expression. |
| `consistent-optional-chaining` | syntax | It is about the ?. operator. |
| `consistent-template-literal-escape` | syntax | It is about how a literal is spelled; the type only carries its value. |
| `consistent-tuple-labels` | syntax | It is about the form of a type declaration. |
| `custom-error-definition` | syntax | It is about the structure of a class and its constructor. |
| `default-export-style` | module | It is about the export form. |
| `empty-brace-spaces` | style | The rule is about formatting. |
| `escape-case` | syntax | It is about how a literal is spelled; the type only carries its value. |
| `expiring-todo-comments` | style | Types do not see comments. |
| `explicit-length-check` | syntax | It is about operators and conditions on a property. |
| `filename-case` | style | It is about file names. |
| `id-match` | style | It is about naming. |
| `import-style` | module | It is about the import form. |
| `indent` | non-ts | The rule runs on JSON and CSS only. |
| `isolated-functions` | scope | It needs to follow where each variable is declared. |
| `iteration-fallback-style` | syntax | It is about loop and if statement forms. |
| `key-name-casing` | non-ts | The rule runs on data files only. |
| `logical-assignment-operators` | syntax | It is about operators and if statements. |
| `max-nested-calls` | syntax | It counts nesting of arbitrary calls in the source. |
| `name-replacements` | style | It is about naming. |
| `no-abusive-eslint-disable` | style | Types do not see comments. |
| `no-accessor-recursion` | syntax | It depends on a property access inside an accessor body naming that same accessor, which is the structure of a class or object. |
| `no-adjacent-block-comments` | style | It concerns comments. |
| `no-anonymous-default-export` | module | It is about an export form. |
| `no-array-callback-reference` | syntax | A named function and an inline wrapper can have the same type; only the way the argument is written differs. |
| `no-array-concat-in-loop` | syntax | It depends on the loop and on the variable being reassigned. |
| `no-array-reduce` | false-positives | The passing example array.reduce((total, value) => total + value) breaks once its result is used (good.ts assigns it): the exception depends on the callback body, which no type carries. With allowSimpleOperations: false the whole method could be refused. |
| `no-array-splice` | unused-result | Only calls with an unused result are reported, so no place carries the error. |
| `no-asterisk-prefix-in-documentation-comments` | style | It concerns comments. |
| `no-async-promise-finally` | false-positives | The passing example promise.finally(() => { return cleanup().catch(…); }) breaks: an async function and one that returns a promise have the same type. |
| `no-await-expression-member` | syntax | It is about how an expression is written. |
| `no-await-in-promise-methods` | syntax | An awaited element has the same type as any other value of that type. |
| `no-barrel-files` | module | It is about the file as a whole. |
| `no-blob-to-file` | scope | It needs to follow the const to its single use in createObjectURL, FormData#append or FormData#set; the same new File() is accepted elsewhere. |
| `no-break-in-nested-loop` | syntax | It is control flow. |
| `no-canvas-to-image` | scope | It depends on where the converted value goes and whether it is changed on the way. |
| `no-caught-error-message-rewrite` | syntax | It is a property write followed by a throw inside a catch clause. |
| `no-computed-property-existence-check` | syntax | It depends on an element access or the in operator standing in a condition. |
| `no-conflicting-constraints` | non-ts | It concerns CSS, HTML and JSX attributes. |
| `no-console-spaces` | unused-result | The console methods return void, so no place carries the error. |
| `no-constant-zero-expression` | syntax | It is about operators. |
| `no-declarations-before-early-exit` | scope | It needs to follow where a variable is declared and used. |
| `no-document-cookie` | property | A property is written; no call is involved. |
| `no-double-comparison` | syntax | It is about operators. |
| `no-duplicate-if-branches` | syntax | It compares statement blocks. |
| `no-duplicate-logical-operands` | syntax | It is about operators. |
| `no-duplicate-loops` | syntax | The same calls are accepted outside a loop header. |
| `no-empty-file` | module | It is about the file as a whole. |
| `no-empty-link-text` | non-ts | It concerns Markdown. |
| `no-error-property-assignment` | false-positives | Object.assign(error, {name}) on a variable of type Error breaks: the types cannot see that the rule only reports a freshly constructed error; error.stack = x is a property write. |
| `no-exports-in-scripts` | module | It depends on the file as a whole (hashbang plus export). |
| `no-for-each` | unused-result | forEach returns void, so no place uses the result and carries the error. |
| `no-for-loop` | syntax | A loop form. |
| `no-global-object-property-assignment` | property | A property write through an operator; no call is involved. |
| `no-immediate-mutation` | scope | It needs the order of a declaration and the next statement on the same variable. |
| `no-impossible-length-comparison` | syntax | A comparison operator on a number property. |
| `no-incomplete-accessor-override` | syntax | The structure of a class; a probe confirmed that TypeScript accepts the reported example once the parameter is annotated. |
| `no-incorrect-template-string-interpolation` | syntax | The spelling of a literal that need not be an argument of any call. |
| `no-ineffective-csp-directives` | non-ts | It concerns HTML and JSX attributes. |
| `no-invalid-boolean-attribute-value` | unused-result | setAttribute returns void. |
| `no-invalid-character-comparison` | syntax | A comparison operator; a return type cannot depend on the other operand. |
| `no-invalid-file-input-accept` | non-ts | It concerns HTML and JSX attributes. |
| `no-invalid-integrity` | non-ts | It concerns HTML and JSX attributes. |
| `no-invalid-remove-event-listener` | unused-result | removeEventListener returns void. |
| `no-invalid-response-options` | other | lib.dom declares Response as a var with an anonymous type, so no signature can be added: a probe got TS2403 with declare var and TS2300 with declare namespace. |
| `no-invalid-style-set-property` | unused-result | setProperty returns void. |
| `no-invalid-url-protocol-comparison` | property | protocol is a property of type string that cannot be retyped, and it is compared with operators, switch or collection lookups. |
| `no-invalid-well-known-symbol-methods` | syntax | The declaration form of a method. |
| `no-javascript-url` | non-ts | It concerns Markdown. |
| `no-keyword-prefix` | style | Naming. |
| `no-late-current-target-access` | property | A property read whose position in the control flow decides. |
| `no-late-event-control` | unused-result | The methods return void, and only the position of the call decides. |
| `no-leading-empty-lines` | style | Formatting. |
| `no-lonely-if` | syntax | A statement form. |
| `no-loop-iterable-mutation` | scope | It needs to know that the mutated variable is the one the surrounding loop iterates. |
| `no-loss-of-precision` | non-ts | It concerns non-JavaScript languages. |
| `no-magic-array-flat-depth` | false-positives | array.flat(/* The depth is always 2 */ 2) breaks because types see no comment; a named const of literal type 2 would look the same as the literal. |
| `no-magic-escape-sequences` | syntax | The spelling of a literal. |
| `no-manually-wrapped-comments` | style | Comments. |
| `no-mismatched-map-key` | scope | It compares the variables of two calls on the same map. |
| `no-misrefactored-assignment` | syntax | Operators. |
| `no-missing-local-resource` | other | It depends on the file system relative to the linted file. |
| `no-multiple-promise-resolver-calls` | syntax | Control flow. |
| `no-named-default` | module | An import and export form. |
| `no-negated-array-predicate` | syntax | The reported thing is the ! operator, which accepts a value of any type. |
| `no-negated-comparison` | syntax | Operators on an expression, no call. |
| `no-negated-condition` | syntax | Control flow and operators. |
| `no-negation-in-equality-check` | syntax | Operators only. |
| `no-nested-ternary` | syntax | Depends on nesting and parentheses. |
| `no-non-function-verb-prefix` | style | It checks the spelling of a binding's name. |
| `no-null` | syntax | A literal and a type spelling; a declaration cannot refuse them. |
| `no-object-as-default-parameter` | syntax | A declaration form of a function. |
| `no-process-exit` | unused-result | exit() returns never and is called as a statement, so no place carries the error; the exemptions by file and handler are invisible to a signature too. |
| `no-redundant-comparison` | syntax | Relations between operator expressions. |
| `no-repeated-call-wrappers` | scope | It needs all call sites of a user's own function. |
| `no-shorthand-property-overrides` | non-ts | CSS declarations and JSX style objects. |
| `no-static-only-class` | syntax | The structure of a class. |
| `no-subtraction-comparison` | syntax | Operators only. |
| `no-thenable` | syntax | Declaration forms and an assignment, no call of a built-in in the examples. |
| `no-this-assignment` | syntax | A declaration form. |
| `no-this-outside-of-class` | syntax | Depends on the enclosing structure; no call is involved. |
| `no-top-level-assignment-in-function` | scope | It follows where a variable is declared and written. |
| `no-top-level-side-effects` | module | Depends on the module's exports and on the position in the file. |
| `no-transition-all` | non-ts | CSS; the DOM style forms it also checks are a property write or setProperty(), which returns void. |
| `no-two-element-array-literal-loop` | syntax | A loop form. |
| `no-typeof-undefined` | syntax | Operators only. |
| `no-uncalled-method` | property | A property read, whose type a declaration cannot change. |
| `no-unnecessary-array-splice-count` | value | array.length, Infinity and Number.POSITIVE_INFINITY all have the type number, the same as any other count. |
| `no-unnecessary-await` | syntax | await is an operator; refusing it for arrays or promises would mean adding a then member to those types. |
| `no-unnecessary-boolean-comparison` | syntax | Operators only. |
| `no-unnecessary-default-arguments` | scope | It reads the default values in the implementation of the called function. |
| `no-unnecessary-global-this` | property | A property of globalThis is read, and it has the same type as the bare global. |
| `no-unnecessary-nested-ternary` | syntax | Compares the expressions of branches. |
| `no-unnecessary-parameters` | scope | It needs all call sites of a user's own function. |
| `no-unnecessary-polyfills` | module | The rule reports an import or require of a package, chosen by the project's targets. |
| `no-unnecessary-slice-end` | value | x.length, Infinity and Number.POSITIVE_INFINITY all have the type number, the same as any other end index. |
| `no-unreadable-array-destructuring` | syntax | A destructuring pattern is syntax. |
| `no-unreadable-for-of-expression` | syntax | It depends on the shape of the expression in a loop header. |
| `no-unreadable-iife` | syntax | It depends on the form of the function body. |
| `no-unreadable-new-expression` | syntax | It depends on how the expression is written around new. |
| `no-unreadable-object-destructuring` | syntax | A destructuring pattern is syntax. |
| `no-unused-builtin-method-return` | unused-result | The reported case is exactly a result nobody uses. |
| `no-unused-iterator-helper` | unused-result | The reported case is exactly a discarded result, also under void or await. |
| `no-unused-properties` | scope | It follows every use of a variable's properties. |
| `no-url-in-search-params` | other | URLSearchParams is a var with a type literal, so no construct signature can be added (TS2403); TypeScript itself refuses only the URL object form (1 of 4). |
| `no-useless-compound-assignment` | syntax | An operator. |
| `no-useless-concat` | syntax | An operator. |
| `no-useless-continue` | syntax | Control flow. |
| `no-useless-delete-check` | syntax | It reports an if statement around a delete. |
| `no-useless-else` | syntax | Control flow. |
| `no-useless-error-capture-stack-trace` | unused-result | The call returns void. |
| `no-useless-fallback-in-spread` | syntax | Spread syntax with an operator. |
| `no-useless-length-check` | syntax | Logical operators and if statements. |
| `no-useless-logical-operand` | syntax | An operator. |
| `no-useless-override` | syntax | The structure of a class. |
| `no-useless-promise-resolve-reject` | syntax | The same call is fine elsewhere; only the return or yield inside such a function is reported. |
| `no-useless-re-export` | module | Export forms. |
| `no-useless-recursion` | syntax | The structure of a function. |
| `no-useless-spread` | syntax | Spread syntax. |
| `no-useless-switch-case` | syntax | A statement form. |
| `no-useless-template-literals` | syntax | Template literal syntax. |
| `no-useless-undefined` | syntax | Initialisers, returns, defaults and arguments of the project's own functions. |
| `no-using-resource-escape` | scope | It follows where a declared variable goes. |
| `no-xor-as-exponentiation` | syntax | It is an operator; no declaration takes part in ^ on two numbers. |
| `no-zero-fractions` | syntax | It concerns the spelling of a literal; 1.0 and 1 have the same type. |
| `number-literal-case` | syntax | It concerns the spelling of a literal. |
| `numeric-separators-style` | syntax | It concerns the spelling of a literal. |
| `operator-assignment` | syntax | It concerns the form of an assignment and its operator. |
| `prefer-abort-signal-any` | scope | The report depends on every other use of the controller and on the listener's body. |
| `prefer-abort-signal-timeout` | scope | The accepted example has the same setTimeout() call; only another use of the controller differs. |
| `prefer-add-event-listener` | property | A property is written; its declared type cannot be changed. |
| `prefer-add-event-listener-options` | unused-result | addEventListener() returns void, so no place carries a refused return type. |
| `prefer-aggregate-error` | syntax | It depends on an if statement around a throw and on the variable's name. |
| `prefer-array-from-async` | syntax | It is a loop form after a declaration. |
| `prefer-array-index-of` | syntax | Only the callback's body differs from the accepted forms; its type is the same boolean callback. |
| `prefer-array-iterable-methods` | syntax | It depends on the destructuring pattern of the loop. |
| `prefer-blob-reading-methods` | unused-result | Both methods return void, so no place carries a refused return type. |
| `prefer-block-statement-over-iife` | syntax | It concerns a function expression that is called at once. |
| `prefer-boolean-return` | syntax | It is control flow. |
| `prefer-class-fields` | syntax | It concerns the structure of a class. |
| `prefer-classlist-toggle` | syntax | Each call alone is accepted; only the condition around the pair is reported. |
| `prefer-combined-guards` | syntax | It is control flow. |
| `prefer-continue` | syntax | It is control flow. |
| `prefer-default-parameters` | syntax | It concerns operators, assignments and the form of parameters. |
| `prefer-dispose` | syntax | It is a statement form. |
| `prefer-dom-node-html-methods` | property | A property is read or written; its declared type cannot be changed. |
| `prefer-dom-node-replace-children` | syntax | The reported shapes are an assignment, a loop and two adjacent statements. |
| `prefer-dom-node-text-content` | property | A property is read or written; its declared type cannot be changed. |
| `prefer-early-return` | syntax | It is control flow. |
| `prefer-else-if` | syntax | It is control flow. |
| `prefer-escaped-irregular-whitespace` | syntax | It concerns how a literal is spelled in the source, and no call is involved. |
| `prefer-event-target` | other | EventEmitter is a class: a declaration file cannot add a construct signature to it, and the import and `extends` forms are module syntax (not probed). |
| `prefer-export-from` | module | It is about the form of import and export declarations. |
| `prefer-get-or-insert-computed` | syntax | Whether the argument is a call expression or a plain value does not show in its type. |
| `prefer-global-number-constants` | property | A property is read, and its type cannot be changed. |
| `prefer-global-this` | property | It reports identifier references and property reads; the one call example (window.addEventListener) returns void. |
| `prefer-group-by` | syntax | What makes a reduce or a loop a grouping is the body of the callback or loop. |
| `prefer-has-check` | syntax | The same get() call is accepted or reported depending on whether its result is used as a condition or compared with undefined or null. |
| `prefer-hoisting-branch-code` | syntax | It compares statements of control flow. |
| `prefer-https` | syntax | It reports the spelling of any literal or comment, where no call is involved. |
| `prefer-identifier-import-export-specifiers` | module | It is about the form of import and export specifiers. |
| `prefer-includes-over-repeated-comparisons` | syntax | Only operators are involved. |
| `prefer-iterable-in-constructor` | syntax | Three of four examples are a declaration followed by a loop; the URLSearchParams form was not probed. |
| `prefer-iterator-concat` | syntax | Spread syntax in an array literal is invisible to a declaration. |
| `prefer-iterator-to-array` | syntax | Spread syntax in an array literal is invisible to a declaration. |
| `prefer-iterator-zip` | syntax | It is about a loop form. |
| `prefer-keyboard-event-key` | property | A property is read. |
| `prefer-literal-ascii` | syntax | It concerns how a literal is spelled. |
| `prefer-location-assign` | property | A property is written. |
| `prefer-logical-operator-over-ternary` | syntax | Only operators are involved. |
| `prefer-map-from-entries` | scope | It needs every later use of the variable. |
| `prefer-map-get` | scope | It needs to connect two calls with the same variable and key across an if statement. |
| `prefer-math-abs` | syntax | Only operators are involved. |
| `prefer-math-constants` | syntax | It reports a literal's spelling wherever it stands, mostly as an operand. |
| `prefer-math-min-max` | syntax | Only operators are involved. |
| `prefer-minimal-ternary` | syntax | It compares the shape of two expressions. |
| `prefer-modern-math-apis` | syntax | The pattern is in the operators around or inside the call, and the types only see number. |
| `prefer-named-character-references` | non-ts | It concerns markup text. |
| `prefer-native-coercion-functions` | syntax | It depends on the body of a function. |
| `prefer-negative-index` | syntax | The subtraction gives a plain number, so the types cannot see it. |
| `prefer-object-define-properties` | syntax | One call is fine; only two statements next to each other are reported. |
| `prefer-object-destructuring-defaults` | syntax | A declaration and destructuring form with no call. |
| `prefer-object-iterable-methods` | scope | It depends on how the loop or callback body uses the key and value bindings. |
| `prefer-observer-apis` | unused-result | addEventListener() returns void, and the layout read is inside the listener body. |
| `prefer-optional-catch-binding` | syntax | A catch clause form. |
| `prefer-options-parameter` | syntax | It concerns the parameter list of a declaration. |
| `prefer-path2d` | unused-result | Path methods return void, and repetition depends on the surrounding control flow. |
| `prefer-private-class-fields` | style | A member naming convention. |
| `prefer-promise-static-methods` | syntax | Only the executor body tells it apart from other executors. |
| `prefer-promise-with-resolvers` | scope | It depends on assignments to outer variables inside the executor. |
| `prefer-queue-microtask` | unused-result | nextTick returns void, and the timer forms are reported only when the handle is unused. |
| `prefer-regexp-escape` | value | It depends on the characters and flags of a regular expression; the helpers are third-party, not built-ins. |
| `prefer-regexp-exec` | value | The g flag is not part of the RegExp type. |
| `prefer-regexp-test` | syntax | Whether the call stands in a condition is its position in the code; the same call used as a value is allowed. |
| `prefer-response-static-json` | other | lib.dom declares the Response constructor as a var with an anonymous type, so no construct signature can be added. |
| `prefer-set-has` | scope | It depends on every use of the variable. |
| `prefer-set-methods` | syntax | Spread loses that the source was a Set, and the other forms depend on callback bodies or comparisons. |
| `prefer-set-size` | property | It reads .length of a spread array, and no call is involved that types could refuse. |
| `prefer-short-arrow-method` | syntax | A method declaration form. |
| `prefer-short-escape-sequences` | syntax | A literal's spelling. |
| `prefer-simple-condition-first` | syntax | Operand order around an operator. |
| `prefer-simple-sort-comparator` | syntax | It concerns the comparator's body. |
| `prefer-simplified-conditions` | syntax | Operators only. |
| `prefer-single-array-predicate` | syntax | Each call is fine alone; the operator joining them is reported. |
| `prefer-single-call` | syntax | Only the adjacency of statements is reported. |
| `prefer-single-object-destructuring` | syntax | Declaration form and adjacency. |
| `prefer-smaller-scope` | scope | It follows where a variable is used. |
| `prefer-split-limit` | syntax | Only the following index access or destructuring pattern tells it apart from allowed uses of split(). |
| `prefer-string-match-all` | syntax | A loop form; exec() outside such a loop is allowed. |
| `prefer-string-pad-start-end` | syntax | The + operator drops any brand from repeat(). |
| `prefer-string-raw` | syntax | A literal's spelling. |
| `prefer-string-repeat` | syntax | A literal's spelling with no call. |
| `prefer-string-starts-ends-with` | syntax | The report is a comparison with an operator or the content of a regular expression; indexOf() and slice() alone are accepted. |
| `prefer-structured-clone` | other | JSON.parse() returned any, which accepts the refused type, and _.cloneDeep() is a third-party function; only a result typed as something other than any would fail. |
| `prefer-switch` | syntax | It is control flow. |
| `prefer-ternary` | syntax | It is a statement form. |
| `prefer-toggle-attribute` | syntax | Each call alone is accepted; only the surrounding if or ternary is reported. |
| `prefer-top-level-await` | module | It depends on the call standing at the top level of a module. |
| `prefer-type-error` | syntax | new Error() is accepted except inside such an if block. |
| `prefer-type-literal-last` | syntax | Types do not see the order in which a union is written. |
| `prefer-unary-minus` | syntax | It is an operator. |
| `prefer-unicode-code-point-escapes` | syntax | It is a literal's spelling. |
| `prefer-url-can-parse` | syntax | new URL() is accepted except inside that try/catch shape. |
| `prefer-while-loop-condition` | syntax | It is a loop form. |
| `relative-url-style` | other | lib.dom declares URL's constructor as an inline type of var URL, so no signature can be added (TS2403; an interface URLConstructor has no effect); CSS, HTML and Markdown targets are outside TypeScript. |
| `require-css-escape` | false-positives | Three attempts could not tell CSS.escape(id) from a raw string: the good example [data-id="${CSS.escape(id)}"] stays reported. |
| `require-frontmatter-fields` | non-ts | It checks YAML in Markdown files. |
| `require-module-attributes` | module | It is an import and export form. |
| `require-module-specifiers` | module | It is an import and export form. |
| `require-passive-events` | unused-result | addEventListener() returns void. |
| `require-post-message-target-origin` | unused-result | postMessage() returns void. |
| `require-spread-parentheses` | style | It is about parentheses. |
| `require-text-decoder-streaming` | scope | The report depends on where the decoded chunk came from; other decode() calls on the same type are accepted. |
| `single-line-block-comment-style` | style | It is about comments. |
| `string-content` | value | It searches the content of any string with patterns from the options and does nothing by default. |
| `switch-case-braces` | syntax | It is a statement form. |
| `switch-case-break-position` | syntax | It is a statement's position. |
| `template-indent` | style | It is formatting. |
| `try-complexity` | syntax | It counts control flow. |

## Ruled out by the hand check

These rules are measured with their strict declaration, because the wider one refuses ordinary code.

- `no-unnecessary-fetch-options`: it refuses a stand-in for fetch in a test, such as `globalThis.fetch = async () => new Response()`

## All declarations at once

Every number above is measured with one declaration file alone. With all of them in one
program (helper types such as `IsAny` written once), every statement of every probe file
was compiled again. 91 statements change:

- 62 are refused in addition, and rightly: another rule of the study reports them.
- 6 are refused in addition although no rule reports them (listed below).
- 10 reported statements are no longer refused: another declaration changes the same method and its signature is taken first (listed below). A generator has to write one signature per method; that is not built.
- 13 allowed statements are no longer refused.

| Rule | File | Statement | Refused by |
| :-- | :-- | :-- | :-- |
| `no-selector-as-dom-name` | near2.ts | `const fake: Pick<Document, 'getElementById'> = { getElementById: (id: string) => null };` | prefer-query-selector |
| `prefer-prototype-methods` | near2.ts | `const c: number[] = Array.prototype.slice.call(bar);` | prefer-reflect-apply, require-array-join-separator, prefer-array-flat |
| `prefer-uint8array-hex` | bad.ts | `const hex = Array.prototype.map.call(bytes, byte => `0${byte.toString(16)}`.slice(-2)).join('');` | no-array-method-this-argument, prefer-reflect-apply |
| `prefer-uint8array-hex` | bad-used.ts | `const e: string = Array.prototype.map.call(bytes, byte => `0${byte.toString(16)}`.slice(-2)).join('');` | no-array-method-this-argument, prefer-reflect-apply |
| `prefer-uint8array-hex` | near.ts | `const copy: Uint8Array = new Uint8Array(parsed);` | prefer-number-properties |
| `text-encoding-identifier-case` | near.ts | `const hex: string = read('hex');` | prefer-uint8array-hex |

| Rule | Lost catch | Displaced by |
| :-- | :-- | :-- |
| `no-array-sort` | `const sorted: number[] = [...array].sort((a, b) => a - b);` | require-array-sort-compare |
| `no-confusing-array-splice` | `const first: string[] = array.splice(index, 1, element);` | no-unnecessary-splice |
| `no-invalid-dom-token` | `const a: boolean = element.classList.toggle(' primary', isActive);` | no-selector-as-dom-name |
| `no-invalid-dom-token` | `const b: boolean = element.classList.replace('primary', 'active selected');` | no-selector-as-dom-name |
| `no-useless-coercion` | `const b: string = String('hello');` | prefer-url-href |
| `no-useless-coercion` | `const a: string = String(String(value));` | prefer-url-href |
| `prefer-await` | `const result: Promise<number> = promise.then(value => { return transform(value); });` | prefer-then-catch |
| `prefer-uint8array-base64` | `const c: Buffer = Buffer.from(base64, 'base64');` | prefer-uint8array-hex |
| `prefer-uint8array-base64` | `const d: string = buffer.toString('base64');` | prefer-uint8array-hex, text-encoding-identifier-case |
| `prefer-uint8array-base64` | `const g: Buffer = Buffer.from(base64url, 'base64url');` | prefer-uint8array-hex |


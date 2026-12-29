// Writes probe files. Each example starts with a "// #n" marker so errors can be counted per example.
const fs = require('fs');
const L = "/// <reference lib=\"es2023.array\" />\n";
function file(head, examples) {
  return head + 'export {};\n' + examples.map((e, i) => `// #${i + 1}\n${e}\n`).join('');
}
function rule(name, {head = '', bad, used, good, base, stubs}) {
  fs.mkdirSync(name, {recursive: true});
  if (bad) fs.writeFileSync(`${name}/bad.ts`, file(head, bad));
  if (used) fs.writeFileSync(`${name}/bad-used.ts`, file(head, used));
  if (good) fs.writeFileSync(`${name}/good.ts`, file(head, good));
  if (base) fs.writeFileSync(`${name}/base.d.ts`, base);
  if (stubs) fs.writeFileSync(`${name}/stubs.d.ts`, stubs);
}
const msg = (n, t) => `Refused<'unicorn/${n}: ${t}.'>`;
const block = s => `{\n${s}\n}`;

// accessor recursion: compiler check only
const obj = body => block(`const foo = {\n ${body}\n};`);
const cls = body => block(`class Foo {\n ${body}\n}`);
rule('no-accessor-recursion', {
  bad: [obj('get bar() { return this.bar; }'), cls('get bar() { return this.bar; }'),
    obj('set bar(value: string) { this.bar = value; }'), cls('set bar(value: string) { this.bar = value; }')],
  good: [obj('baz: 1,\n get bar() { return this.baz; }'), cls('baz = 1;\n get bar() { return this.baz; }'),
    obj('_bar: "",\n set bar(value: string) { this._bar = value; }'), cls('_bar = "";\n set bar(value: string) { this._bar = value; }')],
});

rule('no-accidental-bitwise-operator', {
  head: 'declare const object: {property: boolean};\ndeclare let options: object;\ndeclare let input: string;\ndeclare const flags: number, MASK: number, value: number;\n',
  bad: ['if (object & object.property) {\n}', 'options = options | {};', "input |= '';"],
  good: ['if (object && object.property) {\n}', 'options = options || {};', "input ||= '';", block('const masked = flags & MASK;\nconst truncated = value | 0;')],
});

{ const n = 'no-array-fill-with-reference-type';
  const m = msg(n, 'create each value with Array.from({ length }, () => value)');
  rule(n, {
    head: 'declare const array: unknown[];\n',
    bad: ['new Array(3).fill({});', block('const value = new Map();\narray.fill(value);')],
    used: ['{ const r: any[] = new Array(3).fill({}); }', block('const value = new Map();\nconst r: unknown[] = array.fill(value);')],
    good: ['Array.from({length: 3}, () => ({}));', 'array.fill(0);'],
    base: `interface Array<T> {\n  fill<V extends object>(value: V, start?: number, end?: number): ${m};\n}\n`,
  }); }

{ const n = 'no-array-from-fill';
  const m = msg(n, 'pass a map function, as in Array.from({ length }, (_, index) => value)');
  rule(n, {
    bad: ['Array.from({length: 3}).fill().map((_, index) => index);', 'Array.from({length: 3}).fill({});'],
    used: ['{ const r: number[] = Array.from({length: 3}).fill().map((_, index) => index); }', '{ const r: unknown[] = Array.from({length: 3}).fill({}); }'],
    good: ['Array.from({length: 3}, (_, index) => index);', 'Array.from({length: 3}, () => ({}));'],
    base: `interface ArrayConstructor {\n  from(arrayLike: {length: number; [Symbol.iterator]?: never; [index: number]: never}): unknown[] & {readonly fromLength: true};\n}\ninterface Array<T> {\n  fill(this: {readonly fromLength: true}, value?: unknown): ${m};\n}\n`,
  }); }

{ const n = 'no-array-front-mutation';
  const m = msg(n, 'iterate, keep an index cursor or use a queue');
  rule(n, {
    head: "import Queue from 'yocto-queue';\ndeclare const array: number[];\ndeclare const item: number;\ndeclare function process(x: number): void;\n",
    bad: ['array.shift();', 'array.unshift(item);'],
    used: ['{ const r: number | undefined = array.shift(); }', '{ const r: number = array.unshift(item); }'],
    good: ['for (const item of array) {\n process(item);\n}', block('const queue = new Queue();\nqueue.enqueue(item);\nqueue.dequeue();')],
    stubs: "declare module 'yocto-queue' { export default class Queue<T = number> { enqueue(x: T): void; dequeue(): T | undefined; } }\n",
    base: `interface Array<T> {\n  shift(): ${m};\n  unshift(...items: T[]): ${m};\n}\n`,
  }); }

{ const n = 'no-array-method-this-argument';
  const m = msg(n, 'drop thisArg, use the variable directly or callback.bind(thisArg)');
  const simple = ['every', 'filter', 'find', 'findIndex', 'findLast', 'findLastIndex', 'forEach', 'map', 'some', 'flatMap'];
  const sig = k => `  ${k}(callback: (value: T, index: number, array: T[]) => unknown, thisArg: unknown): ${m};\n`;
  rule(n, {
    head: 'type Baz = {unicorn(element: number): number};\ndeclare const baz: Baz;\ndeclare const bar: number[];\ndeclare function isUnicorn(element: number): boolean;\n',
    bad: ['{ const foo = bar.find(element => isUnicorn(element), baz); }', '{ const foo = bar.map(function (this: Baz, element) {\n return this.unicorn(element);\n}, baz); }'],
    used: ['{ const foo: number | undefined = bar.find(element => isUnicorn(element), baz); }', '{ const foo: number[] = bar.map(function (this: Baz, element) {\n return this.unicorn(element);\n}, baz); }'],
    good: ['{ const foo = bar.find(element => isUnicorn(element)); }', '{ const foo = bar.map(element => {\n return baz.unicorn(element);\n}); }', '{ const foo = bar.map(function (this: Baz, element: number) {\n return this.unicorn(element);\n}.bind(baz)); }'],
    base: `interface Array<T> {\n${simple.map(sig).join('')}}\ninterface ReadonlyArray<T> {\n${simple.map(sig).join('')}}\ninterface ArrayConstructor {\n  from(items: Iterable<unknown> | ArrayLike<unknown>, mapfn: (value: any, index: number) => unknown, thisArg: unknown): ${m};\n}\n`,
  }); }

{ const n = 'no-array-reduce';
  const m = msg(n, 'use a for…of loop, map() or filter()');
  const head = 'declare const array: number[];\ndeclare const initialValue: number;\ndeclare function reducer(a: number, b: number, i?: number, all?: number[]): number;\n';
  rule(n, {
    head,
    bad: ['array.reduce(reducer);', 'array.reduce(reducer, initialValue);', '[].reduce.apply(array, [reducer, initialValue]);', 'array.reduceRight(reducer, initialValue);', '[].reduce.call(array, reducer);', 'Array.prototype.reduce.call(array, reducer);'],
    good: [block('let result = initialValue;\nfor (const [index, element] of array.entries()) {\n result = reducer(result, element, index, array);\n}'), 'array.reduce((total, value) => total + value);', block('let result = initialValue;\nfor (let index = array.length - 1; index >= 0; index--) {\n const element = array[index]!;\n result = reducer(result, element, index, array);\n}')],
    base: `interface Array<T> {\n  reduce(...args: any[]): ${m};\n  reduceRight(...args: any[]): ${m};\n}\n`,
  }); }

{ const n = 'no-array-reverse';
  rule(n, {
    head: L + 'declare const array: number[];\n',
    bad: ['{ const reversed = [...array].reverse(); }'],
    used: ['{ const reversed: number[] = [...array].reverse(); }'],
    good: ['{ const reversed = [...array].toReversed(); }'],
    base: `interface Array<T> {\n  reverse(): ${msg(n, 'use toReversed()')};\n}\n`,
  }); }

{ const n = 'no-array-sort';
  const m = msg(n, 'use toSorted()');
  rule(n, {
    head: L + 'declare const array: number[];\ndeclare const iterable: Set<number>;\n',
    bad: ['{ const sorted = [...array].sort(); }', '{ const sorted = [...iterable].sort(); }', '{ const sorted = [...array].sort((a, b) => a - b); }'],
    used: ['{ const sorted: number[] = [...array].sort(); }', '{ const sorted: number[] = [...iterable].sort(); }', '{ const sorted: number[] = [...array].sort((a, b) => a - b); }'],
    good: ['{ const sorted = array.toSorted(); }', '{ const sorted = [...iterable].toSorted(); }', '{ const sorted = array.toSorted((a, b) => a - b); }'],
    base: `interface Array<T> {\n  sort(compareFn?: (a: T, b: T) => number): ${m};\n}\n`,
  }); }

{ const n = 'no-array-sort-for-min-max';
  const m = msg(n, 'use Math.min() or Math.max()');
  rule(n, {
    head: L + 'declare const array: number[];\n',
    bad: ['{ const minimum = array.sort((a, b) => a - b)[0]; }', '{ const minimum = array.toSorted((a, b) => a - b).at(0); }', '{ const maximum = array.sort((a, b) => a - b).at(-1); }', '{ const maximum = array.toSorted((a, b) => b - a)[0]; }'],
    used: ['{ const minimum: number | undefined = array.sort((a, b) => a - b)[0]; }', '{ const minimum: number | undefined = array.toSorted((a, b) => a - b).at(0); }', '{ const maximum: number | undefined = array.sort((a, b) => a - b).at(-1); }', '{ const maximum: number | undefined = array.toSorted((a, b) => b - a)[0]; }'],
    good: ['{ const minimum = Math.min(...array); }', '{ const maximum = Math.max(...array); }', '{ const sorted = array.toSorted((a, b) => a - b); }', '{ const items: {value: number}[] = [];\nconst first = items.toSorted((a, b) => a.value - b.value)[0]; }'],
    base: `interface Array<T> {\n  sort(this: number[], compareFn: (a: number, b: number) => number): number[] & {readonly sorted: true};\n  toSorted(this: number[], compareFn: (a: number, b: number) => number): number[] & {readonly sorted: true};\n  at(this: {readonly sorted: true}, index: 0 | -1): ${m};\n}\n`,
  }); }

{ const n = 'no-async-iterator-callback';
  const m = msg(n, 'use a for…of loop and await inside it');
  const head = '/// <reference lib="es2025.iterator" />\ndeclare const values: {isAllowed: boolean}[];\ntype V = {isAllowed: boolean};\ndeclare function isAllowed(v: V): Promise<boolean>;\ndeclare function save(v: V): Promise<void>;\ndeclare function getChildren(v: V): V[];\ndeclare function transform(v: V): Promise<number>;\ndeclare function getAmount(v: V): Promise<number>;\n';
  const it = 'Iterator.from(values)';
  const inFn = s => `export async function f${s[0]}() {\n${s[1]}\n}`;
  const calls = [`filter(async value => isAllowed(value))`, `some(async value => isAllowed(value))`, `every(async value => isAllowed(value))`, `find(async value => isAllowed(value))`, `forEach(async value => {\n await save(value);\n})`, `flatMap(async value => getChildren(value))`];
  rule(n, {
    head,
    bad: calls.map(c => `${it}.${c};`),
    used: [`{ const r: IteratorObject<V> = ${it}.${calls[0]}; }`, `{ const r: boolean = ${it}.${calls[1]}; }`, `{ const r: boolean = ${it}.${calls[2]}; }`, `{ const r: V | undefined = ${it}.${calls[3]}; }`, `{ const r: IteratorObject<V> = ${it}.${calls[5]}; }`],
    good: [`${it}.filter(value => value.isAllowed);`, inFn([1, 'for (const value of values) {\n await save(value);\n}']), inFn([2, 'const allowedValues = [];\nfor (const value of values) {\n if (await isAllowed(value)) {\n  allowedValues.push(value);\n }\n}']), inFn([3, `const results = await Promise.all(\n ${it}.map(async value => transform(value))\n);`]), inFn([4, `const total = await ${it}.reduce(\n async (sum, value) => (await sum) + (await getAmount(value)),\n Promise.resolve(0)\n);`])],
    base: `/// <reference lib="es2025.iterator" />\ninterface IteratorObject<T, TReturn, TNext> {\n${['filter', 'some', 'every', 'find', 'forEach', 'flatMap'].map(k => `  ${k}<R extends PromiseLike<unknown>>(callback: (value: T, index: number) => R): ${m};\n`).join('')}}\n`,
  }); }

{ const n = 'no-async-promise-finally';
  const m = msg(n, 'pass a synchronous function to finally()');
  const head = 'declare const promise: Promise<void>;\ndeclare function cleanupSynchronously(): void;\ndeclare function logCleanupError(e: unknown): void;\n';
  rule(n, {
    head,
    bad: [block('async function cleanup() {}\npromise.finally(async () => {\n await cleanup();\n});'), block('async function cleanup() {}\npromise.finally(cleanup);')],
    used: [block('async function cleanup() {}\nconst r: Promise<void> = promise.finally(async () => {\n await cleanup();\n});'), block('async function cleanup() {}\nconst r: Promise<void> = promise.finally(cleanup);')],
    good: ['promise.finally(() => {\n cleanupSynchronously();\n});', block('function cleanup() {}\nconst r: Promise<void> = promise.finally(cleanup);'), block('async function cleanup() {}\nconst r: Promise<void> = promise.finally(() => {\n return cleanup().catch(error => {\n  logCleanupError(error);\n });\n});')],
    base: `interface Promise<T> {\n  finally(onfinally: () => PromiseLike<unknown>): ${m};\n}\n`,
  }); }

rule('no-boolean-sort-comparator', {
  head: L + 'declare const array: any[];\ndeclare const numbers: number[];\ndeclare const items: {score: number}[];\ndeclare const strings: string[];\n',
  bad: ['numbers.sort((a, b) => a > b);', 'items.sort((a, b) => a.score >= b.score);', 'strings.toSorted((a, b) => a === b);'],
  good: ['numbers.sort((a, b) => a - b);', 'items.sort((a, b) => a.score - b.score);', 'strings.toSorted((a, b) => a.localeCompare(b));', 'strings.sort((a, b) => a.localeCompare(b));'],
});

rule('no-chained-comparison', {
  head: 'declare const a: number, b: number, c: number;\n',
  bad: ['if (a < b < c) {}', 'if (a === b === c) {}'],
  good: ['if (a < b && b < c) {}', 'if (a === b && b === c) {}', 'if ((a > 0) === (b > 0)) {}'],
});

const mapDecl = 'const map = new Map();\n', setDecl = 'const set = new Set();\n';
rule('no-collection-bracket-access', {
  bad: [block(mapDecl + "map['foo'] = 'bar';"), block(mapDecl + "const value = map['foo'];"), block(mapDecl + "delete map['foo'];"), block(setDecl + "if (set['foo']) {}")],
  good: [block(mapDecl + "map.set('foo', 'bar');"), block(mapDecl + "const value = map.get('foo');"), block(mapDecl + "map.delete('foo');"), block(setDecl + "if (set.has('foo')) {}")],
});

{ const n = 'no-confusing-array-splice';
  const m = msg(n, 'assign array[index], use with(), or compute the insertion index first');
  const sigs = k => `  ${k}(start: number, deleteCount: 1, item: T): ${m};\n  ${k}(start: -1, deleteCount: 0, item: T): ${m};\n`;
  rule(n, {
    head: L + 'declare const array: number[];\ndeclare const index: number, element: number;\n',
    bad: ['array.splice(index, 1, element);', '{ const result = array.toSpliced(index, 1, element); }', 'array.splice(-1, 0, element);', '{ const result = array.toSpliced(-1, 0, element); }'],
    used: ['{ const r: number[] = array.splice(index, 1, element); }', '{ const result: number[] = array.toSpliced(index, 1, element); }', '{ const r: number[] = array.splice(-1, 0, element); }', '{ const result: number[] = array.toSpliced(-1, 0, element); }'],
    good: ['array[index] = element;', '{ const result = array.with(index, element); }', '{ const insertionIndex = Math.max(array.length - 1, 0);\narray.splice(insertionIndex, 0, element); }', '{ const insertionIndex = Math.max(array.length - 1, 0);\nconst result = array.toSpliced(insertionIndex, 0, element); }'],
    base: `/// <reference lib="es2023.array" />\ninterface Array<T> {\n${sigs('splice')}${sigs('toSpliced')}}\n`,
  }); }

{ const n = 'no-confusing-array-with';
  const m = msg(n, 'use a non-negative index inside the array, or [...array, value] to append');
  rule(n, {
    head: L + 'declare const array: number[];\ndeclare const value: number;\n',
    bad: ['{ const result = array.with(-1, value); }', '{ const result = array.with(array.length, value); }'],
    used: ['{ const result: number[] = array.with(-1, value); }', '{ const result: number[] = array.with(array.length, value); }'],
    good: ['{ const result = array.length === 0 ? array : array.with(array.length - 1, value); }', '{ const result = [...array, value]; }'],
    base: `/// <reference lib="es2023.array" />\ninterface Array<T> {\n  with<N extends number>(index: N & (\`\${N}\` extends \`-\${string}\` ? unknown : never), value: T): ${m};\n}\n`,
  }); }

{ const n = 'no-duplicate-set-values';
  const m = msg(n, 'list each value once');
  const d = 'declare const foo: {bar: string; baz: string};\n';
  rule(n, {
    head: d,
    bad: ["{ const set = new Set([\n 'foo',\n 'bar',\n 'foo',\n]); }", '{ const foo = 2;\nconst set = new Set([foo, 2]); }', '{ const set = new Set([foo.bar, foo.bar]); }'],
    used: ["{ const set: Set<string> = new Set([\n 'foo',\n 'bar',\n 'foo',\n]); }", '{ const foo = 2;\nconst set: Set<number> = new Set([foo, 2]); }', '{ const set: Set<string> = new Set([foo.bar, foo.bar]); }'],
    good: ["{ const set = new Set([\n 'foo',\n 'bar',\n]);\nset.add('x'); }", '{ const foo = 2;\nconst set = new Set([foo, 3]); }', '{ const set = new Set([foo.bar, foo.baz]); }'],
    base: `type IsLiteral<V> = V extends string ? (string extends V ? false : true) : V extends number ? (number extends V ? false : true) : false;\ntype IsUnion<V, W = V> = V extends unknown ? ([W] extends [V] ? false : true) : never;\ntype HasDuplicate<T extends readonly unknown[]> = T extends readonly [infer Head, ...infer Rest]\n  ? (IsLiteral<Head> extends true ? (IsUnion<Head> extends false ? (Extract<Rest[number], Head> extends never ? HasDuplicate<Rest> : true) : HasDuplicate<Rest>) : HasDuplicate<Rest>)\n  : false;\ninterface SetConstructor {\n  new <const T extends readonly unknown[]>(values: T & (HasDuplicate<T> extends true ? unknown : never)): ${m};\n}\n`,
  }); }

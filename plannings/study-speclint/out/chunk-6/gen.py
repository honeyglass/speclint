import os
P = {}
def p(name, bad, used, good, base, node=False):
    os.makedirs(name, exist_ok=True)
    for f, t in (('bad.ts', bad), ('bad-used.ts', used), ('good.ts', good), ('base.d.ts', base)):
        open(f'{name}/{f}', 'w').write(t)

H = '''declare const array: string[];
declare function isUnicorn(x: string): boolean;
export {};
'''
# prefer-array-find
p('prefer-array-find', H + '''{ const item = array.filter(x => isUnicorn(x))[0]; }
{ const item = array.filter(x => isUnicorn(x)).shift(); }
{ const [item] = array.filter(x => isUnicorn(x)); }
{ const item = array.filter(x => isUnicorn(x)).at(-1); }
{ const item = array.filter(x => isUnicorn(x)).pop(); }
{ const item = array.filter(x => isUnicorn(x)).slice(-1)[0]; }
''', H + '''{ const item: string | undefined = array.filter(x => isUnicorn(x))[0]; }
{ const item: string | undefined = array.filter(x => isUnicorn(x)).shift(); }
{ const [item]: string[] = array.filter(x => isUnicorn(x)); const used: string | undefined = item; }
{ const item: string | undefined = array.filter(x => isUnicorn(x)).at(-1); }
{ const item: string | undefined = array.filter(x => isUnicorn(x)).pop(); }
{ const item: string | undefined = array.filter(x => isUnicorn(x)).slice(-1)[0]; }
''', H + '''{ const item = array.find(x => isUnicorn(x)); }
{ const item = array.findLast(x => isUnicorn(x)); }
''', '''type FirstOrLast = Refused<'unicorn/prefer-array-find: use .find() or .findLast() instead of taking one element of .filter().'>;
type Filtered<T> = {
  readonly 0: FirstOrLast;
  shift(): FirstOrLast;
  pop(): FirstOrLast;
  at(index: 0 | -1): FirstOrLast;
  slice(start: -1): { readonly 0: FirstOrLast } & T[];
} & T[];
interface Array<T> {
  filter<S extends T>(predicate: (value: T, index: number, array: T[]) => value is S, thisArg?: any): Filtered<S>;
  filter(predicate: (value: T, index: number, array: T[]) => unknown, thisArg?: any): Filtered<T>;
}
''')

# prefer-array-flat
H = '''declare const array: string[][];
declare const _: { flatten<T>(a: T[][]): T[] };
declare const lodash: typeof _;
declare const underscore: typeof _;
export {};
'''
lines = ['array.flatMap(x => x)', 'array.reduce((a, b) => a.concat(b), [])', '[].concat(...array)', '[].concat.apply([], array)',
  'Array.prototype.concat.apply([], array)', 'Array.prototype.concat.call([], ...array)', '_.flatten(array)', 'lodash.flatten(array)', 'underscore.flatten(array)']
p('prefer-array-flat', H + ''.join(f'{{ const foo = {l}; }}\n' for l in lines),
  H + ''.join(f'{{ const foo: {"never[]" if l.startswith("[]") else "unknown[]" if False else "string[]"} = {l}; }}\n' for l in lines),
  H + '''{ const foo = array.reduce((a, b) => [...a, ...b], []); }
{ const foo = array.flat(); }
''', '''interface Array<T> {
  concat(this: never[], ...items: unknown[]): Refused<'unicorn/prefer-array-flat: use array.flat() instead of [].concat(...array).'>;
}
''')

# prefer-array-flat-map
H = '''declare const bar: { name: string; alias: string; isUnicorn: boolean }[];
declare function unicorn(e: unknown): string[];
export {};
'''
p('prefer-array-flat-map', H + '''{ const foo = bar.map(element => unicorn(element)).flat(); }
{ const foo = bar.map(element => unicorn(element)).flat(1); }
{ const foo = bar
	.filter(element => element.isUnicorn)
	.flatMap(element => [element.name, element.alias]); }
''', H + '''{ const foo: string[] = bar.map(element => unicorn(element)).flat(); }
{ const foo: string[] = bar.map(element => unicorn(element)).flat(1); }
{ const foo: string[] = bar
	.filter(element => element.isUnicorn)
	.flatMap(element => [element.name, element.alias]); }
''', H.replace('export {};', 'declare global { interface Array<T> { foo(): T[] } }\nexport {};') + '''{ const foo = bar.flatMap(element => unicorn(element)); }
{ const foo = bar.flatMap(element => element.isUnicorn ? [element.name, element.alias] : []); }
{ const foo = bar.map(element => unicorn(element)).flat(2); }
{ const foo = bar.map(element => unicorn(element)).foo().flat(); }
{ const foo = bar.flat().map(element => unicorn(element)); }
''', '''type MapFlat = Refused<'unicorn/prefer-array-flat-map: use .flatMap() instead of .map().flat().'>;
type Mapped<U> = { flat(depth?: 1): MapFlat } & U[];
type Filtered<T> = {
  flatMap<U>(callback: (value: T, index: number, array: T[]) => U | readonly U[]): Refused<'unicorn/prefer-array-flat-map: use one .flatMap() that returns [] to skip, instead of .filter().flatMap().'>;
} & T[];
interface Array<T> {
  map<U>(callback: (value: T, index: number, array: T[]) => U, thisArg?: any): Mapped<U>;
  filter<S extends T>(predicate: (value: T, index: number, array: T[]) => value is S, thisArg?: any): Filtered<S>;
  filter(predicate: (value: T, index: number, array: T[]) => unknown, thisArg?: any): Filtered<T>;
}
''')

# prefer-array-from-map
H = '''declare const bar: Array<{ id: number }>;
export {};
'''
p('prefer-array-from-map', H + '''{ const foo = Array.from(bar).map(element => element.id); }
{ const foo = Array.from(bar).map((element, index) => `${index}:${element}`); }
{ const foo = [];
for (const element of bar) {
	foo.push(element.id);
} }
{ const foo = [];
for (const [index, element] of bar.entries()) {
	foo.push(`${index}:${element}`);
} }
''', H + '''{ const foo: number[] = Array.from(bar).map(element => element.id); }
{ const foo: string[] = Array.from(bar).map((element, index) => `${index}:${element}`); }
{ const foo = [];
for (const element of bar) {
	const n: number = foo.push(element.id);
} }
{ const foo = [];
for (const [index, element] of bar.entries()) {
	const n: number = foo.push(`${index}:${element}`);
} }
''', H + '''{ const foo = Array.from(bar, element => element.id); }
{ const foo = Array.from(bar, (element, index) => `${index}:${element}`); }
{ const foo = Array.from(bar, element => element.id); }
{ const foo = Array.from(bar.entries(), ([index, element]) => `${index}:${element}`); }
{ const foo = Array.from(bar).map((element, index, array) => {
	return array.includes(element);
}); }
{ const foo = [];
for (const element of bar) {
	foo.push(element);
} }
''', '''type FromMapped<T> = {
  map<U>(callback: (value: T, index: number) => U): Refused<'unicorn/prefer-array-from-map: pass the function to Array.from(items, mapFunction) instead of calling .map().'>;
} & T[];
interface ArrayConstructor {
  from<T>(items: Iterable<T> | ArrayLike<T>): FromMapped<T>;
}
''')

# prefer-array-from-range
H = '''declare const length: number;
declare const count: number;
export {};
'''
p('prefer-array-from-range', H + '''{ const indexes = [...Array(length).keys()]; }
{ const indexes = Array.from(Array(count + 1).keys()); }
''', H + '''{ const indexes: number[] = [...Array(length).keys()]; }
{ const indexes: number[] = Array.from(Array(count + 1).keys()); }
''', H + '''{ const indexes = Array.from({length}, (_, index) => index); }
{ const indexes = Array.from({length: count + 1}, (_, index) => index); }
for (const index of Array(length).keys()) {
	console.log(index);
}
''', '''type RangeKeys = ArrayIterator<number> & { readonly rangeKeys: true };
type Sized = { keys(): RangeKeys } & any[];
interface ArrayConstructor {
  (arrayLength: number): Sized;
  new (arrayLength: number): Sized;
  from(items: RangeKeys): Refused<'unicorn/prefer-array-from-range: use Array.from({length}, (_, index) => index).'>;
}
''')

# prefer-array-last-methods
H = '''declare const array: number[];
declare function isUnicorn(x: number): boolean;
declare function reducer(a: string, b: number): string;
declare const initialValue: string;
export {};
'''
p('prefer-array-last-methods', H + '''{ const result = array.reverse().find(isUnicorn); }
{ const result = array.toReversed().reduce(reducer, initialValue); }
''', H + '''{ const result: number | undefined = array.reverse().find(isUnicorn); }
{ const result: string = array.toReversed().reduce(reducer, initialValue); }
''', H + '''{ const result = array.findLast(isUnicorn); }
{ const result = array.reduceRight(reducer, initialValue); }
''', '''type Last = Refused<'unicorn/prefer-array-last-methods: use findLast(), findLastIndex(), lastIndexOf() or reduceRight() instead of reversing first.'>;
type Reversed<T> = {
  find(predicate: (value: T, index: number, array: T[]) => unknown): Last;
  findIndex(predicate: (value: T, index: number, array: T[]) => unknown): Last;
  indexOf(value: T, from?: number): Last;
  reduce<U>(callback: (previous: U, value: T, index: number, array: T[]) => U, initial: U): Last;
  reduce(callback: (previous: T, value: T, index: number, array: T[]) => T, initial?: T): Last;
} & T[];
interface Array<T> {
  reverse(): Reversed<T>;
  toReversed(): Reversed<T>;
}
''')

# prefer-array-slice
H = '''declare const array: string[];
declare const index: number;
declare const deleteCount: number;
export {};
'''
p('prefer-array-slice', H + '''{ const foo = process.argv.splice(2)[0]; }
{ const foo = array.splice(index).at(0); }
''', H + '''{ const foo: string | undefined = process.argv.splice(2)[0]; }
{ const foo: string | undefined = array.splice(index).at(0); }
''', H + '''{ const foo = process.argv.slice(2)[0]; }
{ const foo = array.slice(index).at(0); }
array.splice(index);
array.splice(index, deleteCount)[0];
''', '''type ReadSplice = Refused<'unicorn/prefer-array-slice: use .slice() instead of .splice() to read elements.'>;
type Spliced<T> = { readonly 0: ReadSplice; at(index: number): ReadSplice } & T[];
interface Array<T> {
  splice(start: number): Spliced<T>;
}
''')

# prefer-array-some
H = '''declare const array: number[];
declare function isUnicorn(x: number): boolean;
declare const unicorns: { isRainbow: boolean }[];
declare const bar: string, baz: string;
export {};
'''
F = 'array.find(element => isUnicorn(element))'
L = 'array.findLast(element => isUnicorn(element))'
def some(boolcall):
    return H + f'''{{ const hasUnicorn = array.filter(element => isUnicorn(element)).length > 0; }}
{{ const hasUnicorn = array.filter(element => isUnicorn(element)).length !== 0; }}
{{ const hasUnicorn = {F} !== undefined; }}
{{ const hasUnicorn = {F} != null; }}
if ({F}) {{
	// …
}}
{{ const found = array.find(item => item > 2);
{boolcall} }}
{{ const foo = unicorns.find(unicorn => unicorn.isRainbow) ? bar : baz; }}
{{ const hasUnicorn = {L} !== undefined; }}
{{ const hasUnicorn = {L} != null; }}
{{ const hasUnicorn = array.findIndex(element => isUnicorn(element)) !== -1; }}
{{ const hasUnicorn = array.findLastIndex(element => isUnicorn(element)) !== -1; }}
{{ const foo = unicorns.findLast(unicorn => unicorn.isRainbow) ? bar : baz; }}
'''
used = some('const b: boolean = Boolean(found);').replace('const hasUnicorn =', 'const hasUnicorn: boolean =').replace('const foo =', 'const foo: string =')
p('prefer-array-some', some('Boolean(found);'), used, H + f'''{{ const hasUnicorn = array.some(element => isUnicorn(element)); }}
if (array.some(element => isUnicorn(element))) {{
}}
{{ const found = array.some(item => item > 2);
Boolean(found); }}
{{ const foo = unicorns.some(unicorn => unicorn.isRainbow) ? bar : baz; }}
''', '''type Found = { readonly foundBrand?: true };
interface Array<T> {
  find(predicate: (value: T, index: number, obj: T[]) => unknown, thisArg?: any): (T & Found) | undefined;
}
interface BooleanConstructor {
  <T>(value: (T & { readonly foundBrand?: true }) | undefined): Refused<'unicorn/prefer-array-some: use .some() instead of Boolean(array.find()).'>;
}
''')

# prefer-at
H = '''declare const array: string[];
declare const string: string;
declare const index: number;
declare const elements: NodeListOf<HTMLDivElement>;
declare const lodash: { last<T>(a: T[]): T | undefined };
export {};
'''
ex = [('string | undefined','array[array.length - 1]'), ('string | undefined','array.slice(-1)[0]'), ('string | undefined','array.slice(-1).pop()'),
 ('string | undefined','array.slice(-1).shift()'), ('string | undefined','lodash.last(array)'), ('string | undefined','array[array.length - 5]'),
 ('string','string.charAt(string.length - 5)'), ('string','string.substring(index, index + 1)'), ('HTMLDivElement | undefined','Array.from(elements).slice(-1)[0]')]
p('prefer-at', H + ''.join(f'{{ const {"lastElement" if "elements" in e else "foo"} = {e}; }}\n' for _, e in ex),
 H + ''.join(f'{{ const foo: {t} = {e}; }}\n' for t, e in ex),
 H + '''declare const foo2: string;
declare const element: Element;
{ const foo = array.at(-1); }
{ const foo = array.at(-5); }
{ const foo = string.at(-5); }
{ const foo = string.at(index); }
{ const foo = array[100]; }
{ const foo = array.at(array.length - 1); }
array[array.length - 1] = foo2;
function foo() {
	return arguments[arguments.length - 1];
}
{ const foo = element.children[element.children.length - 1]; }
{ const elements = document.querySelectorAll('div');
const lastElement = elements[elements.length - 1]; }
{ const lastElement = Array.from(elements).at(-1); }
''', '''type Negative = Refused<'unicorn/prefer-at: use .at(-1) instead of .slice(-1).'>;
type LastSlice<T> = { readonly 0: Negative; pop(): Negative; shift(): Negative } & T[];
interface Array<T> {
  slice(start: -1): LastSlice<T>;
}
''')

# prefer-await
H = '''declare const promise: Promise<string>;
declare function transform(v: string): number;
declare function handleError(e: unknown): void;
declare function cleanup(): void;
export {};
'''
p('prefer-await', H + '''async function run(promise: Promise<string>) {
	return promise.then(value => {
		return transform(value);
	});
}
promise.catch(handleError);
promise.finally(cleanup);
''', H + '''async function run(promise: Promise<string>) {
	const r: Promise<number> = promise.then(value => {
		return transform(value);
	});
}
const c: Promise<string | void> = promise.catch(handleError);
const f: Promise<string> = promise.finally(cleanup);
''', H.replace('declare function transform', 'declare function alert(m: string): void;\ndeclare const source: Promise<{ prepare(): void }>;\ndeclare function transform') + '''async function run(promise: Promise<string>) {
	const value = await promise;
	return transform(value);
}
(async () => {
	const value = await promise;
	alert(value);
})();
void (async () => {
	try {
		await promise;
	} catch (error) {
		await handleError(error);
	}
})();
async function a() { try {
	await promise;
} catch (error) {
	await handleError(error);
} }
void promise.catch(handleError);
class Loader {
	asset;
	constructor(source: Promise<{ prepare(): void }>) {
		this.asset = (async () => {
			const raw = await source;
			raw.prepare();
			return raw;
		})();
	}
}
async function b() { try {
	await promise;
} finally {
	await cleanup();
} }
async function typed(p: PromiseLike<number>): Promise<number> { const n: number = await p; const all: [string, number] = await Promise.all([promise, p]); return n; }
''', '''type Chain = Refused<'unicorn/prefer-await: use await (with try/catch/finally) instead of .then(), .catch() and .finally().'>;
interface Promise<T> {
  then<A = T, B = never>(onfulfilled?: ((value: T) => A | PromiseLike<A>) | null, onrejected?: ((reason: any) => B | PromiseLike<B>) | null): Chain;
  catch<B = never>(onrejected?: ((reason: any) => B | PromiseLike<B>) | null): Chain;
  finally(onfinally?: (() => void) | null): Chain;
}
interface PromiseLike<T> {
  then<A = T, B = never>(onfulfilled?: ((value: T) => A | PromiseLike<A>) | null, onrejected?: ((reason: any) => B | PromiseLike<B>) | null): Chain;
}
''')

# prefer-bigint-literals
H = '''declare function getSomeNumber(): number;
export {};
'''
ex = ["BigInt(1)", "BigInt('9007199254740991')", "BigInt('0xFF')"]
p('prefer-bigint-literals', H + ''.join(f'{{ const bigint = {e}; }}\n' for e in ex), H + ''.join(f'{{ const bigint: bigint = {e}; }}\n' for e in ex),
 H + '''{ const bigint = 1n; }
{ const large = 9007199254740991n; }
{ const hex = 0xFFn; }
{ const computed = BigInt(getSomeNumber()); }
{ const astronomicalNumber = 999999999999999999999999n; }
''', '''type Literal = Refused<'unicorn/prefer-bigint-literals: write the literal, such as 1n, instead of BigInt(1).'>;
interface BigIntConstructor {
  <T extends number>(value: number extends T ? never : T): Literal;
  <T extends string>(value: string extends T ? never : T): Literal;
}
''')

# prefer-code-point
H = 'export {};\n'
p('prefer-code-point', H + '''{ const unicorn = '🦄'.charCodeAt(0).toString(16); }
String.fromCharCode(0x1f984);
{ const emoji = String.fromCharCode(0x1f60a); }
''', H + '''{ const unicorn: number = '🦄'.charCodeAt(0); }
{ const s: string = String.fromCharCode(0x1f984); }
{ const emoji: string = String.fromCharCode(0x1f60a); }
''', H + '''{ const unicorn = '🦄'.codePointAt(0)!.toString(16); }
String.fromCodePoint(0x1f984);
{ const emoji = String.fromCodePoint(0x1f60a); }
''', '''interface String {
  charCodeAt(index: number): Refused<'unicorn/prefer-code-point: use .codePointAt() instead of .charCodeAt().'>;
}
interface StringConstructor {
  fromCharCode(...codes: number[]): Refused<'unicorn/prefer-code-point: use String.fromCodePoint() instead of String.fromCharCode().'>;
}
''')

# prefer-date-now
H = 'export {};\n'
ex = ['new Date().getTime()', 'new Date().valueOf()', '+new Date', 'Number(new Date())', 'new Date() * 2']
p('prefer-date-now', H + ''.join(f'{{ const foo = {e}; }}\n' for e in ex), H + ''.join(f'{{ const foo: number = {e}; }}\n' for e in ex),
 H + '''{ const foo = Date.now(); }
{ const foo = Date.now() * 2; }
''', '''type Now = Refused<'unicorn/prefer-date-now: use Date.now().'>;
type NewDate = { getTime(): Now; valueOf(): Now; readonly newDate: true } & Date;
interface DateConstructor {
  new (): NewDate;
}
interface NumberConstructor {
  (value: Date & { readonly newDate: true }): Now;
}
''')

# prefer-direct-iteration
ex = ['''const map = new Map();
for (const entry of map.entries()) {}''', '''const array = [1, 2, 3];
const values = [...array.values()];''', '''const map = new Map();
const copy = new Map(map.entries());''']
bad = 'export {};\n' + ''.join('{ %s }\n' % e for e in ex)
p('prefer-direct-iteration', bad, bad, '''declare function getCollection(): { values(): Iterable<string> };
declare const collection: { values(): Iterable<string> };
export {};
{ const map = new Map();
for (const entry of map) {} }
{ const array = [1, 2, 3];
const values = [...array]; }
{ const map = new Map();
const copy = new Map(map); }
{ const array = [1, 2, 3];
for (const entry of array.entries()) {} }
for (const item of collection.values()) {}
{ const map = new Map<string, number>(); const next = map.entries().next(); const v: number[] = [...map.values()]; }
''', '''type Direct = Refused<'unicorn/prefer-direct-iteration: iterate the collection itself instead of calling its default iterator method.'>;
type NotIterable<I> = { [Symbol.iterator](): Direct } & I;
interface Map<K, V> { entries(): NotIterable<MapIterator<[K, V]>>; }
interface Set<T> { values(): NotIterable<SetIterator<T>>; keys(): NotIterable<SetIterator<T>>; }
interface Array<T> { values(): NotIterable<ArrayIterator<T>>; }
interface FormData { entries(): NotIterable<FormDataIterator<[string, FormDataEntryValue]>>; }
interface URLSearchParams { entries(): NotIterable<URLSearchParamsIterator<[string, string]>>; }
''')

# prefer-dom-node-append
H = '''declare const element: Element, child: Element, parent: Element, child1: Element, child2: Element, child3: Element, container: Element, divElement: HTMLDivElement;
export {};
'''
calls = ['element.appendChild(child)', 'parent.appendChild(child1)', 'parent.appendChild(child2)', 'parent.appendChild(child3)', 'container.appendChild(divElement)']
p('prefer-dom-node-append', H + ''.join(c + ';\n' for c in calls), H + ''.join(f'{{ const n: Node = {c}; }}\n' for c in calls),
 H + '''element.append(child);
parent.append(child1, child2, child3);
container.append(divElement, 'Some text content');
''', '''interface Node {
  appendChild<T extends Node>(node: T): Refused<'unicorn/prefer-dom-node-append: use .append() instead of .appendChild().'>;
}
''')

# prefer-dom-node-remove
H = 'export {};\n'
E = 'declare const element: Element & { readonly parentNode: ParentNode };\n'
B = 'declare const button: HTMLElement & { readonly parentNode: ParentNode };\n'
M = 'interface Modal extends HTMLElement { readonly parentNode: ParentNode }\n'
p('prefer-dom-node-remove', H + f'''{{ {E}element.parentNode.removeChild(element); }}
{{ {B}button.parentNode.removeChild(button); }}
{M}class Modal {{
	close() {{
		this.parentNode.removeChild(this);
	}}
}}
''', H + f'''{{ {E}const n: Node = element.parentNode.removeChild(element); }}
{{ {B}const n: Node = button.parentNode.removeChild(button); }}
{M}class Modal {{
	close() {{
		const n: Node = this.parentNode.removeChild(this);
	}}
}}
''', H + f'''{{ {E}element.remove(); }}
{{ {B}button.remove(); }}
{M}class Modal {{
	close() {{
		this.remove();
	}}
}}
''', '''interface Node {
  removeChild<T extends Node>(child: T): Refused<'unicorn/prefer-dom-node-remove: use childNode.remove() instead of parentNode.removeChild(childNode).'>;
}
''')

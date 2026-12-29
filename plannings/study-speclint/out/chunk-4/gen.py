import os
P={}
def p(n,**f): P[n]=f

p('no-new-array', base='''interface ArrayConstructor {
  new <T = any>(): T[];
  new <T>(first: T, second: T, ...rest: T[]): T[];
  new <T = any>(arrayLength: number): Refused<'unicorn/no-new-array: write Array.from({ length }) instead of new Array(length).'>;
  new <T>(...items: T[]): Refused<'unicorn/no-new-array: write [item] or [...items] instead of new Array(…).'>;
}
''', bad='''const length = 10;
const array = new Array(length);
declare const onlyElement: string;
const array2 = new Array(onlyElement);
const items = ['foo', 'bar'];
const array3 = new Array(...items);
export { array, array2, array3 };
''', used='''const length = 10;
const array: any[] = new Array(length);
declare const onlyElement: string;
const array2: string[] = new Array(onlyElement);
const items = ['foo', 'bar'];
const array3: string[] = new Array(...items);
export { array, array2, array3 };
''', good='''declare const onlyElement: string;
const array = [onlyElement];
const items = ['foo', 'bar'];
const array2 = [...items];
export { array, array2 };
''')

p('no-new-buffer', base='''interface BufferConstructor {
  new (...args: any[]): Refused<'unicorn/no-new-buffer: use Buffer.from() for data or Buffer.alloc() for a size instead of new Buffer().'>;
}
''', bad='''const buffer = new Buffer('7468697320697320612074c3a97374', 'hex');
const buffer2 = new Buffer([0x62, 0x75, 0x66, 0x66, 0x65, 0x72]);
const buffer3 = new Buffer(10);
export { buffer, buffer2, buffer3 };
''', used='''const buffer: Buffer = new Buffer('7468697320697320612074c3a97374', 'hex');
const buffer2: Buffer = new Buffer([0x62, 0x75, 0x66, 0x66, 0x65, 0x72]);
const buffer3: Buffer = new Buffer(10);
export { buffer, buffer2, buffer3 };
''', good='''const buffer = Buffer.from('7468697320697320612074c3a97374', 'hex');
const buffer2 = Buffer.from([0x62, 0x75, 0x66, 0x66, 0x65, 0x72])
const buffer3 = Buffer.alloc(10);
export { buffer, buffer2, buffer3 };
''')

p('no-nonstandard-builtin-properties', base=None, bad='''declare const object: object;
declare const array: number[];
declare function callback(value: number): void;
Object.entires(object);
Math.NON_EXISTS_PROPERTY;
Promise.nonExistsMethod();
Array.prototype.customMethod = function () {};
'text'.length();
new Math.PI();
export {};
''', good='''declare const object: object;
declare const array: number[];
declare function callback(value: number): void;
declare const promises: Promise<number>[];
Object.entries(object);
Math.PI;
Promise.race(promises);
Array.prototype.map.call(array, callback);
'text'.length;
Math.PI;
export {};
''')

p('no-object-methods-with-collections', base='''type NotAny<T> = 0 extends 1 & T ? never : unknown;
interface ObjectConstructor {
  keys<T extends ReadonlyMap<unknown, unknown> | ReadonlySet<unknown>>(o: T & NotAny<T>): Refused<'unicorn/no-object-methods-with-collections: use Array.from(collection.keys()) instead of Object.keys().'>;
  values<T extends ReadonlyMap<unknown, unknown> | ReadonlySet<unknown>>(o: T & NotAny<T>): Refused<'unicorn/no-object-methods-with-collections: use Array.from(collection.values()) instead of Object.values().'>;
  entries<T extends ReadonlyMap<unknown, unknown> | ReadonlySet<unknown>>(o: T & NotAny<T>): Refused<'unicorn/no-object-methods-with-collections: use Array.from(collection.entries()) instead of Object.entries().'>;
}
''', bad='''const map = new Map([
	['a', 1],
	['b', 2],
]);
const set = new Set(['a', 'b']);
Object.keys(map);
Object.values(map);
Object.entries(set);
export {};
''', used='''const map = new Map([
	['a', 1],
	['b', 2],
]);
const set = new Set(['a', 'b']);
const a: string[] = Object.keys(map);
const b: unknown[] = Object.values(map);
const c: [string, unknown][] = Object.entries(set);
export { a, b, c };
''', good='''const map = new Map([
	['a', 1],
	['b', 2],
]);
const set = new Set(['a', 'b']);
Array.from(map.keys());
Array.from(map.values());
Array.from(set.entries());
export {};
''')

p('no-optional-chaining-on-undeclared-variable', base=None, bad='''iDontExist?.meNeither;
iDontExist?.();
iDontExist.meNeither?.();
export {};
''', good='''globalThis.iDontExist?.meNeither;
let iDontExist;
iDontExist?.();
globalThis.iDontExist?.meNeither?.();
export {};
''')

p('no-return-array-push', base='''interface Array<T> {
  push(): number;
  push(...items: T[]): Refused<'unicorn/no-return-array-push: call push() as its own statement, then read array.length.'>;
  unshift(): number;
  unshift(...items: T[]): Refused<'unicorn/no-return-array-push: call unshift() as its own statement, then read array.length.'>;
}
''', bad='''declare const items: string[];
declare const item: string;
declare const source: string[];
declare const target: string[];
function add(item: string) {
	return items.push(item);
}
const add2 = (item: string) => items.push(item);
const length = items.unshift(item);
source.forEach(item => target.push(item));
export { add, add2, length };
''', used='''declare const items: string[];
declare const item: string;
declare const source: string[];
declare const target: string[];
function add(item: string): number {
	return items.push(item);
}
const add2 = (item: string): number => items.push(item);
const length: number = items.unshift(item);
source.forEach((item): number => target.push(item));
export { add, add2, length };
''', good='''declare const items: string[];
declare const item: string;
declare const source: string[];
declare const target: string[];
function add(item: string) {
	items.push(item);
	return;
}
const add2 = (item: string) => {
	items.push(item);
};
items.unshift(item);
const length = items.length;
function getNextLength(item: string) {
	items.push(item);
	return items.length;
}
void items.push(item);
target.push(...source);
export { add, add2, length, getNextLength };
''')

sel=lambda api,kind,what: f"Refused<'unicorn/no-selector-as-dom-name: pass the raw {what} to {api}(), without \"{kind}\".'>"
p('no-selector-as-dom-name', base=f'''interface DOMTokenList {{
  add(token: `.${{string}}`): {sel('classList.add','.','class name')};
  remove(token: `.${{string}}`): {sel('classList.remove','.','class name')};
  contains(token: `.${{string}}`): {sel('classList.contains','.','class name')};
  toggle(token: `.${{string}}`, force?: boolean): {sel('classList.toggle','.','class name')};
  replace(token: `.${{string}}`, newToken: string): {sel('classList.replace','.','class name')};
}}
interface Document {{
  getElementsByClassName(classNames: `.${{string}}`): {sel('getElementsByClassName','.','class name')};
  getElementById(elementId: `#${{string}}`): {sel('getElementById','#','ID')};
}}
''', bad='''declare const element: HTMLElement;
element.classList.add('.active');
element.classList.remove('.hidden');
element.classList.contains('.selected');
element.classList.toggle('.expanded');
element.classList.replace('.old', '.new');
document.getElementsByClassName('.item');
document.getElementById('#app');
export {};
''', used='''declare const element: HTMLElement;
const a: boolean = element.classList.contains('.selected');
const b: boolean = element.classList.toggle('.expanded');
const c: boolean = element.classList.replace('.old', '.new');
const d: HTMLCollectionOf<Element> = document.getElementsByClassName('.item');
const e: HTMLElement | null = document.getElementById('#app');
export { a, b, c, d, e };
''', good='''declare const element: HTMLElement;
element.classList.add('active');
element.classList.remove('hidden');
element.classList.contains('selected');
element.classList.toggle('expanded');
element.classList.replace('old', 'new');
document.getElementsByClassName('item');
document.getElementById('app');
export {};
''')

m="'unicorn/no-single-promise-in-promise-methods: await the value itself, or use Promise.resolve(value).'"
p('no-single-promise-in-promise-methods', base=f'''interface RefusedSingle {{
  then(this: Refused<{m}>, onfulfilled: (value: never) => void): void;
  readonly refusal: Refused<{m}>;
}}
interface PromiseConstructor {{
  all<T>(values: readonly [T]): RefusedSingle;
  any<T>(values: readonly [T]): RefusedSingle;
  race<T>(values: readonly [T]): RefusedSingle;
}}
''', bad='''declare const promise: Promise<string>;
declare const nonPromise: number;
export async function a() { const foo = await Promise.all([promise]); }
export async function b() { const foo = await Promise.any([promise]); }
export async function c() { const foo = await Promise.race([promise]); }
export function d() { const promise = Promise.all([nonPromise]); }
''', used='''declare const promise: Promise<string>;
declare const nonPromise: number;
export async function a() { const foo: [string] = await Promise.all([promise]); }
export async function b() { const foo: string = await Promise.any([promise]); }
export async function c() { const foo: string = await Promise.race([promise]); }
export function d() { const promise: Promise<[number]> = Promise.all([nonPromise]); }
''', good='''declare const promise: Promise<string>;
declare const anotherPromise: Promise<string>;
declare const promises: Promise<string>[];
declare const nonPromise: number;
export async function a() { const foo = await promise; }
export function b() { const promise = Promise.resolve(nonPromise); }
export async function c() { const foo = await Promise.all(promises); }
export async function d() { const foo = await Promise.any([promise, anotherPromise]); }
export async function e() { const [{value: foo, reason: error}] = await Promise.allSettled([promise]) as any; }
''')

p('no-this-outside-of-class', base=None, bad='''function Foo(value: string) {
	this.value = value;
}
const foo = {
	method() {
		return this.value;
	}
};
Foo.prototype.method = function () {
	this.value();
};
class Bar {
	method() {
		function getValue() {
			return this.value;
		}
		return getValue();
	}
}
export { foo, Bar };
''', good='''class Foo {
	value: string;
	constructor(value: string) {
		this.value = value;
	}
	method() {
		return this.value;
	}
}
export class Bar {
	value = 1;
	method() {
		const getValue = () => this.value;
		return getValue();
	}
}
const foo = {
	method(this: Foo) {
		return this.value;
	}
};
export { Foo, foo };
''')

p('no-undeclared-class-members', base=None, bad='''export class Foo {
	getName() {
		return this.name;
	}
}
export class Bar {
	callName() {
		this.name();
	}
}
''', good='''export class Foo {
	name: string | undefined;
	getName() {
		return this.name;
	}
}
export class Bar {
	name() {}
	callName() {
		this.name();
	}
}
export class Baz {
	constructor(name: string) {
		this.name = name;
	}
	getName() {
		return this.name;
	}
}
''')

p('no-unnecessary-array-flat-depth', base='''interface Array<T> {
  flat<A>(this: A, depth: 1): Refused<'unicorn/no-unnecessary-array-flat-depth: call flat() without a depth; 1 is the default.'>;
}
''', bad='''const nested = [1, [2, 3], [4, [5]]];
nested.flat(1);
const rows = [[1, 2], [3, 4]];
rows.flat(1);
declare const array: number[][] | undefined;
array?.flat(1);
export {};
''', used='''const nested = [1, [2, 3], [4, [5]]];
const a: (number | (number | number[])[] | number[])[] | unknown[] = nested.flat(1);
const rows = [[1, 2], [3, 4]];
const b: number[] = rows.flat(1);
declare const array: number[][] | undefined;
const c: number[] | undefined = array?.flat(1);
export { a, b, c };
''', good='''const nested = [1, [2, 3], [4, [5]]];
const a: unknown[] = nested.flat();
const rows = [[1, 2], [3, 4]];
const b: number[] = rows.flat();
const deeplyNested = [1, [2, [3, [4]]]];
const c: unknown[] = deeplyNested.flat(2);
declare const array: number[][] | undefined;
const d: number[] | undefined = array?.flat();
export { a, b, c, d };
''')

head='''interface Value { id: number; active: boolean; children: Value[] }
declare const array: Value[];
declare const condition: boolean;
declare const value: string;
'''
p('no-unnecessary-array-flat-map', base='''type Wrapped<R> = Extract<R, readonly [unknown]> extends never ? false
  : Extract<R, readonly [unknown]>[0] extends readonly unknown[] ? false : true;
interface Array<T> {
  flatMap<R extends readonly unknown[] | []>(callback: (value: T, index: number, array: T[]) => R):
    Wrapped<R> extends true
      ? Refused<'unicorn/no-unnecessary-array-flat-map: use map() or filter().map() instead of wrapping the item for flatMap().'>
      : R[number][];
}
''', bad=head+'''const ids = array.flatMap(value => [value.id]);
const ids2 = array.filter(value => value.active).flatMap(value => [value.id]);
const active = array.flatMap(value => value.active ? [value] : []);
const ids3 = array.flatMap(value => value.active ? [value.id] : []);
const values = array.flatMap(() => Math.random() ? [1] : [2, 3]);
array.flatMap(() => condition ? [value] : []);
export { ids, ids2, active, ids3, values };
''', used=head+'''const ids: number[] = array.flatMap(value => [value.id]);
const ids2: number[] = array.filter(value => value.active).flatMap(value => [value.id]);
const active: Value[] = array.flatMap(value => value.active ? [value] : []);
const ids3: number[] = array.flatMap(value => value.active ? [value.id] : []);
const values: number[] = array.flatMap(() => Math.random() ? [1] : [2, 3]);
const strings: string[] = array.flatMap(() => condition ? [value] : []);
export { ids, ids2, active, ids3, values, strings };
''', good=head+'''const a: number[] = array.map(value => value.id);
const b: number[] = array.filter(value => value.active).map(value => value.id);
const c: Value[] = array.filter(value => value.active);
const d: number[] = array.filter(value => value.active).map(value => value.id);
const e: Value[] = array.flatMap(value => value.children);
const f: (Value | number)[] = array.flatMap(value => [value, value.id * 2]);
const g: number[] = array.flatMap(() => Math.random() ? 1 : [2, 3]);
const h: string[] = array.flatMap(() => condition ? value : []);
export { a, b, c, d, e, f, g, h };
''')

m="'unicorn/no-unnecessary-fetch-options: leave out the option that equals the default.'"
p('no-unnecessary-fetch-options', base=f'''interface RefusedFetch {{
  then(this: Refused<{m}>, onfulfilled: (value: never) => void): void;
  readonly refusal: Refused<{m}>;
}}
declare function fetch(input: string | URL, init: Record<string, never>): RefusedFetch;
declare function fetch(input: string | URL, init: RequestInit & {{ method: 'GET' }}): RefusedFetch;
declare function fetch(input: string | URL, init: RequestInit & {{ credentials: 'same-origin' }}): RefusedFetch;
declare function fetch(input: string | URL, init: RequestInit & {{ signal: undefined }}): RefusedFetch;
''', bad='''declare const url: string;
export async function a() { await fetch('/', {}); }
export async function b() { await fetch('/', {method: 'GET'}); }
export async function c() { await fetch('/', {credentials: 'same-origin'}); }
export async function d() { await fetch(url, {signal: undefined}); }
export function e() { new Request(url, {body: null}); }
''', used='''declare const url: string;
export async function a() { const r: Response = await fetch('/', {}); }
export async function b() { const r: Response = await fetch('/', {method: 'GET'}); }
export async function c() { const r: Response = await fetch('/', {credentials: 'same-origin'}); }
export async function d() { const r: Response = await fetch(url, {signal: undefined}); }
export function e() { const r: Request = new Request(url, {body: null}); }
''', good='''declare const url: string;
declare const request: Request;
export async function a() { await fetch('/'); }
export async function b() { await fetch('/'); }
export async function c() { await fetch('/'); }
export async function d() { await fetch(url); }
export function e() { new Request(url); }
export async function f() { await fetch(request, {method: 'GET'}); }
''')

for n,f in P.items():
    os.makedirs(n,exist_ok=True)
    for k,fn in (('base','base.d.ts'),('bad','bad.ts'),('used','bad-used.ts'),('good','good.ts')):
        if f.get(k) is not None: open(f'{n}/{fn}','w').write(f[k])

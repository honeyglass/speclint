import os
root=os.path.dirname(os.path.abspath(__file__))
def w(rule,**files):
    d=os.path.join(root,rule); os.makedirs(d,exist_ok=True)
    for k,v in files.items():
        name={'bad':'bad.ts','used':'bad-used.ts','good':'good.ts','base':'base.d.ts'}[k]
        open(os.path.join(d,name),'w').write(v.lstrip('\n'))

pre='''
declare const name: string;
declare const code: string;
declare const stack: string;
declare const message: string;
declare const errors: unknown[];
'''
w('no-error-property-assignment',
bad=pre+'''
Object.assign(new Error('message'), {name});
{
const error = new Error('message');
error.stack = stack;
}
Object.assign(new AggregateError(errors, 'message'), {errors});
export {};
''',
used=pre+'''
const a: Error & {name: string} = Object.assign(new Error('message'), {name});
{
const error = new Error('message');
const b: string = error.stack = stack;
}
const c: AggregateError & {errors: unknown[]} = Object.assign(new AggregateError(errors, 'message'), {errors});
export {};
''',
good=pre+'''
{
declare const error: Error;
Object.assign(error, {name});
}
Object.assign(new Error('message'), {code});
{
const error = new Error('message');
error.message = message;
}
export {};
''',
base='''
interface ObjectConstructor {
  assign<T extends Error>(target: T, source: {name: unknown} | {stack: unknown} | {cause: unknown} | {errors: unknown}): Refused<'unicorn/no-error-property-assignment: pass the data to the error constructor, or use your own property.'>;
}
''')

pre='''
declare const value: number;
'''
w('no-global-object-property-assignment',
bad=pre+'''
globalThis.foo = value;
window.foo += 1;
self.foo ||= value;
export {};
''',
good=pre+'''
export const foo = value;
const singleton = {
	foo: value,
};
globalThis.foo;
export {singleton};
''',
base='')

pre='''
'''
w('no-incorrect-query-selector',
bad=pre+'''
document.querySelectorAll('form')[0];
document.querySelectorAll('form').at(0);
document.querySelectorAll('#foo');
if (document.querySelectorAll('.item')) {}
{
const elements = document.querySelectorAll('.item');
if (elements) {}
}
document.querySelectorAll('.item') === null;
document.querySelector('.item') === undefined;
export {};
''',
used=pre+'''
const a: HTMLFormElement | undefined = document.querySelectorAll('form')[0];
const b: unknown = document.querySelectorAll('form').at(0);
const c: NodeListOf<Element> = document.querySelectorAll('#foo');
if (document.querySelectorAll('.item')) {}
{
const elements = document.querySelectorAll('.item');
if (elements) {}
}
const f: boolean = document.querySelectorAll('.item') === null;
const g: boolean = document.querySelector('.item') === undefined;
export {};
''',
good=pre+'''
document.querySelector('form');
document.querySelector('form');
document.querySelector('#foo');
if (document.querySelectorAll('.item').length > 0) {}
{
const elements = document.querySelectorAll('.item');
if (elements.length > 0) {}
}
document.querySelectorAll('.item').length === 0;
document.querySelector('.item') === null;
export {};
''',
base='''
interface ParentNode {
  querySelectorAll(selectors: `#${string}`): Refused<'unicorn/no-incorrect-query-selector: use querySelector() for an ID selector.'>;
}
''')

w('no-invalid-argument-count',
bad='''
declare const seed: number;
declare const value: unknown;
declare const iterable: number[];
declare const extra: number;
declare const values: number[];
declare const context: CanvasRenderingContext2D;
declare const image: HTMLImageElement;
declare const dx: number;
{
const sum = (first: number, second: number) => first + second;
sum(1, 2, 3);
}
{
const callback: (value: number) => number = () => 1;
callback(2, 3);
}
Promise.allSettled();
Object.is(value);
Math.random(seed);
new Set(iterable, extra);
context.drawImage(image, dx);
new Set(value, extra, ...values);
export {};
''',
good='''
declare const left: unknown;
declare const right: unknown;
declare const iterable: number[];
declare const values: number[];
declare const context: CanvasRenderingContext2D;
declare const image: HTMLImageElement;
declare const dx: number;
declare const dy: number;
{
const callback: (value: number) => number = () => 1;
callback(2);
}
{
function sum(first: number, second: number) {
	return first + second;
}
sum(1, 2);
}
{
function sum(first: number, second = 0) {
	return first + second;
}
sum(1);
}
{
function join(first: unknown, ...rest: unknown[]) {
	return [first, ...rest].join('');
}
join(1, 2, 3);
}
Object.is(left, right);
Math.random();
new Set(iterable);
context.drawImage(image, dx, dy);
new Set(...values);
export {};
''',
base='')

pre='''
declare const element: Element;
declare const isActive: boolean;
declare const suffix: string;
'''
w('no-invalid-dom-token',
bad=pre+'''
element.classList.add('primary active');
element.classList.remove('');
element.classList.toggle(' primary', isActive);
element.classList.replace('primary', 'active selected');
element.classList.add(`primary ${suffix}`);
export {};
''',
used=pre+'''
const a: boolean = element.classList.toggle(' primary', isActive);
const b: boolean = element.classList.replace('primary', 'active selected');
export {};
''',
good=pre+'''
element.classList.add('primary', 'active');
element.classList.remove('primary');
element.classList.toggle('primary', isActive);
element.classList.replace('primary', 'active');
element.classList.add('primary', suffix);
const a: boolean = element.classList.toggle('primary', isActive);
const b: boolean = element.classList.replace('primary', 'active');
export {a, b};
''',
base='''
type BadToken = '' | `${string}${' ' | '\\t' | '\\n' | '\\f' | '\\r'}${string}`;
interface DOMTokenList {
  add(token: BadToken, ...tokens: string[]): Refused<'unicorn/no-invalid-dom-token: pass each token as its own non-empty argument.'>;
  remove(token: BadToken, ...tokens: string[]): Refused<'unicorn/no-invalid-dom-token: pass each token as its own non-empty argument.'>;
  toggle(token: BadToken, force?: boolean): Refused<'unicorn/no-invalid-dom-token: pass one non-empty token without whitespace.'>;
  replace(token: string, newToken: BadToken): Refused<'unicorn/no-invalid-dom-token: pass one non-empty token without whitespace.'>;
  replace(token: BadToken, newToken: string): Refused<'unicorn/no-invalid-dom-token: pass one non-empty token without whitespace.'>;
}
''')

def fn(i,body): return 'export async function f%d() {\n%s\n}\n'%(i,body)
w('no-invalid-fetch-options',
bad=fn(1,"const response = await fetch('/', {body: 'foo=bar'});")+fn(2,"const request = new Request('/', {body: 'foo=bar'});")+fn(3,"const response = await fetch('/', {method: 'GET', body: 'foo=bar'});")+fn(4,"const request = new Request('/', {method: 'GET', body: 'foo=bar'});"),
used=fn(1,"const response: Response = await fetch('/', {body: 'foo=bar'});")+fn(2,"const request: Request = new Request('/', {body: 'foo=bar'});")+fn(3,"const response: Response = await fetch('/', {method: 'GET', body: 'foo=bar'});")+fn(4,"const request: Request = new Request('/', {method: 'GET', body: 'foo=bar'});"),
good=fn(1,"const response: Response = await fetch('/', {method: 'HEAD'});")+fn(2,"const request: Request = new Request('/', {method: 'HEAD'});")+fn(3,"const response: Response = await fetch('/', {method: 'POST', body: 'foo=bar'});")+fn(4,"const request: Request = new Request('/', {method: 'POST', body: 'foo=bar'});"),
base='''
declare function fetch(input: string | URL, init: RequestInit & {body: BodyInit; method?: undefined}): Refused<'unicorn/no-invalid-fetch-options: a GET or HEAD request takes no body; set method or drop body.'>;
declare function fetch(input: RequestInfo | URL, init: RequestInit & {body: BodyInit; method: 'GET' | 'HEAD' | 'get' | 'head'}): Refused<'unicorn/no-invalid-fetch-options: a GET or HEAD request takes no body; set method or drop body.'>;
''')

w('no-invalid-intl-options',
bad='''
new Intl.NumberFormat('en', {maximumFractionDigit: 2});
new Intl.NumberFormat('en', {style: 'currency'});
new Intl.DateTimeFormat('en', {dateStyle: 'short', year: 'numeric'});
export {};
''',
used='''
const a: Intl.NumberFormat = new Intl.NumberFormat('en', {maximumFractionDigit: 2});
const b: Intl.NumberFormat = new Intl.NumberFormat('en', {style: 'currency'});
const c: Intl.DateTimeFormat = new Intl.DateTimeFormat('en', {dateStyle: 'short', year: 'numeric'});
export {};
''',
good='''
const a: Intl.NumberFormat = new Intl.NumberFormat('en', {maximumFractionDigits: 2});
const b: Intl.NumberFormat = new Intl.NumberFormat('en', {style: 'currency', currency: 'USD'});
const c: Intl.DateTimeFormat = new Intl.DateTimeFormat('en', {dateStyle: 'short'});
export {a, b, c};
''',
base='''
declare namespace Intl {
  interface NumberFormatConstructor {
    new (locales: Intl.LocalesArgument, options: NumberFormatOptions & {style: 'currency'; currency?: undefined}): Refused<'unicorn/no-invalid-intl-options: style "currency" needs the currency option.'>;
  }
  interface DateTimeFormatConstructor {
    new (locales: Intl.LocalesArgument, options: DateTimeFormatOptions & {dateStyle: 'full' | 'long' | 'medium' | 'short'; year: 'numeric' | '2-digit'}): Refused<'unicorn/no-invalid-intl-options: dateStyle cannot be combined with year.'>;
  }
}
''')

pre='''
declare const object: {a: number};
declare const prototype: object;
declare const getter: () => unknown;
'''
w('no-invalid-property-descriptor',
bad=pre+'''
Object.defineProperty(object, 'property', {
	get: getter,
	writable: false,
});
Reflect.defineProperty(object, 'property', {get: null});
Object.defineProperties(object, {
	property: {value: 1, writeable: true},
});
Object.create(prototype, {
	property: 42,
});
{
const descriptor = {get: getter, value: undefined};
Object.defineProperty(object, 'property', descriptor);
}
Object.defineProperty({}, 'property', {
	get: () => 1,
	writable: false,
} satisfies PropertyDescriptor);
export {};
''',
used=pre+'''
const a: typeof object = Object.defineProperty(object, 'property', {
	get: getter,
	writable: false,
});
const b: boolean = Reflect.defineProperty(object, 'property', {get: null});
const c: typeof object = Object.defineProperties(object, {
	property: {value: 1, writeable: true},
});
const d: any = Object.create(prototype, {
	property: 42,
});
{
const descriptor = {get: getter, value: undefined};
const e: typeof object = Object.defineProperty(object, 'property', descriptor);
}
const f: {} = Object.defineProperty({}, 'property', {
	get: () => 1,
	writable: false,
} satisfies PropertyDescriptor);
export {};
''',
good=pre+'''
Object.defineProperty(object, 'property', {get: getter});
Reflect.defineProperty(object, 'property', {get: undefined});
Object.defineProperties(object, {
	property: {value: 1, writable: true},
});
Object.create(prototype, {
	property: {value: 42},
});
{
const descriptor = {get: getter};
const descriptors = {property: descriptor};
Object.create(prototype, descriptors);
}
const f: {} = Object.defineProperty({}, 'property', {
	get: () => 1,
} satisfies PropertyDescriptor);
export {f};
''',
base='''
type MixedDescriptor = ({get: unknown} | {set: unknown}) & ({value: unknown} | {writable: unknown});
interface ObjectConstructor {
  defineProperty<T>(o: T, p: PropertyKey, attributes: MixedDescriptor & ThisType<any>): Refused<'unicorn/no-invalid-property-descriptor: use get/set or value/writable, not both.'>;
}
''')

pre='''
declare const data: unknown;
declare const url: string;
'''
w('no-invalid-response-options',
bad=pre+'''
new Response('', {status: 204});
new Response(new Uint8Array(), {status: 205});
Response.json(data, {status: 304});
Response.json(null, {status: 204});
new Response(undefined, {status: 101});
Response.json(data, {status: 600});
Response.redirect(url, 200);
export {};
''',
good=pre+'''
new Response(undefined, {status: 204});
new Response(null, {status: 205});
new Response(undefined, {status: 304});
new Response('', {status: 200});
Response.json(data, {status: 200});
Response.redirect(url, 302);
Response.redirect(url);
export {};
''',
base='''
declare var Response: {
  redirect(url: string | URL, status: 200): Refused<'unicorn/no-invalid-response-options: redirect with 301, 302, 303, 307 or 308.'>;
};
''')

ref='/// <reference lib="esnext.temporal" />\n'
w('no-invalid-temporal-arithmetic',
bad=ref+'''Temporal.Now.instant().add({days: 1});
Temporal.Duration.from({months: 1}).total('hours');
Temporal.Duration.from({hours: 1}).total({smallestUnit: 'hour'});
Temporal.Now.plainTimeISO().round({smallestUnit: 'minute', roundingIncrement: 90});
export {};
''',
used=ref+'''const a: Temporal.Instant = Temporal.Now.instant().add({days: 1});
const b: number = Temporal.Duration.from({months: 1}).total('hours');
const c: number = Temporal.Duration.from({hours: 1}).total({smallestUnit: 'hour'});
const d: Temporal.PlainTime = Temporal.Now.plainTimeISO().round({smallestUnit: 'minute', roundingIncrement: 90});
export {};
''',
good=ref+'''const a: Temporal.Instant = Temporal.Now.instant().add({hours: 24});
const b: number = Temporal.Duration.from({months: 1}).total({unit: 'hours', relativeTo: '2024-01-01'});
const c: number = Temporal.Duration.from({hours: 1}).total({unit: 'hour'});
const d: Temporal.Instant = Temporal.Now.instant().round({smallestUnit: 'minute', roundingIncrement: 90});
export {a, b, c, d};
''',
base=ref+'''declare namespace Temporal {
  interface Instant {
    add(duration: {days: number} | {weeks: number} | {months: number} | {years: number}): Refused<'unicorn/no-invalid-temporal-arithmetic: Instant takes hours or smaller units.'>;
  }
  interface DurationConstructor {
    from(item: {weeks: number} | {months: number} | {years: number}): Duration & {readonly calendarUnits: true};
  }
  interface Duration {
    total(this: Duration & {readonly calendarUnits: true}, totalOf: string): Refused<'unicorn/no-invalid-temporal-arithmetic: pass {unit, relativeTo} for years, months or weeks.'>;
  }
  interface PlainTime {
    round<N extends number>(roundTo: {smallestUnit: 'minute'; roundingIncrement: N & (number extends N ? never : N extends 1 | 2 | 3 | 4 | 5 | 6 | 10 | 12 | 15 | 20 | 30 ? never : unknown)}): Refused<'unicorn/no-invalid-temporal-arithmetic: a minute increment must divide 60 and be smaller than 60.'>;
  }
}
''')

pre='''
declare const array: number[][][];
declare const depth: number;
'''
def blk(l): return ''.join('{\n%s\n}\n'%x for x in l)
w('no-magic-array-flat-depth',
bad=pre+blk(["const foo = array.flat(2);","const foo = array.flat(99);"])+'export {};\n',
used=pre+blk(["const foo: number[] = array.flat(2);","const foo: number[] = array.flat(99);"])+'export {};\n',
good=pre+blk(["const foo = array.flat();","const foo = array.flat(Number.POSITIVE_INFINITY);","const foo = array.flat(Infinity);","const foo = array.flat(depth);","const foo = array.flat(/* The depth is always 2 */ 2);"])+'export {};\n',
base='''
interface Array<T> {
  flat<D extends number>(depth: D & (number extends D ? never : D extends 1 ? never : unknown)): Refused<'unicorn/no-magic-array-flat-depth: name the depth, or explain it with a comment.'>;
}
''')

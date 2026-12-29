declare const object: {a: number};
declare const prototype: object;
declare const getter: () => unknown;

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

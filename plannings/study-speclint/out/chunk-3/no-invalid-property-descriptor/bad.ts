declare const object: {a: number};
declare const prototype: object;
declare const getter: () => unknown;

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

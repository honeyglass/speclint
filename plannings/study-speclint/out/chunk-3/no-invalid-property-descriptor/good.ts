declare const object: {a: number};
declare const prototype: object;
declare const getter: () => unknown;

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

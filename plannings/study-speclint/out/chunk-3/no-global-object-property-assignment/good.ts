declare const value: number;

export const foo = value;
const singleton = {
	foo: value,
};
globalThis.foo;
export {singleton};

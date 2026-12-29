class Foo {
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

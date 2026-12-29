function Foo(value: string) {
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

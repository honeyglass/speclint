export class Foo {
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

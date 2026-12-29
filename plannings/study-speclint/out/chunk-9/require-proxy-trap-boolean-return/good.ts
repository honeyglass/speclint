export {};
declare const target: Record<string | symbol, unknown>;
// #1
new Proxy(target, {
	set(target, property, value) {
		target[property] = value;
		return true;
	}
});
// #2
new Proxy(target, {
	deleteProperty() {
		return true;
	}
});
// #3
new Proxy(target, {
	set(target, property, value) {
		return Reflect.set(target, property, value);
	}
});

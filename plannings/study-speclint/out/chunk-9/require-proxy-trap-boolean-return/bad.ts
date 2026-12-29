export {};
declare const target: Record<string | symbol, unknown>;
// #1
new Proxy(target, {
	set(target, property, value) {
		target[property] = value;
	}
});
// #2
new Proxy(target, {
	deleteProperty() {
		return 1;
	}
});

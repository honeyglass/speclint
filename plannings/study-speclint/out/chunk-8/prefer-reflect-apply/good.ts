function foo(...values: any) {}
function caller(this: unknown) {
	Reflect.apply(foo, null, [42]);
	Reflect.apply(foo, this, [42]);
	Reflect.apply(foo, null, arguments);
	Reflect.apply(foo, this, arguments);
}
export {};

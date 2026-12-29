function foo(...values: any) {}
function caller(this: unknown) {
	{ const result: number = Function.prototype.apply.call(foo, null, [42]); }
	{ const result: number = Function.prototype.apply.call(foo, this, [42]); }
	{ const result: number = Function.prototype.apply.call(foo, null, arguments); }
	{ const result: number = Function.prototype.apply.call(foo, this, arguments); }
}
export {};

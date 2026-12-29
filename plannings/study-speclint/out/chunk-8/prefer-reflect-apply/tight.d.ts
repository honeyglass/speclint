type IsAny<T> = 0 extends 1 & T ? true : false;

// Only `Function.prototype.apply.call(fn, null, arguments)`: the type of `arguments` is its own,
// an array literal and an array in a variable share theirs.
interface CallableFunction {
  call<A extends IArguments>(
    this: Function['apply'],
    thisArg: Function,
    receiver: null,
    args: A,
  ): IsAny<A> extends true ? any : Refused<'unicorn/prefer-reflect-apply: use Reflect.apply().'>;
}

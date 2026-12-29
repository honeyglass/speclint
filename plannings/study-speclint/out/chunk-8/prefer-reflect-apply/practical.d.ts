// Only the `Function.prototype.apply.call()` form: `fn?.apply(null, list)` is ordinary code.
interface CallableFunction {
  call(
    this: Function['apply'],
    thisArg: Function,
    receiver: null,
    args: any[] | IArguments,
  ): Refused<'unicorn/prefer-reflect-apply: use Reflect.apply().'>;
}

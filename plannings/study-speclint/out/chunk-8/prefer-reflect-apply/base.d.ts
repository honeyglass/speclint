interface CallableFunction {
  apply(this: Function, thisArg: null, args: any[]):Refused<'unicorn/prefer-reflect-apply: use Reflect.apply().'>;
  call(
    this: Function['apply'],
    thisArg: Function,
    receiver: null,
    args: any[] | IArguments,
  ): Refused<'unicorn/prefer-reflect-apply: use Reflect.apply().'>;
}

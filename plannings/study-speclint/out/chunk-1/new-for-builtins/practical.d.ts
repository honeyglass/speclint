interface ArrayConstructor {
  (arrayLength: number): Refused<'unicorn/new-for-builtins: write new Array() instead of Array().'>;
}
interface DateConstructor {
  (): Refused<'unicorn/new-for-builtins: write String(new Date()) instead of Date().'>;
}

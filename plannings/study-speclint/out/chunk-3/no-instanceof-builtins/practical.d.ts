// Only the built-in constructor itself can be called without `new`; a class that extends it cannot.
type OnBuiltin<C, R> = C extends (value?: any) => unknown ? R : any;

interface StringConstructor { [Symbol.hasInstance]<C>(this: C, value: OnBuiltin<C, Refused<"unicorn/no-instanceof-builtins: use typeof value === 'string'.">>): boolean }
interface NumberConstructor { [Symbol.hasInstance]<C>(this: C, value: OnBuiltin<C, Refused<"unicorn/no-instanceof-builtins: use typeof value === 'number'.">>): boolean }
interface BooleanConstructor { [Symbol.hasInstance]<C>(this: C, value: OnBuiltin<C, Refused<"unicorn/no-instanceof-builtins: use typeof value === 'boolean'.">>): boolean }
interface BigIntConstructor { [Symbol.hasInstance]<C>(this: C, value: OnBuiltin<C, Refused<"unicorn/no-instanceof-builtins: use typeof value === 'bigint'.">>): boolean }
interface SymbolConstructor { [Symbol.hasInstance]<C>(this: C, value: OnBuiltin<C, Refused<"unicorn/no-instanceof-builtins: use typeof value === 'symbol'.">>): boolean }
interface ArrayConstructor { [Symbol.hasInstance]<C>(this: C, value: OnBuiltin<C, Refused<'unicorn/no-instanceof-builtins: use Array.isArray(value).'>>): boolean }
interface FunctionConstructor { [Symbol.hasInstance]<C>(this: C, value: OnBuiltin<C, Refused<"unicorn/no-instanceof-builtins: use typeof value === 'function'.">>): boolean }

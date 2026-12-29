interface StringConstructor { [Symbol.hasInstance](value: Refused<"unicorn/no-instanceof-builtins: use typeof value === 'string'.">): boolean }
interface NumberConstructor { [Symbol.hasInstance](value: Refused<"unicorn/no-instanceof-builtins: use typeof value === 'number'.">): boolean }
interface BooleanConstructor { [Symbol.hasInstance](value: Refused<"unicorn/no-instanceof-builtins: use typeof value === 'boolean'.">): boolean }
interface BigIntConstructor { [Symbol.hasInstance](value: Refused<"unicorn/no-instanceof-builtins: use typeof value === 'bigint'.">): boolean }
interface SymbolConstructor { [Symbol.hasInstance](value: Refused<"unicorn/no-instanceof-builtins: use typeof value === 'symbol'.">): boolean }
interface ArrayConstructor { [Symbol.hasInstance](value: Refused<'unicorn/no-instanceof-builtins: use Array.isArray(value).'>): boolean }
interface FunctionConstructor { [Symbol.hasInstance](value: Refused<"unicorn/no-instanceof-builtins: use typeof value === 'function'.">): boolean }

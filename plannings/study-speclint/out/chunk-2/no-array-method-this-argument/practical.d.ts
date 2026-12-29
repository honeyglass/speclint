type ArrayCallback<T> = (value: T, index: number, array: T[]) => unknown;

interface Array<T> {
  every(callback: ArrayCallback<T>, thisArgument: unknown): Refused<'unicorn/no-array-method-this-argument: drop thisArg; use the variable directly or callback.bind(thisArg).'>;
  filter(callback: ArrayCallback<T>, thisArgument: unknown): Refused<'unicorn/no-array-method-this-argument: drop thisArg; use the variable directly or callback.bind(thisArg).'>;
  find(callback: ArrayCallback<T>, thisArgument: unknown): Refused<'unicorn/no-array-method-this-argument: drop thisArg; use the variable directly or callback.bind(thisArg).'>;
  findIndex(callback: ArrayCallback<T>, thisArgument: unknown): Refused<'unicorn/no-array-method-this-argument: drop thisArg; use the variable directly or callback.bind(thisArg).'>;
  findLast(callback: ArrayCallback<T>, thisArgument: unknown): Refused<'unicorn/no-array-method-this-argument: drop thisArg; use the variable directly or callback.bind(thisArg).'>;
  findLastIndex(callback: ArrayCallback<T>, thisArgument: unknown): Refused<'unicorn/no-array-method-this-argument: drop thisArg; use the variable directly or callback.bind(thisArg).'>;
  flatMap(callback: ArrayCallback<T>, thisArgument: unknown): Refused<'unicorn/no-array-method-this-argument: drop thisArg; use the variable directly or callback.bind(thisArg).'>;
  forEach(callback: ArrayCallback<T>, thisArgument: unknown): Refused<'unicorn/no-array-method-this-argument: drop thisArg; use the variable directly or callback.bind(thisArg).'>;
  map(callback: ArrayCallback<T>, thisArgument: unknown): Refused<'unicorn/no-array-method-this-argument: drop thisArg; use the variable directly or callback.bind(thisArg).'>;
  some(callback: ArrayCallback<T>, thisArgument: unknown): Refused<'unicorn/no-array-method-this-argument: drop thisArg; use the variable directly or callback.bind(thisArg).'>;
}

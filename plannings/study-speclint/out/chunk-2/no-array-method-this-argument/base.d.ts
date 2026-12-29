type NoThisArgument = Refused<'unicorn/no-array-method-this-argument: drop thisArg; use the variable directly or callback.bind(thisArg).'>;
type ArrayCallback<T> = (value: T, index: number, array: T[]) => unknown;

interface Array<T> {
  every(callback: ArrayCallback<T>, thisArgument: unknown): NoThisArgument;
  filter(callback: ArrayCallback<T>, thisArgument: unknown): NoThisArgument;
  find(callback: ArrayCallback<T>, thisArgument: unknown): NoThisArgument;
  findIndex(callback: ArrayCallback<T>, thisArgument: unknown): NoThisArgument;
  flatMap(callback: ArrayCallback<T>, thisArgument: unknown): NoThisArgument;
  forEach(callback: ArrayCallback<T>, thisArgument: unknown): NoThisArgument;
  map(callback: ArrayCallback<T>, thisArgument: unknown): NoThisArgument;
  some(callback: ArrayCallback<T>, thisArgument: unknown): NoThisArgument;
}

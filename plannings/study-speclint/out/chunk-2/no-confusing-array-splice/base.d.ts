/// <reference lib="es2023.array" />
type AssignInstead = Refused<'unicorn/no-confusing-array-splice: assign array[index] = element, or use Array#with() for a copy.'>;
type SpellBoundary = Refused<'unicorn/no-confusing-array-splice: compute the insertion index, such as Math.max(array.length - 1, 0).'>;

interface Array<T> {
  splice(start: number, deleteCount: 1, item: T): AssignInstead;
  splice(start: -1, deleteCount: 0, item: T): SpellBoundary;
  toSpliced(start: number, deleteCount: 1, item: T): AssignInstead;
  toSpliced(start: -1, deleteCount: 0, item: T): SpellBoundary;
}

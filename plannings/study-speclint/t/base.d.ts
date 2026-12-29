// A: a whole method is refused (unicorn/prefer-string-slice)
interface String {
  substr(from: number, length?: number): Refused<'unicorn/prefer-string-slice: use String#slice() instead of String#substr().'>;
}
// B: one argument form of a global function is refused (radix)
declare function parseInt(string: string): Refused<'radix: pass the radix, as in parseInt(text, 10).'>;
// C: a constructor form (unicorn/no-new-array)
interface ArrayConstructor {
  new (arrayLength: number): Refused<'unicorn/no-new-array: write Array.from({ length }) instead of new Array(length).'>;
}
// D: a method whose result nobody uses (unicorn/no-for-each)
interface Array<T> {
  forEach(callback: (value: T, index: number, array: T[]) => void): Refused<'unicorn/no-for-each: use for…of.'>;
}

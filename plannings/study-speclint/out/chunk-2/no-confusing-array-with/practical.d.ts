/// <reference lib="es2023.array" />
interface Array<T> {
  with<N extends number>(index: N & (`${N}` extends `-${string}` ? unknown : never), value: T): Refused<'unicorn/no-confusing-array-with: check that the array is not empty and pass array.length - 1.'>;
}

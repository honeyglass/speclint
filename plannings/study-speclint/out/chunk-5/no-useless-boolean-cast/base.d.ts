type Cast = boolean & { readonly cast: true };
type IfCast<R> = 0 extends 1 & R ? never : [R] extends [Cast] ? unknown : never;
type CastRefused = Refused<'unicorn/no-useless-boolean-cast: return the value without Boolean().'>;
interface BooleanConstructor { <T>(value: T & (undefined extends T ? never : unknown)): Cast; }
interface Array<T> {
  filter<R>(predicate: (value: T, index: number, array: T[]) => R & IfCast<R>): CastRefused;
  some<R>(predicate: (value: T, index: number, array: T[]) => R & IfCast<R>): CastRefused;
  every<R>(predicate: (value: T, index: number, array: T[]) => R & IfCast<R>): CastRefused;
}

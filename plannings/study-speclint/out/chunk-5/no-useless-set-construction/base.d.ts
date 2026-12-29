/// <reference lib="es2025.collection" />
type KeyIterator<I> = I & { readonly keysOfCollection: true };
type CopyOfSet<T> = Set<T> & { readonly copyOfSet: true };
type FreshSet<T> = Set<T> & { readonly freshSet: true };
type SetRefused = Refused<'unicorn/no-useless-set-construction: call the method on the Set or pass the Set itself.'>;
interface Map<K, V> { keys(): KeyIterator<MapIterator<K>>; }
interface Set<T> {
  keys(): KeyIterator<SetIterator<T>>;
  values(): KeyIterator<SetIterator<T>>;
  union<U>(other: CopyOfSet<U>): SetRefused;
  intersection<U>(other: CopyOfSet<U>): SetRefused;
  difference<U>(other: CopyOfSet<U>): SetRefused;
  symmetricDifference<U>(other: CopyOfSet<U>): SetRefused;
  isSubsetOf(other: CopyOfSet<unknown>): SetRefused;
  isSupersetOf(other: CopyOfSet<unknown>): SetRefused;
  isDisjointFrom(other: CopyOfSet<unknown>): SetRefused;
  union<U>(this: CopyOfSet<T>, other: ReadonlySetLike<U>): SetRefused;
  intersection<U>(this: CopyOfSet<T>, other: ReadonlySetLike<U>): SetRefused;
  difference<U>(this: CopyOfSet<T>, other: ReadonlySetLike<U>): SetRefused;
  symmetricDifference<U>(this: CopyOfSet<T>, other: ReadonlySetLike<U>): SetRefused;
  isSubsetOf(this: CopyOfSet<T>, other: ReadonlySetLike<unknown>): SetRefused;
  isSupersetOf(this: CopyOfSet<T>, other: ReadonlySetLike<unknown>): SetRefused;
  isDisjointFrom(this: CopyOfSet<T>, other: ReadonlySetLike<unknown>): SetRefused;
  union<U>(other: ReadonlySetLike<U>): FreshSet<T | U>;
  intersection<U>(other: ReadonlySetLike<U>): FreshSet<T & U>;
  difference<U>(other: ReadonlySetLike<U>): FreshSet<T>;
  symmetricDifference<U>(other: ReadonlySetLike<U>): FreshSet<T | U>;
}
interface SetConstructor {
  new <T>(values: FreshSet<T>): SetRefused;
  new <T>(values: ReadonlySet<T> | KeyIterator<Iterable<T>>): CopyOfSet<T>;
}

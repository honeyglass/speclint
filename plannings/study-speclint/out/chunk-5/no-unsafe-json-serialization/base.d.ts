type Lossy = ReadonlyMap<any, any> | ReadonlySet<any> | WeakMap<any, any> | WeakSet<any> | RegExp | bigint | symbol;
type HasLossy<T, D extends 0[] = []> =
  0 extends 1 & T ? false :
  D['length'] extends 4 ? false :
  T extends Lossy ? true :
  T extends { toJSON(...args: any[]): any } ? false :
  T extends Function ? false :
  T extends object ? true extends { [K in keyof T]-?: HasLossy<T[K], [...D, 0]> }[keyof T] ? true : false :
  false;
type JsonRefused = Refused<'unicorn/no-unsafe-json-serialization: convert Map, Set, RegExp and BigInt before serializing.'>;
interface JSON {
  stringify<T>(value: T & (true extends HasLossy<T> ? unknown : never)): JsonRefused;
}

type LossyValue = ReadonlyMap<any, any> | ReadonlySet<any> | RegExp;
type IsLossy<T> = 0 extends 1 & T ? false : [T] extends [never] ? false : [T] extends [bigint] ? true :[T] extends [LossyValue] ? [LossyValue] extends [T] ? false : keyof T extends keyof Map<any, any> | keyof Set<any> | keyof RegExp ? true : false : false;
interface JSON {
  stringify<T>(value: T & (IsLossy<T> extends true ? unknown : never)): Refused<'unicorn/no-unsafe-json-serialization: convert Map, Set and RegExp before serializing.'>;
  stringify(value: any, replacer?: (this: any, key: string, value: any) => any, space?: string | number): string;
}

/// <reference lib="esnext.temporal" />
type IsAny<T> = 0 extends 1 & T ? true : false;
type IsUnion<T, U = T> = T extends unknown ? [U] extends [T] ? false : true : never;
type IsOneNumber<T> = IsAny<T> extends true ? false : IsUnion<T> extends true ? false
  : T extends number ? number extends T ? false : true : false;
type NonZero<T> = IsOneNumber<T> extends true ? T extends 0 ? never : true : never;
type CalendarUnit = 'years' | 'months' | 'weeks' | 'days';
type Field = CalendarUnit | 'hours' | 'minutes' | 'seconds' | 'milliseconds' | 'microseconds' | 'nanoseconds';
type CalendarAmount<G> = IsAny<G> extends true ? never
  : [keyof G] extends [Field]
    ? true extends { [K in keyof G]: K extends CalendarUnit ? NonZero<G[K]> : never }[keyof G] ? unknown : never
    : never;
type BadMinute<G> = IsAny<G> extends true ? never
  : G extends { readonly smallestUnit: 'minute' | 'minutes'; readonly roundingIncrement: infer N }
    ? IsOneNumber<N> extends true ? N extends 1 | 2 | 3 | 4 | 5 | 6 | 10 | 12 | 15 | 20 | 30 ? never : unknown : never
    : never;

declare global {
  namespace Temporal {
    interface Instant {
      add<const G extends object>(duration: G & CalendarAmount<G>):
        IsAny<G> extends true ? Temporal.Instant : Refused<'unicorn/no-invalid-temporal-arithmetic: Instant takes hours or smaller units.'>;
    }
    interface PlainTime {
      round<const G extends object>(roundTo: G & BadMinute<G>):
        IsAny<G> extends true ? Temporal.PlainTime : Refused<'unicorn/no-invalid-temporal-arithmetic: a minute increment must divide 60 and be smaller than 60.'>;
    }
  }
}
export {};

/// <reference lib="esnext.temporal" />
declare namespace Temporal {
  interface Instant {
    add(duration: {days: number} | {weeks: number} | {months: number} | {years: number}): Refused<'unicorn/no-invalid-temporal-arithmetic: Instant takes hours or smaller units.'>;
  }
  interface DurationConstructor {
    from(item: {weeks: number} | {months: number} | {years: number}): Duration & {readonly calendarUnits: true};
  }
  interface Duration {
    total(this: Duration & {readonly calendarUnits: true}, totalOf: string): Refused<'unicorn/no-invalid-temporal-arithmetic: pass {unit, relativeTo} for years, months or weeks.'>;
  }
  interface PlainTime {
    round<N extends number>(roundTo: {smallestUnit: 'minute'; roundingIncrement: N & (number extends N ? never : N extends 1 | 2 | 3 | 4 | 5 | 6 | 10 | 12 | 15 | 20 | 30 ? never : unknown)}): Refused<'unicorn/no-invalid-temporal-arithmetic: a minute increment must divide 60 and be smaller than 60.'>;
  }
}

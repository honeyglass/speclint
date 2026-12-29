interface DateConstructor {
  parse<Self>(this: Self, s: string): 0 extends 1 & Self ? number : Refused<'unicorn/prefer-temporal: use Temporal.PlainDate.from() or Temporal.Instant.from().'>;
  parse(s: string): number;
  UTC<Self>(this: Self, year: number, monthIndex?: number, date?: number, hours?: number, minutes?: number, seconds?: number, ms?: number): 0 extends 1 & Self ? number : Refused<'unicorn/prefer-temporal: use Temporal.PlainDate.from({ year, month, day }).'>;
  UTC(year: number, monthIndex?: number, date?: number, hours?: number, minutes?: number, seconds?: number, ms?: number): number;
}

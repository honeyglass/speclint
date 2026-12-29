interface DateConstructor {
  new (): Refused<'unicorn/prefer-temporal: use Temporal.Now.instant().'>;
  new (value: number): Refused<'unicorn/prefer-temporal: use Temporal.Instant.fromEpochMilliseconds().'>;
  new (value: string): Refused<'unicorn/prefer-temporal: use Temporal.PlainDate.from().'>;
  new (value: number | string | Date): Refused<'unicorn/prefer-temporal: use a Temporal type.'>;
  new (year: number, monthIndex: number, date?: number, hours?: number, minutes?: number, seconds?: number, ms?: number): Refused<'unicorn/prefer-temporal: use Temporal.PlainDate.from({ year, month, day }).'>;
  parse(s: string): Refused<'unicorn/prefer-temporal: use Temporal.PlainDate.from() or Temporal.Instant.from().'>;
  UTC(year: number, monthIndex?: number, date?: number, hours?: number, minutes?: number, seconds?: number, ms?: number): Refused<'unicorn/prefer-temporal: use Temporal.PlainDate.from({ year, month, day }).'>;
}

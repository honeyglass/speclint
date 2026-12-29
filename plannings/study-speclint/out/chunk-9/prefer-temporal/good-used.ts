/// <reference lib="esnext.temporal" />
export {};
// #1
const a: Temporal.Instant = Temporal.Now.instant();
// #2
const b: Temporal.Instant = Temporal.Instant.fromEpochMilliseconds(1_724_198_400_000);
// #3
const c: Temporal.PlainDate = Temporal.PlainDate.from('2024-08-16');
// #4
const d: number = Temporal.PlainDate.from('2024-08-16').toZonedDateTime('UTC').epochMilliseconds;
// #5
const e: Temporal.PlainDate = Temporal.PlainDate.from({year: 2000, month: 12, day: 25});
// #6
const f: number = Temporal.PlainDate.from({year: 2000, month: 12, day: 25}).toZonedDateTime('UTC').epochMilliseconds;

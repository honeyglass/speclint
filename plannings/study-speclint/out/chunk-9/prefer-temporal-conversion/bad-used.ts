/// <reference lib="esnext.temporal" />
export {};
const zoned = Temporal.ZonedDateTime.from('2024-01-02T03:04:05.123456789+00:00[UTC]');
const dateTime = Temporal.PlainDateTime.from('2024-01-02T03:04:05.123456789');
// #1
const a: Temporal.Instant = Temporal.Instant.from(zoned);
// #2
const b: Temporal.Instant = Temporal.Instant.fromEpochMilliseconds(zoned.epochMilliseconds);
// #3
const c: Temporal.Instant = Temporal.Instant.fromEpochNanoseconds(zoned.epochNanoseconds);
// #4
const d: Temporal.PlainDate = Temporal.PlainDate.from(zoned.toString());
// #5
const e: Temporal.PlainDate = new Temporal.PlainDate(zoned.year, zoned.month, zoned.day);
// #6
const f: Temporal.PlainDate = Temporal.PlainDate.from(dateTime);
// #7
const g: Temporal.PlainDate = Temporal.PlainDate.from({year: dateTime.year, month: dateTime.month, day: dateTime.day});
// #8
const h: Temporal.PlainTime = Temporal.PlainTime.from(dateTime.toJSON());

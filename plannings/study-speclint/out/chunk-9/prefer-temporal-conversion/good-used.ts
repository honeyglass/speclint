/// <reference lib="esnext.temporal" />
export {};
const zoned = Temporal.ZonedDateTime.from('2024-01-02T03:04:05.123456789+00:00[UTC]');
const dateTime = Temporal.PlainDateTime.from('2024-01-02T03:04:05.123456789');
// #1
const a: Temporal.Instant = zoned.toInstant();
// #2
const b: Temporal.PlainDate = zoned.toPlainDate();
// #3
const c: Temporal.PlainDate = dateTime.toPlainDate();
// #4
const d: Temporal.PlainTime = dateTime.toPlainTime();

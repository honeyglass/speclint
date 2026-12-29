/// <reference lib="esnext.temporal" />
export {};
const zoned = Temporal.ZonedDateTime.from('2024-01-02T03:04:05.123456789+00:00[UTC]');
const dateTime = Temporal.PlainDateTime.from('2024-01-02T03:04:05.123456789');
// #1
Temporal.Instant.from(zoned);
// #2
Temporal.Instant.fromEpochMilliseconds(zoned.epochMilliseconds);
// #3
Temporal.Instant.fromEpochNanoseconds(zoned.epochNanoseconds);
// #4
Temporal.PlainDate.from(zoned.toString());
// #5
new Temporal.PlainDate(zoned.year, zoned.month, zoned.day);
// #6
Temporal.PlainDate.from(dateTime);
// #7
Temporal.PlainDate.from({year: dateTime.year, month: dateTime.month, day: dateTime.day});
// #8
Temporal.PlainTime.from(dateTime.toJSON());

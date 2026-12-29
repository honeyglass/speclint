/// <reference lib="esnext.temporal" />
export {};
const zoned = Temporal.ZonedDateTime.from('2024-01-02T03:04:05.123456789+00:00[UTC]');
const dateTime = Temporal.PlainDateTime.from('2024-01-02T03:04:05.123456789');
// #1
zoned.toInstant();
// #2
zoned.toPlainDate();
// #3
dateTime.toPlainDate();
// #4
dateTime.toPlainTime();

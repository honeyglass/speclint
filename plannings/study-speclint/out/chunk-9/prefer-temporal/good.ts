/// <reference lib="esnext.temporal" />
export {};
{
// #1
const now = Temporal.Now.instant();
}
{
// #2
const date = Temporal.Instant.fromEpochMilliseconds(1_724_198_400_000);
}
{
// #3
const date = Temporal.PlainDate.from('2024-08-16');
}
{
// #4
const milliseconds = Temporal.PlainDate.from('2024-08-16').toZonedDateTime('UTC').epochMilliseconds;
}
{
// #5
const date = Temporal.PlainDate.from({year: 2000, month: 12, day: 25});
}
{
// #6
const milliseconds = Temporal.PlainDate.from({year: 2000, month: 12, day: 25}).toZonedDateTime('UTC').epochMilliseconds;
}

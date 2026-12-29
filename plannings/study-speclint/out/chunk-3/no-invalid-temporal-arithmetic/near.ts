/// <reference lib="esnext.temporal" />
declare const anyDuration: any;
declare const amount: number;
declare const step: 7 | 15;
const a: Temporal.Instant = Temporal.Now.instant().add(anyDuration);
const b: Temporal.Instant = Temporal.Now.instant().add({days: 0});
let span = Temporal.Duration.from({months: 1}); span = Temporal.Duration.from({hours: 1});
const c: number = span.total('hours');
const d: Temporal.PlainTime = Temporal.Now.plainTimeISO().round({smallestUnit: 'minute', roundingIncrement: amount});
const e: Temporal.PlainTime = Temporal.Now.plainTimeISO().round({smallestUnit: 'minute', roundingIncrement: step});
const f: number = Temporal.Duration.from({weeks: 0, hours: 2}).total('minutes');
const g: Temporal.ZonedDateTime = Temporal.Now.zonedDateTimeISO().add({days: 1});
export {};

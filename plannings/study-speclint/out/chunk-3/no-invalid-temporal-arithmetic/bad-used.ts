/// <reference lib="esnext.temporal" />
const a: Temporal.Instant = Temporal.Now.instant().add({days: 1});
const b: number = Temporal.Duration.from({months: 1}).total('hours');
const c: number = Temporal.Duration.from({hours: 1}).total({smallestUnit: 'hour'});
const d: Temporal.PlainTime = Temporal.Now.plainTimeISO().round({smallestUnit: 'minute', roundingIncrement: 90});
export {};

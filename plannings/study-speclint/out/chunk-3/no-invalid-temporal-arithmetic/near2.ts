/// <reference lib="esnext.temporal" />
declare const days: number;
declare const like: Temporal.DurationLike;
const a: Temporal.Instant = Temporal.Now.instant().add({days});
const b: Temporal.Instant = Temporal.Now.instant().add(like);
const c: Temporal.Instant = Temporal.Now.instant().add({hours: 48, days: 0});
const d: Temporal.PlainTime = Temporal.Now.plainTimeISO().round({smallestUnit: 'minute', roundingIncrement: 30});
const e: Temporal.PlainTime = Temporal.Now.plainTimeISO().round({smallestUnit: 'second', roundingIncrement: 30});
const f: Temporal.PlainTime = Temporal.Now.plainTimeISO().round('minute');
const g: Temporal.Instant[] = [{hours: 1}].map(step => Temporal.Now.instant().add(step));
declare const week: {days: 7};
declare const ninety: 90;
const h: Temporal.Instant = Temporal.Now.instant().add(week);
const i: Temporal.PlainTime = Temporal.Now.plainTimeISO().round({smallestUnit: 'minute', roundingIncrement: ninety});
export {};

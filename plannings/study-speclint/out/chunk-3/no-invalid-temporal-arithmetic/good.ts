/// <reference lib="esnext.temporal" />
const a: Temporal.Instant = Temporal.Now.instant().add({hours: 24});
const b: number = Temporal.Duration.from({months: 1}).total({unit: 'hours', relativeTo: '2024-01-01'});
const c: number = Temporal.Duration.from({hours: 1}).total({unit: 'hour'});
const d: Temporal.Instant = Temporal.Now.instant().round({smallestUnit: 'minute', roundingIncrement: 90});
export {a, b, c, d};

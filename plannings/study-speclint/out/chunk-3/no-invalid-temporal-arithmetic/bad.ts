/// <reference lib="esnext.temporal" />
Temporal.Now.instant().add({days: 1});
Temporal.Duration.from({months: 1}).total('hours');
Temporal.Duration.from({hours: 1}).total({smallestUnit: 'hour'});
Temporal.Now.plainTimeISO().round({smallestUnit: 'minute', roundingIncrement: 90});
export {};

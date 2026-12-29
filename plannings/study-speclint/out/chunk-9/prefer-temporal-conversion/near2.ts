/// <reference lib="esnext.temporal" />
declare const zoned: Temporal.ZonedDateTime;
declare const zones: Temporal.ZonedDateTime[];
declare const mixed: Temporal.ZonedDateTime | string;
declare const anything: any;
const unioned: Temporal.PlainDate = Temporal.PlainDate.from(mixed);
const loose: Temporal.Instant = Temporal.Instant.from(anything);
const mapped: Temporal.Instant[] = zones.map(Temporal.Instant.from);
const strict: Temporal.PlainTime = Temporal.PlainTime.from(zoned, {overflow: 'reject'});
const bagged: Temporal.PlainDate = Temporal.PlainDate.from({year: 2024, month: 1, day: 2});
const result: ReturnType<typeof Temporal.PlainDate.from> = zoned.toPlainDate();
export {};

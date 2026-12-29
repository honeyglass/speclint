/// <reference lib="esnext.temporal" />
declare const zoned: Temporal.ZonedDateTime;
declare const dateTime: Temporal.PlainDateTime;
declare function take(value: string): void;
const text = zoned.toString();
const day: Temporal.PlainDate = Temporal.PlainDate.from(text);
const json = dateTime.toJSON();
const clock: Temporal.PlainTime = Temporal.PlainTime.from(json);
take(zoned.toString());
let line: string = dateTime.toString();
const strict: Temporal.PlainDate = Temporal.PlainDate.from(zoned.toString(), {overflow: 'reject'});
const copy: Temporal.PlainDate = Temporal.PlainDate.from(day);
export {};

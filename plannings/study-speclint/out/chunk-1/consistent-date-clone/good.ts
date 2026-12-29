declare const date: Date;
declare const originalDate: Date;
new Date(date);
const cloned = new Date(originalDate);
// When you need just the timestamp value
const timestamp = date.getTime();
export { cloned, timestamp };

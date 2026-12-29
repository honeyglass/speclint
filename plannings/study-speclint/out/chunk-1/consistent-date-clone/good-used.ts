declare const date: Date;
declare const originalDate: Date;
const copy: Date = new Date(date);
const cloned: Date = new Date(originalDate);
const timestamp: number = date.getTime();
export {};

declare const date: Date;
declare const originalDate: Date;
const result: Date = new Date(date.getTime());
const cloned: Date = new Date(originalDate.getTime());
export { result, cloned };

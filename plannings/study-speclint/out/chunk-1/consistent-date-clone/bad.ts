declare const date: Date;
declare const originalDate: Date;
new Date(date.getTime());
const cloned = new Date(originalDate.getTime());
export { cloned };

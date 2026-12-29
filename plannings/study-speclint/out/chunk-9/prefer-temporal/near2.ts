declare const stamps: string[];
declare const time: number;
const Iso = class extends Date { static override parse(text: string): number { return text.length; } };
const parsed: number[] = stamps.map(Date.parse);
const utc: (year: number, month?: number) => number = Date.UTC;
const lent: number = Date.parse.call(Date, '2024-01-01');
const elapsed: number = Date.now() - time;
const clock: DateConstructor = Date;
const result: ReturnType<typeof Date.parse> = Date.now();
function read(parse: typeof Date.parse) { return parse('2024-01-01').toFixed(0); }
export {};

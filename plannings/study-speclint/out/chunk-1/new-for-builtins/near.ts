declare const size: number;
const list: number[] = new Array<number>(size);
const build = (make: ArrayConstructor): unknown[] => make(size);
const read = (clock: DateConstructor): string => clock();
let now: ReturnType<typeof Date> = 'never';
const makers: ((length: number) => unknown[])[] = [Array];
const clocks: (() => string)[] = [Date];
const stamp: Date = new Date();
export {};

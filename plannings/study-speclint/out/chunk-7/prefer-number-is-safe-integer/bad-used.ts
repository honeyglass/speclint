declare const index: number, id: number, value: number;
declare const _: { isInteger(value: unknown): boolean };
const largeNumber = 9007199254740992;
const a: boolean = Number.isInteger(index);
const b: boolean = Number.isInteger(largeNumber);
const c: boolean = Number.isInteger(id);
const d: boolean = value % 1 === 0;
const e: boolean = _.isInteger(value);
export { a, b, c, d, e };

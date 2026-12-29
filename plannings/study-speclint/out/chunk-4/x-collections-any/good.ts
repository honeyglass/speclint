declare const anything: any;
declare const nothing: unknown;
const a: string[] = Object.keys(anything);
const b: string[] = Object.keys(nothing as object);
export { a, b };

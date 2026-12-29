declare const text: string;
const dashed = text.replaceAll('a', '-');
const a: string = dashed.replaceAll('b', '-');
const b: string = text.replaceAll('a', '-').replaceAll('b', '_');
const c: string = text.replaceAll(/[ab]/g, '-');
export {};

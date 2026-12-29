declare const text: string;
const a: string = text.replaceAll('\t', ' '.repeat(2));
const b: string = text.replace('a', String.raw`\n`);
let c = '-'.repeat(3); c = text;
export {};

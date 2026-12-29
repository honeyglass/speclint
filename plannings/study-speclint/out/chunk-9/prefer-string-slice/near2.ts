declare const str: string;
declare const anything: any;
const Label = class extends String { override substr(from: number): string { return super.slice(from); } };
const single: string = str.substring(0, 1);
const taken: (from: number, length?: number) => string = str.substr.bind(str);
const lent: string = String.prototype.substr.call(str, 1);
const loose: string = anything.slice(1);
const heads: string[] = ['ab'].map(word => word.substring(0, 1));
export {};

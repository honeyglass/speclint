declare const template: string;
declare const text: string;
declare const url: string;
declare const count: number;
declare function htmlEscape(value: string): string;
const a: string = template.replace('{url}', htmlEscape(url));
const b: string = template.replaceAll('{url}', htmlEscape(url));
const c: string = text.replaceAll('\t', '$&'.repeat(2));
export {};

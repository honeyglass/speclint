declare const template: string;
declare const text: string;
declare const url: string;
declare const count: number;
declare function htmlEscape(value: string): string;
template.replace('{url}', htmlEscape(url));
template.replaceAll('{url}', htmlEscape(url));
text.replaceAll('\t', '$&'.repeat(2));
export {};

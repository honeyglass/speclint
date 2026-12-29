declare const text: string, pattern: RegExp;
const parts = text.split(',');
const a: string = parts.join(';');
const b: string = text.replace(pattern, '-');
const c: string = text.replaceAll(',', ';');
export {};

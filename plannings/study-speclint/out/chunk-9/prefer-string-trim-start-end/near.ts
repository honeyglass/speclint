declare const text: string;
declare function use(value: { trimLeft(): string; trimRight(): string }): void;
const legacy: string | undefined = text.trimLeft?.();
const called: string = String.prototype.trimLeft.call(text);
const bound: () => string = text.trimRight.bind(text);
const start: string = text.trimStart();
use(text);
export {};

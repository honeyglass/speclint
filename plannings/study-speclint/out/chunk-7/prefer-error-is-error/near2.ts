declare const error: unknown;
declare const strict: boolean;
class ParseError extends Error { line = 0; }
class PlainError extends Error {}
export {};
const line: number = error instanceof ParseError ? error.line : 0;
const plain: boolean = error instanceof PlainError;
const text: string = error instanceof TypeError ? error.message : '';
const list: boolean = error instanceof Array;
const is = (value: unknown, type: ErrorConstructor): boolean => value instanceof type;
const Kind: ErrorConstructor = strict ? TypeError : RangeError;
const matches: boolean = error instanceof Kind;

/// <reference lib="esnext.error" />
declare const error: unknown;
export {};
const first: boolean = Error.isError(error);
const second: boolean = !Error.isError(error);
const third: boolean = error instanceof TypeError;

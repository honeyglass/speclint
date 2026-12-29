/// <reference lib="esnext.error" />
declare const error: unknown;
Error.isError(error);
!Error.isError(error);
error instanceof TypeError;
export {};

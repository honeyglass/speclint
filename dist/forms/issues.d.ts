import { RefusalError } from '#core';
export declare const caseUnparsed: (message: string, code: string) => RefusalError;
export declare const caseFailed: ({ cause }: {
    cause: Error;
}) => RefusalError;
export declare const fileUnparsed: (path: string, message: string) => RefusalError;

/** The path itself says its separator: ESLint hands out `C:\repo\json.ts` under Windows. */
export declare const partsOf: (path: string) => string[];
/** `suffix` is written with `/`, on every platform. */
export declare const endsWithPath: (path: string, suffix: string) => boolean;

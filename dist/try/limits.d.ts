/** The names a project takes from UTILS_MODULE alone. A further helper goes into TRY_HELPERS. */
export declare const TRY_NAMES: Set<unknown>;
/** The definitions that are no function or variable. Code reads an enum's member through its enum. */
export declare const NOT_VARIABLES: Set<string>;
export declare const CODE_ENDING: RegExp;
/** A folder and a file. A file name alone, such as `index.ts`, fits a file in every folder. */
export declare const REEXPORT_FILE = "[^/]/[^/]+$";
export declare const RELATIVE: RegExp;
/** Without `?`, `#`, `%`, `:`, `\` and `!`: behind those a URL or a bundler reads another path. */
export declare const PLAIN_PATH: RegExp;
/** Node resolves no `#` alone and none with `/` at its end. */
export declare const SUBPATH_IMPORT: RegExp;
/**
 * A definition: the steps Node refuses in a target of `imports` and in what `*` stands for, by
 * PACKAGE_TARGET_RESOLVE of https://nodejs.org/api/esm.html#resolution-algorithm-specification.
 */
export declare const REFUSED_STEPS: Set<string>;
/** The strings, numbers and words of RFC 8259. */
export declare const JSON_VALUE: RegExp;
/** What RFC 8259 allows around the values, each of them written as `0`. */
export declare const JSON_FRAME: RegExp;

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

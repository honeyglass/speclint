export declare const TRY_MODULE = "@honeyglass/utils/ts";
/** The names a project takes from TRY_MODULE alone. A further helper goes into TRY_HELPERS. */
export declare const TRY_NAMES: Set<unknown>;
/** The definitions that are no function or variable. Code reads an enum's member through its enum. */
export declare const NOT_VARIABLES: Set<string>;
export declare const CODE_ENDING: RegExp;
/** A folder and a file. A file name alone, such as `index.ts`, fits a file in every folder. */
export declare const REEXPORT_FILE = "[^/]/[^/]+$";
export declare const RELATIVE: RegExp;
/**
 * The sign a source starts with when it can be no package, such as `#core` and `$lib/try`: not `/`
 * or `\`, and no character of a package name. That is a URL-safe one, with `@` before a scope:
 * https://docs.npmjs.com/cli/configuring-npm/package-json#name. npm's own check,
 * validate-npm-package-name, takes for URL-safe what `encodeURIComponent` leaves as it is.
 */
export declare const ALIAS_SIGN: RegExp;
/** Without `?`, `#`, `%`, `:`, `\` and `!`: behind those a URL or a bundler reads another path. */
export declare const PLAIN_PATH: RegExp;

import { TRY_HELPERS } from '#core';

/** The names a project takes from UTILS_MODULE alone. A further helper goes into TRY_HELPERS. */
export const TRY_NAMES = new Set<unknown>([...TRY_HELPERS, 'anyError']);

/** The definitions that are no function or variable. Code reads an enum's member through its enum. */
export const NOT_VARIABLES = new Set<string>(['Type', 'TSEnumMemberName']);

export const CODE_ENDING = /\.([cm]?[jt]s|[jt]sx)$/;

/** A folder and a file. A file name alone, such as `index.ts`, fits a file in every folder. */
export const REEXPORT_FILE = '[^/]/[^/]+$';

export const RELATIVE = /^\.\.?(\/|$)/;

/** Without `?`, `#`, `%`, `:`, `\` and `!`: behind those a URL or a bundler reads another path. */
export const PLAIN_PATH = /^[\p{L}\p{M}\p{N} ._~@$()[\]+/-]*$/u;

/** Node resolves no `#` alone and none with `/` at its end. */
export const SUBPATH_IMPORT = /^#.*[^/]$/;

/**
 * A definition: the steps Node refuses in a target of `imports` and in what `*` stands for, by
 * PACKAGE_TARGET_RESOLVE of https://nodejs.org/api/esm.html#resolution-algorithm-specification.
 */
export const REFUSED_STEPS = new Set(['', '.', '..', 'node_modules']);

/** The strings, numbers and words of RFC 8259. */
export const JSON_VALUE =
  /"(?:[^"\\\p{Cc}]|\\(?:["\\/bfnrt]|u[\dA-Fa-f]{4}))*"|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[Ee][+-]?\d+)?|true|false|null/gu;

/** What RFC 8259 allows around the values, each of them written as `0`. */
export const JSON_FRAME = /^\uFEFF?(?:[0:{}[\] \n\r\t]|,(?![ \n\r\t]*[\]}]))*$/;

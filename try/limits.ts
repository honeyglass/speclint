import { TRY_HELPERS } from '#core';

export const TRY_MODULE = '@honeyglass/utils/ts';

/** The names a project takes from TRY_MODULE alone. A further helper goes into TRY_HELPERS. */
export const TRY_NAMES = new Set<unknown>([...TRY_HELPERS, 'anyError']);

/** The definitions that are no function or variable. Code reads an enum's member through its enum. */
export const NOT_VARIABLES = new Set<string>(['Type', 'TSEnumMemberName']);

export const CODE_ENDING = /\.([cm]?[jt]s|[jt]sx)$/;

/** A folder and a file. A file name alone, such as `index.ts`, fits a file in every folder. */
export const REEXPORT_FILE = '[^/]/[^/]+$';

export const RELATIVE = /^\.\.?(\/|$)/;

/**
 * The sign a source starts with when it can be no package, such as `#core` and `$lib/try`: not `/`
 * or `\`, and no character of a package name. That is a URL-safe one, with `@` before a scope:
 * https://docs.npmjs.com/cli/configuring-npm/package-json#name. npm's own check,
 * validate-npm-package-name, takes for URL-safe what `encodeURIComponent` leaves as it is.
 */
export const ALIAS_SIGN = /^(?![/\\]|@?[\w.!~*'()-])[\p{P}\p{S}]/u;

/** Without `?`, `#`, `%`, `:`, `\` and `!`: behind those a URL or a bundler reads another path. */
export const PLAIN_PATH = /^[\p{L}\p{M}\p{N} ._~@$()[\]+/-]*$/u;

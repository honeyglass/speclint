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

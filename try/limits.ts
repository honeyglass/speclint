import { TRY_HELPERS } from '#core';

export const TRY_MODULE = '@honeyglass/utils/ts';

/** The names a project takes from TRY_MODULE alone. A further helper goes into TRY_HELPERS. */
export const TRY_NAMES = new Set<unknown>([...TRY_HELPERS, 'anyError']);

/** The definitions that are no function or variable. Code reads an enum's member through its enum. */
export const NOT_VARIABLES = new Set<string>(['Type', 'TSEnumMemberName']);

export const CODE_ENDING = /\.([cm]?[jt]s|[jt]sx)$/;

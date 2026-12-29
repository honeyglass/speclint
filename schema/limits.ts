import { CODE_ENDING, UTILS_MODULE } from '#core';

export const PARSE_JSON = { file: UTILS_MODULE, helper: 'parseJson' };
export const SCHEMA_FILE = new RegExp(`\\.schema${CODE_ENDING.source}`);
export const ZOD_MODULE = /(^|\/)zod(\/|\.[cm]?[jt]s$|$)/;

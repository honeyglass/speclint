/** The nodes a value passes through unchanged. A conditional is not here: it passes its branches, not its test. */
export const PASSING = new Set([
  'AwaitExpression',
  'ChainExpression',
  'LogicalExpression',
  'TSAsExpression',
  'TSNonNullExpression',
  'TSSatisfiesExpression',
  'TSTypeAssertion',
]);

/** The assignments that hand a value on unchanged; `+=` makes a new one. */
export const PASSING_ASSIGNMENTS = new Set(['=', '??=', '||=', '&&=']);

/** The names a project takes from UTILS_MODULE alone. */
export const TRY_NAMES = ['$try', 'trySync$', 'anyError'];

/** Those of TRY_NAMES that answer the error of a call. */
export const TRY_HELPERS = new Set<unknown>(['$try', 'trySync$']);

export const UTILS_MODULE = '@honeyglass/utils/ts';

/** The files the compiler reads types from, a type declaration such as `api.d.mts` included. */
export const TYPED_FILE = /\.[cm]?tsx?$/;

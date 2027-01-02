import { ts } from './typescript.ts';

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

export const UTILS_PACKAGE = '@honeyglass/utils';

export const UTILS_MODULE = `${UTILS_PACKAGE}/ts`;

/**
 * The parts of an ES `import` or `export` that lead one name to another. Of all declarations TypeScript
 * follows as an alias, only these prove an origin. `* as utils` is none: it leads to a module.
 */
export const MODULE_LINKS = new Set([
  ts.SyntaxKind.ImportClause,
  ts.SyntaxKind.ImportSpecifier,
  ts.SyntaxKind.ExportSpecifier,
]);

/**
 * An export with an identifier as its name, as the compiler keys it. It keys its own entries with two
 * leading underscores or, as `export=`, with no identifier, and gives a name that starts with two a third.
 */
export const EXPORT_KEY = /^(?!__(?!_))[\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*$/u;

/** The nodes that hold a declaration as a statement of its own: no `export` before it, no head of a `for`. */
export const STATEMENT_HOLDERS = new Set(['Program', 'BlockStatement', 'SwitchCase']);

/** The tokens around the names in `const { $try } = await import('…')`, with a space between them. */
export const IMPORT_STATEMENT =
  /^const \{(?: ,)* \} = await import \( (?:'[^']*'|"[^"]*") \)(?: ;)?$/;

/** The files the compiler reads types from, a type declaration such as `api.d.mts` included. */
export const TYPED_FILE = /\.[cm]?tsx?$/;

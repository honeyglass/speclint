import { ts } from "./typescript.js";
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
export const TRY_HELPERS = new Set(['$try', 'trySync$']);
export const UTILS_MODULE = '@honeyglass/utils/ts';
/**
 * The names an `import` or `export` declaration of an ES module makes. Of all declarations TypeScript
 * follows as an alias, only these prove an origin, and a default export that is a bare name.
 */
export const MODULE_LINKS = new Set([
    ts.SyntaxKind.ImportClause,
    ts.SyntaxKind.ImportSpecifier,
    ts.SyntaxKind.NamespaceImport,
    ts.SyntaxKind.ExportSpecifier,
    ts.SyntaxKind.NamespaceExport,
]);
/** The files the compiler reads types from, a type declaration such as `api.d.mts` included. */
export const TYPED_FILE = /\.[cm]?tsx?$/;

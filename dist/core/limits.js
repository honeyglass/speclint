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
 * follows as an alias, only these prove an origin.
 */
export const MODULE_LINKS = new Set([
    ts.SyntaxKind.ImportClause,
    ts.SyntaxKind.ImportSpecifier,
    ts.SyntaxKind.NamespaceImport,
    ts.SyntaxKind.ExportSpecifier,
    ts.SyntaxKind.NamespaceExport,
]);
/**
 * An export with an identifier as its name, as the compiler keys it. It keys its own entries with two
 * leading underscores or, as `export=`, with no identifier, and gives a name that starts with two a third.
 */
export const EXPORT_KEY = /^(?!__(?!_))[\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*$/u;
/** What a property of a pattern may hold to prove an origin: a default would bring another value. */
export const PATTERN_PARTS = new Set(['Identifier', 'ObjectPattern']);
/** The files the compiler reads types from, a type declaration such as `api.d.mts` included. */
export const TYPED_FILE = /\.[cm]?tsx?$/;

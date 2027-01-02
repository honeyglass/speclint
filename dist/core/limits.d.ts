import { ts } from './typescript.ts';
/** The nodes a value passes through unchanged. A conditional is not here: it passes its branches, not its test. */
export declare const PASSING: Set<string>;
/** The assignments that hand a value on unchanged; `+=` makes a new one. */
export declare const PASSING_ASSIGNMENTS: Set<string>;
/** The names a project takes from UTILS_MODULE alone. */
export declare const TRY_NAMES: string[];
/** Those of TRY_NAMES that answer the error of a call. */
export declare const TRY_HELPERS: Set<unknown>;
export declare const UTILS_PACKAGE = "@honeyglass/utils";
export declare const UTILS_MODULE = "@honeyglass/utils/ts";
/**
 * The parts of an ES `import` or `export` that lead one name to another. Of all declarations TypeScript
 * follows as an alias, only these prove an origin. `* as utils` is none: it leads to a module.
 */
export declare const MODULE_LINKS: Set<ts.SyntaxKind>;
/**
 * An export with an identifier as its name, as the compiler keys it. It keys its own entries with two
 * leading underscores or, as `export=`, with no identifier, and gives a name that starts with two a third.
 */
export declare const EXPORT_KEY: RegExp;
/** The nodes that hold a declaration as a statement of its own: no `export` before it, no head of a `for`. */
export declare const STATEMENT_HOLDERS: Set<string>;
/** The tokens around the names in `const { $try } = await import('…')`, with a space between them. */
export declare const IMPORT_STATEMENT: RegExp;
/** The files the compiler reads types from, a type declaration such as `api.d.mts` included. */
export declare const TYPED_FILE: RegExp;

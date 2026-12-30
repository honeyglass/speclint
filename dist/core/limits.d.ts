import { ts } from './typescript.ts';
/** The nodes a value passes through unchanged. A conditional is not here: it passes its branches, not its test. */
export declare const PASSING: Set<string>;
/** The assignments that hand a value on unchanged; `+=` makes a new one. */
export declare const PASSING_ASSIGNMENTS: Set<string>;
/** The names a project takes from UTILS_MODULE alone. */
export declare const TRY_NAMES: string[];
/** Those of TRY_NAMES that answer the error of a call. */
export declare const TRY_HELPERS: Set<unknown>;
export declare const UTILS_MODULE = "@honeyglass/utils/ts";
/**
 * The names an `import` or `export` declaration of an ES module makes. Of all declarations TypeScript
 * follows as an alias, only these prove an origin, and a default export that is a bare name.
 */
export declare const MODULE_LINKS: Set<ts.SyntaxKind>;
/** The files the compiler reads types from, a type declaration such as `api.d.mts` included. */
export declare const TYPED_FILE: RegExp;

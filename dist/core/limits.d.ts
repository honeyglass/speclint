/** The nodes a value passes through unchanged. A conditional is not here: it passes its branches, not its test. */
export declare const PASSING: Set<string>;
/** The assignments that hand a value on unchanged; `+=` makes a new one. */
export declare const PASSING_ASSIGNMENTS: Set<string>;
export declare const TRY_HELPERS: Set<unknown>;
export declare const UTILS_MODULE = "@honeyglass/utils/ts";
export declare const CODE_ENDING: RegExp;

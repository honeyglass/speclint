/**
 * The code with every name it declares renamed, but those of `keep`. A name another file reads
 * keeps its spelling there, and so does the key of a shorthand property, so the renamed code
 * means what the original means.
 */
export declare const renamed: (code: string, keep: string[]) => string;

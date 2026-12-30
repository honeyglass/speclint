/** The fields of a node where the language takes a name, also one written as a string. */
export declare const NAME_FIELDS: Set<string>;
/** The fields of a node that hold types and no value, by the syntax tree of typescript-eslint. */
export declare const TYPE_FIELDS: Set<string>;
/**
 * The nodes that hold an expression, by ESTree and typescript-eslint. A name that is read in any other
 * one, as in `import run = $try`, is no use that proves an origin.
 */
export declare const EXPRESSION_HOLDERS: Set<string>;

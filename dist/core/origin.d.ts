import type { Rule, Scope } from './eslint.ts';
import type { Ancestor, Types } from './resolver.ts';
/**
 * The helper of UTILS_MODULE a name stands for, if any, and the place that declares the value.
 * `importable` holds the helpers that an import of UTILS_MODULE gives in the linted file.
 */
export type Origin = {
    helper?: string | undefined;
    place?: string | undefined;
    importable?: string[];
};
/** The origin of what an import, or the pattern of an awaited `import()`, names. */
export declare const originOf: (context: Rule.RuleContext, types: Types, def: Scope.Definition) => Origin;
/** The origin of a name without a definition in the file, such as the one of an `export … from`. */
export declare const originAt: (context: Rule.RuleContext, types: Types, node: Ancestor) => Origin;
/** The origin of what a member access, or a property of a pattern, reads from a module. */
export declare const originOfMember: (context: Rule.RuleContext, types: Types, node: Ancestor) => Origin;
/** Whether a name without a definition in the file stands for a type alone, as a global interface. */
export declare const isTypeAt: (types: Types, node: Ancestor) => boolean;
/** The helper a call runs, past an import, a namespace and an `import()`. */
export declare const calledHelper: (context: Rule.RuleContext, types: Types, callee: Ancestor) => string | undefined;
/** The texts a key can be by its type, with `undefined` for a part of the type that names none. */
export declare const textsOf: (types: Types, key: Ancestor) => (string | undefined)[];

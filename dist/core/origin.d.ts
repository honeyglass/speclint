import type { Rule, Scope } from './eslint.ts';
import type { Ancestor, Types } from './resolver.ts';
/**
 * The helper of UTILS_MODULE a name stands for, if any, and the place that declares the value.
 * With `isUnresolved`, an import of UTILS_MODULE in the linted file does not reach the package.
 */
export type Origin = {
    helper?: string | undefined;
    place?: string | undefined;
    isUnresolved?: boolean;
};
/** The origin of what a definition names. */
export declare const originOf: (context: Rule.RuleContext, types: Types | undefined, def: Scope.Definition) => Origin;
/** The origin of a name without a definition in the file, such as the one of an `export … from`. */
export declare const originAt: (context: Rule.RuleContext, types: Types | undefined, node: Ancestor) => Origin;
/** Whether a name without a definition in the file stands for a type alone, as a global interface. */
export declare const isTypeAt: (types: Types | undefined, node: Ancestor) => boolean;
/** The helper a call runs, past an import, a namespace, a `require` and an `import()`. */
export declare const calledHelper: (context: Rule.RuleContext, types: Types, callee: Ancestor) => string | undefined;
/** The name a definition takes from a module, by an import, a `require` or an `import()`. */
export declare const takenName: (context: Rule.RuleContext, def: Scope.Definition) => string | number | bigint | boolean | RegExp | null | undefined;

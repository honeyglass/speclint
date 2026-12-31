import type { Rule, Scope } from './eslint.ts';
import type { Ancestor, Types } from './resolver.ts';
type ExportSpecifier = Extract<Ancestor, {
    type: 'ExportSpecifier';
}>;
/**
 * The helper of UTILS_MODULE a name stands for, if any, and the place that declares the value.
 * `importable` holds the helpers that an import of UTILS_MODULE gives in the linted file.
 */
export type Origin = {
    helper?: string | undefined;
    place?: string | undefined;
    importable?: string[];
};
/**
 * The origin of a name the file declares. Two declarations prove one: `import { $try } from '…'` and
 * `const { $try } = await import('…')`.
 */
export declare const originOf: (context: Rule.RuleContext, types: Types, def: Scope.Definition) => Origin;
/** The origin of a name in an `export … from`. One form proves it: `export { $try } from '…'`. */
export declare const originOfExport: (context: Rule.RuleContext, types: Types, { local, exported }: ExportSpecifier) => Origin;
/** Whether a name without a definition in the file stands for a type alone, as a global interface. */
export declare const isTypeAt: (types: Types, node: Ancestor) => boolean;
/**
 * The helper a call runs by a name that an import or `const { $try } = await import('…')` declares. It
 * takes a renamed import too: that lets nothing through, and `tryimport` reports the new name.
 */
export declare const calledHelper: (context: Rule.RuleContext, types: Types, callee: Ancestor) => string | undefined;
export {};

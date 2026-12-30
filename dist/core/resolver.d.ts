import type { Rule, Scope } from './eslint.ts';
import type { ts } from './typescript.ts';
export type Ancestor = ReturnType<Rule.RuleContext['sourceCode']['getAncestors']>[number];
type Identifier = Extract<Ancestor, {
    type: 'Identifier';
}>;
type Usage = {
    value: Ancestor;
    parent: Ancestor | undefined;
};
export declare const variableOf: (context: Rule.RuleContext, node: Ancestor & {
    name: string;
}) => Scope.Variable | undefined;
/** The name a module exports, so a rule reads `$try` for `import { $try as attempt }`. */
export declare const originalName: (context: Rule.RuleContext, node: Ancestor) => string | number | bigint | boolean | RegExp | null | undefined;
export declare const stringOf: (context: Rule.RuleContext, node: Ancestor) => string | undefined;
/** The text of a string literal, or of a template without expressions. */
export declare const literalOf: (node: Ancestor) => string | undefined;
export declare const originalNode: (context: Rule.RuleContext, node: Ancestor) => Ancestor;
export declare const initOf: (context: Rule.RuleContext, node: Ancestor) => Ancestor | null | undefined;
export declare const keyOf: (context: Rule.RuleContext, node: Ancestor) => string | undefined;
/** The node that uses a value, past those that pass it through, and the value as that node holds it. */
export declare const usageOf: (context: Rule.RuleContext, node: Ancestor) => Usage;
export declare const readsOf: (context: Rule.RuleContext, node: Ancestor) => Identifier[];
export declare const readsOfVariable: (variable: Scope.Variable) => Identifier[];
export declare const isInFunction: (context: Rule.RuleContext, node: Ancestor, name: string) => boolean;
/**
 * Ask for the type of a value itself, never for the contextual type of a callback: on one file
 * that took over 40 seconds, where the type of a value takes milliseconds.
 */
export declare const typesOf: (context: Rule.RuleContext, rule: string) => {
    program: ts.Program;
    checker: ts.TypeChecker;
    nodeOf: (node: Ancestor) => ts.Node;
    typeOf: (node: Ancestor) => ts.Type;
};
/** The types of the file, or none where the run has no program for it. */
export declare const typesIn: (context: Rule.RuleContext) => {
    program: ts.Program;
    checker: ts.TypeChecker;
    nodeOf: (node: Ancestor) => ts.Node;
    typeOf: (node: Ancestor) => ts.Type;
} | undefined;
export type Types = ReturnType<typeof typesOf>;
/** The class or the interface a type is an instance of, whose bases `getBaseTypes` answers. */
export declare const declaredOf: ({ checker }: Types, type: ts.Type) => ts.InterfaceType | undefined;
export declare const isBuiltin: ({ program }: Types, type: ts.Type, name: string) => boolean;
export {};

import type { Rule } from './eslint.ts';
import type { Ancestor } from './resolver.ts';
/** With a second argument, `{ or, expected }`, `$try` answers no error: it throws each one nobody expects. */
export declare const isTryCall: (context: Rule.RuleContext, node: Ancestor) => boolean;
/** A second argument changes what the promise holds, so this takes any number of them. */
export declare const isAsyncTryCall: (context: Rule.RuleContext, node: Ancestor) => boolean;
/** The nodes that stand for the error of a `$try` call, those that only hand it to an alias included. */
export declare const errorsOf: (context: Rule.RuleContext, call: Ancestor) => Ancestor[];
/** Where the error of a `$try` call first stands: `result.error`, or the property of a pattern. */
export declare const errorSourcesOf: (context: Rule.RuleContext, call: Ancestor) => Ancestor[];
/** What a declaration or an assignment gives a value to: a name, a pattern or a member. */
export declare const targetOf: (context: Rule.RuleContext, node: Ancestor) => Ancestor | undefined;

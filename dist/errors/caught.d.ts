import type { Ancestor, Rule } from '#core';
/** Every node that holds one of these errors: past a name it goes to, but past no cast. */
export declare const rethrownOf: (context: Rule.RuleContext, errors: Ancestor[]) => Set<Ancestor>;
/** What each assignment gives a name, its declaration included; for a pattern the property inside it. */
export declare const assignedTo: (context: Rule.RuleContext, name: Ancestor & {
    name: string;
}) => Ancestor[];
/** The annotation of a name. The one of a `catch` can only be `unknown` or `any`, so it counts as none. */
export declare const annotationOf: (context: Rule.RuleContext, node: Ancestor) => "none" | "unknown" | "other";

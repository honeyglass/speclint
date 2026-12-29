import type { Rule } from '#core';
declare const _default: {
    meta: {
        type: "problem";
        docs: {
            description: string;
            url: string;
            requiresTypeChecking: true;
        };
        messages: {
            then: string;
            catch: string;
        };
        schema: never[];
    };
    create: (context: Rule.RuleContext) => Rule.RuleListener;
};
export default _default;

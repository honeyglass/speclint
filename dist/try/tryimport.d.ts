import type { Rule } from '#core';
declare const _default: {
    meta: {
        type: "problem";
        docs: {
            description: string;
            url: string;
        };
        messages: {
            origin: string;
            untyped: string;
        };
        schema: never[];
    };
    create: (context: Rule.RuleContext) => Rule.RuleListener;
};
export default _default;

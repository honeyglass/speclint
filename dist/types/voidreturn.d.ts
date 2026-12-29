import type { Rule } from '#core';
declare const _default: {
    meta: {
        type: "suggestion";
        docs: {
            description: string;
            url: string;
        };
        messages: {
            returnType: string;
        };
        schema: never[];
    };
    create: (context: Rule.RuleContext) => Rule.RuleListener;
};
export default _default;

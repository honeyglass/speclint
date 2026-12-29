import type { Rule } from '#core';
declare const _default: {
    meta: {
        type: "problem";
        docs: {
            description: string;
            url: string;
        };
        messages: {
            parse: string;
        };
        schema: {
            type: "object";
            properties: {
                file: {
                    type: "string";
                    description: string;
                };
                helper: {
                    type: "string";
                    description: string;
                };
            };
            required: string[];
            additionalProperties: false;
        }[];
    };
    create: (context: Rule.RuleContext) => Rule.RuleListener;
};
export default _default;

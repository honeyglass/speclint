import type { Rule } from '#core';
declare const _default: {
    meta: {
        type: "problem";
        docs: {
            description: string;
            url: string;
        };
        messages: {
            source: string;
            declared: string;
            alias: string;
            reexport: string;
        };
        schema: {
            type: "object";
            properties: {
                reexport: {
                    type: "string";
                    pattern: string;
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

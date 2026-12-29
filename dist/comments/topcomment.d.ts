import type { Rule } from '#core';
declare const _default: {
    meta: {
        type: "suggestion";
        docs: {
            description: string;
            url: string;
        };
        messages: {
            top: string;
        };
        schema: {
            anyOf: {
                type: "object";
                properties: {
                    allow: {
                        type: "array";
                        items: {
                            type: "string";
                            format: string;
                        };
                        description: string;
                    };
                };
                additionalProperties: false;
            }[];
        }[];
    };
    create: (context: Rule.RuleContext) => Rule.RuleListener;
};
export default _default;

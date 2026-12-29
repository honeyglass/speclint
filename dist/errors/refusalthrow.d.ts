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
            refusal: string;
            classes: string;
            branch: string;
            const: string;
        };
        schema: {
            type: "object";
            properties: {
                classes: {
                    type: "array";
                    items: {
                        type: "string";
                        minLength: number;
                    };
                    minItems: number;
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

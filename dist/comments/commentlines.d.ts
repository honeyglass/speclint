import type { Rule, SourceCode } from '#core';
type Comment = ReturnType<SourceCode['getAllComments']>[number];
declare const _default: {
    meta: {
        type: "suggestion";
        docs: {
            description: string;
            url: string;
        };
        messages: {
            long: string;
        };
        schema: never[];
    };
    create: (context: Rule.RuleContext) => Rule.RuleListener;
};
export default _default;
/** The text TypeScript reads the tags of a comment from. */
export declare const jsDocOf: ({ type, value }: Comment) => string | null;

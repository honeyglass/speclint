import { ALLOWED, IMPORTS } from "./limits.js";
export default {
    meta: {
        type: 'suggestion',
        docs: {
            description: 'Write a comment at the code it explains, not at the top of the file.',
            url: 'https://github.com/honeyglass/speclint#honeyglassspeclinttopcomment',
        },
        messages: {
            top: "This comment stands at the top of the file and not at the code it explains, so whoever changes that code can miss it, and it goes out of date. Move each reason it gives to the declaration that carries it, on the line directly above, and drop what the code already shows. If a tool reads the comment here, name it in the rule's option 'allow'.",
        },
        schema: [
            {
                // Inside `anyOf`, ESLint's error for a wrong pattern also shows the option that holds it.
                anyOf: [
                    {
                        type: 'object',
                        properties: {
                            allow: {
                                type: 'array',
                                items: { type: 'string', format: 'regex' },
                                description: "regular expressions for further comments that may stand at the top, matched against the comment's text without its markers, such as '^@format$'",
                            },
                        },
                        additionalProperties: false,
                    },
                ],
            },
        ],
    },
    create: (context) => {
        const { sourceCode } = context;
        const option = context.options[0];
        const allow = isAllow(option) ? option.allow.map(pattern => new RegExp(pattern)) : [];
        const isAllowed = (comment) => ALLOWED.some(pattern => pattern.test(sourceCode.getText(comment))) ||
            allow.some(pattern => pattern.test(textOf(comment)));
        return {
            Program: () => {
                for (const comment of topOf(sourceCode)) {
                    if (isAllowed(comment))
                        continue;
                    context.report({ loc: sourceCode.getLoc(comment), messageId: 'top' });
                }
            },
        };
    },
};
// The key is enough here: ESLint has checked the option against `schema` before.
const isAllow = (option) => typeof option === 'object' && option !== null && 'allow' in option;
// A JSDoc block starts with one more star.
const textOf = ({ value }) => value.replace(/^[\s*]+/, '').trimEnd();
const topOf = (source) => {
    const [statement] = source.ast.body;
    // The node of `@sealed export class A {}` starts at `export`, so the first token decides.
    const [first] = source.ast.tokens;
    if (statement === undefined || first === undefined)
        return [];
    const comments = source.getCommentsBefore(first);
    if (IMPORTS.has(statement.type))
        return comments;
    const last = comments.findLastIndex((comment, i) => {
        const next = comments[i + 1] ?? first;
        return source.getLoc(next).start.line - source.getLoc(comment).end.line > 1;
    });
    return comments.slice(0, last + 1);
};

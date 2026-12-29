import { NO_BREAK_AFTER, NO_BREAK_BEFORE } from "./limits.js";
import { parsed } from "./parsed.js";
/** The code with a comment between every two tokens, and a newline wherever one is harmless. */
export const spread = (code) => {
    const source = parsed(code);
    const { tokens } = source.ast;
    const spreadTokens = tokens.map((token, i) => {
        const before = tokens[i - 1];
        // The value of a private name lacks its '#', which only the text holds.
        const text = source.getText(token);
        return before === undefined ? text : `${gapOf(source, before, token)}${text}`;
    });
    const start = tokens[0]?.range[0] ?? 0;
    const end = tokens.at(-1)?.range[1] ?? 0;
    return `${source.text.slice(0, start)}${spreadTokens.join('')}${source.text.slice(end)}`;
};
// A gap that holds a comment of the case stays, since a rule may be about that comment.
const gapOf = (source, before, token) => {
    const gap = source.text.slice(before.range[1], token.range[0]);
    if (source.commentsExistBetween(before, token))
        return gap;
    // Where the case has a newline itself, the newline may be what ends its statement.
    const isBreaking = gap.includes('\n') || canBreak(source, before, token);
    return isBreaking ? '\n/* between */\n' : ' /* between */ ';
};
const canBreak = (source, before, token) => {
    const isBound = NO_BREAK_AFTER.has(before.value) ||
        NO_BREAK_BEFORE.has(token.value) ||
        isContextual(before, token) ||
        isBoundInType(source, before, token);
    return isBound === false;
};
// An identifier with another word behind it on its line is a keyword only there, such as
// `override` or `using`; before a newline the parser reads it as a name.
const isContextual = (before, token) => before.type === 'Identifier' && token.type !== 'Punctuator';
// Only in these two places does a newline after `const` or before `extends` break the syntax.
const isBoundInType = (source, before, token) => (before.value === 'const' && nodeTypeAt(source, before) === 'TSTypeParameter') ||
    (token.value === 'extends' && nodeTypeAt(source, token) === 'TSConditionalType');
// ESLint's types know no node of TypeScript, so the type is a plain string.
const nodeTypeAt = (source, token) => source.getNodeByRangeIndex(token.range[0])?.type;

import type { AST } from '#core';
import type { SourceCode } from './eslint.ts';
import { NO_BREAK_AFTER, NO_BREAK_BEFORE } from './limits.ts';
import { parsed } from './parsed.ts';

/** The code with a comment between every two tokens, and a newline wherever one is harmless. */
export const spread = (code: string) => {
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
const gapOf = (source: SourceCode, before: AST.Token, token: AST.Token) => {
  if (source.commentsExistBetween(before, token))
    return source.text.slice(before.range[1], token.range[0]);
  const isInline =
    NO_BREAK_AFTER.has(before.value) ||
    NO_BREAK_BEFORE.has(token.value) ||
    isConditional(source, token);
  return isInline ? ' /* between */ ' : '\n/* between */\n';
};

// TypeScript reads a newline before the `extends` of a conditional type as the end of the type.
const isConditional = (source: SourceCode, token: AST.Token) => {
  // ESLint's types know no node of TypeScript.
  const type: string | undefined = source.getNodeByRangeIndex(token.range[0])?.type;
  return token.value === 'extends' && type === 'TSConditionalType';
};

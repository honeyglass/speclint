import type { Rule, SourceCode } from '#core';
import { ts } from '#core';
import { MAX_TEXT_LINES } from './limits.ts';

type Comment = ReturnType<SourceCode['getAllComments']>[number];

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Write a comment in up to 5 lines of text.',
      url: 'https://github.com/honeyglass/speclint#honeyglassspeclintcommentlines',
    },
    messages: {
      long: 'This comment has {{count}} lines of text, and a comment has up to {{max}}: a longer one says several things, and a reader cannot tell which of them concerns the code below. Drop what the code, a type or a test already shows, and move each reason that concerns other code directly above that code.',
    },
    schema: [],
  },
  create: (context): Rule.RuleListener => {
    const { sourceCode } = context;
    return {
      Program: () => {
        for (const { first, last, count } of groupsOf(sourceCode)) {
          if (count <= MAX_TEXT_LINES) continue;
          const { start } = sourceCode.getLoc(first);
          const { end } = sourceCode.getLoc(last);
          const data = { count: `${count}`, max: `${MAX_TEXT_LINES}` };
          context.report({ loc: { start, end }, messageId: 'long', data });
        }
      },
    };
  },
} satisfies Rule.RuleModule;

const groupsOf = (source: SourceCode) => {
  const groups: { first: Comment; last: Comment; count: number }[] = [];
  for (const comment of source.getAllComments()) {
    const count = textLinesIn(comment);
    const group = groups.at(-1);
    if (group === undefined || isNextLine(source, group.last, comment) === false) {
      groups.push({ first: comment, last: comment, count });
      continue;
    }
    group.last = comment;
    group.count += count;
  }
  return groups;
};

const isNextLine = (source: SourceCode, before: Comment, comment: Comment) =>
  isLineAlone(source, before) &&
  isLineAlone(source, comment) &&
  source.getLoc(comment).start.line - source.getLoc(before).end.line === 1;

// A comment behind code explains that code, and the lines below it explain the code below them.
const isLineAlone = (source: SourceCode, comment: Comment) => {
  const { line, column } = source.getLoc(comment).start;
  return comment.type === 'Line' && source.lines[line - 1]?.slice(0, column).trim() === '';
};

const textLinesIn = (comment: Comment) => {
  const jsDoc = jsDocOf(comment);
  if (jsDoc === null) return filledLines(comment.value).length;
  return filledLines(withoutTypes(jsDoc)).filter(line => line.startsWith('@') === false).length;
};

/** The text TypeScript reads the tags of a comment from. */
export const jsDocOf = ({ type, value }: Comment) => {
  // Only a block comment has tags. ESLint gives a '#!' line the type 'Shebang'.
  if (type !== 'Block') return null;
  // The line break keeps a value that starts with '/' from closing the comment. Behind a
  // space, TypeScript reads the star of a value such as '*@type' as text, and then no tag there.
  return `/**\n${value} */`;
};

const filledLines = (text: string) =>
  text
    .split(/[\r\n\u2028\u2029]/)
    .map(line => line.replace(/^[\s*!/]+/, ''))
    .filter(line => line !== '');

// A tag's type may take several lines. TypeScript's parser says where it ends: a brace also stands
// in a string and in text, so counting braces takes text for a type.
const withoutTypes = (text: string) => {
  const source = ts.createSourceFile('sample.js', `${text}\nlet a;`, ts.ScriptTarget.Latest, true);
  const [host] = source.statements;
  const types = ts.getJSDocTags(host).flatMap(tag => typesIn(tag, text));
  return types.reduceRight((rest, { pos, end }) => rest.slice(0, pos) + rest.slice(end), text);
};

const typesIn = (node: ts.Node, text: string): ts.Node[] => {
  if (isBracedType(node, text)) return hasError(node) ? [] : [node];
  const types: ts.Node[] = [];
  ts.forEachChild(node, child => {
    types.push(...typesIn(child, text));
  });
  return types;
};

// TypeScript also makes such a node, without braces, of the tags below `@param {Object} a`.
const isBracedType = (node: ts.Node, text: string) => {
  const isType = ts.isJSDocTypeExpression(node) || ts.isNamedImports(node);
  return isType && text.slice(node.pos, node.end).trimStart().startsWith('{');
};

const hasError = (node: ts.Node): boolean =>
  (node.flags & ts.NodeFlags.ThisNodeHasError) !== 0 || ts.forEachChild(node, hasError) === true;

import type { Rule, SourceCode } from '#core';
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

const textLinesIn = ({ type, value }: Comment) => {
  const lines = value
    .split(/[\r\n\u2028\u2029]/)
    .map(line => line.replace(/^[\s*!/]+/, ''))
    .filter(line => line !== '');
  return type === 'Line' ? lines.length : withoutTags(lines).length;
};

const withoutTags = (lines: string[]) => {
  let depth = 0;
  return lines.filter(line => {
    // The type of a tag may go on over several lines, as in `@typedef {{`.
    const isInType = depth > 0 || /^@\w+\s*\{/.test(line);
    if (isInType) depth += line.split('{').length - line.split('}').length;
    return isInType === false && line.startsWith('@') === false;
  });
};

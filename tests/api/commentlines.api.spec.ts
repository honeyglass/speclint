import assert from 'node:assert/strict';
import { it } from 'node:test';
import { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { commentlines } from '#comments';
import type { Spec } from '#tester';
import { runSpec } from '#tester';
import { jsDocOf } from '../../comments/commentlines.ts';

const TEXT = ['It counts bytes.', 'One.', 'Two.', 'Three.', 'Four.', 'Five.', 'Six.', 'Seven.'];
const CODE = 'const a = 1;';

const line = (count: number) =>
  TEXT.slice(0, count)
    .map(text => `// ${text}`)
    .join('\n');
const starred = (count: number) =>
  TEXT.slice(0, count)
    .map(text => ` * ${text}`)
    .join('\n');
const bare = (count: number) => TEXT.slice(0, count).join('\n');
const long = (count: number) => ({ messageId: 'long', data: { count, max: 5 } });

const spec = {
  rule: commentlines,
  valid: [
    ``,
    CODE,
    `// One.\n${CODE}`,
    `/* One. */ ${CODE}`,
    `/** One. */\n${CODE}`,
    `/***/\n${CODE}`,
    `/*\n\n\n\n\n\n\n*/\n${CODE}`,

    `${line(5)}\n${CODE}`,
    `/*\n${bare(5)}\n*/\n${CODE}`,
    `/*\n${starred(5)}\n */\n${CODE}`,
    `/**\n${starred(5)}\n */\n${CODE}`,
    `/** ${bare(5)} */\n${CODE}`,
    `/**\r\n${starred(5).replaceAll('\n', '\r\n')}\r\n */\r\n${CODE}\r\n`,
    `${line(5).replaceAll('\n', '\r\n')}\r\n${CODE}\r\n`,
    `/*!\n${starred(5)}\n */\n${CODE}`,
    `/*******\n${starred(5)}\n *******/\n${CODE}`,

    `/**\n${starred(2)}\n *\n${starred(2)}\n *\n * End.\n */\n${CODE}`,
    `/*\n${bare(3)}\n\n  \t\n${bare(2)}\n*/\n${CODE}`,
    `/// One.\n///\n${line(4)}\n${CODE}`,
    `${line(2)}\n//\n${line(2)}\n//  \n// End.\n${CODE}`,

    `/**\n${starred(5)}\n * @param {string} a\n * @param {string} b\n * @returns {string}\n */\n${CODE}`,
    `/**\n * @param {string} a\n * @param {string} b\n * @param {string} c\n * @param {string} d\n * @param {string} e\n * @returns {string}\n */\n${CODE}`,
    `/*\n${bare(5)}\n@license MIT\n*/\n${CODE}`,
    `/** @typedef {{\n *   a: string,\n *   b: { c: string },\n *   d: string,\n *   e: string,\n *   f: string,\n *   g: string,\n * }} Item */\n${CODE}`,
    `/**@typedef {{\n *   a: string,\n *   b: string,\n *   c: string,\n *   d: string,\n *   e: string,\n *   f: string,\n * }} Item */\n${CODE}`,
    `/**\n${starred(5)}\n * @type {{\n *   a: string,\n *   b: string,\n * }}\n */\n${CODE}`,
    `/**\n * @param {string} close such as "}"\n * @import {\n *   A,\n *   B,\n *   C,\n *   D,\n *   E,\n *   F,\n * } from './a.ts'\n */\n${CODE}`,
    `/**\n * @param {{\n *   open: '{',\n *   close: '}',\n *   both: '}}',\n *   d: string,\n *   e: string,\n *   f: string,\n * }=} a\n */\n${CODE}`,
    `/***\n * @import D, {\n *   A,\n *   B,\n *   C,\n *   D,\n *   E,\n *   F,\n * } from './a.ts'\n */\n${CODE}`,
    `/*/\n * @type {{\n *   a: string,\n *   b: string,\n *   c: string,\n *   d: string,\n *   e: string,\n *   f: string,\n * }}\n */\n${CODE}`,
    `/**\n * @typedef {Object} Item\n * @property {{\n *   a: string,\n *   b: string,\n *   c: string,\n *   d: string,\n *   e: string,\n *   f: string,\n * }} size\n */\n${CODE}`,

    `${line(5)}\n\n${line(5)}\n${CODE}`,
    `${line(5)}\n  \t\n${line(1)}\n${CODE}`,
    `${line(5)}\n${CODE}\n${line(5)}\nconst b = 1;`,
    `${CODE} // It counts bytes.\n${line(5)}\nconst b = 1;`,
    `${line(5)}\n${CODE} // It counts bytes.`,
    `const a = 1; // One.\nconst b = 1; // Two.\nconst c = 1; // Three.\nconst d = 1; // Four.\nconst e = 1; // Five.\nconst f = 1; // Six.`,
    `/* It counts bytes. */ // One.\n${line(5)}\n${CODE}`,

    `/**\n${starred(5)}\n */\n${line(5)}\n${CODE}`,
    `${line(5)}\n/* It counts bytes. */\n${CODE}`,
    `/*\n${bare(5)}\n*/\n/*\n${bare(5)}\n*/\n${CODE}`,

    `#!/usr/bin/env node\n${line(5)}\n${CODE}`,
    `const a = \`\n${line(6)}\n\`;`,
  ].map(code => ({ code })),
  invalid: [
    ...[
      `${line(6)}\n${CODE}`,
      `/*\n${bare(6)}\n*/\n${CODE}`,
      `/*\n${starred(6)}\n */\n${CODE}`,
      `/**\n${starred(6)}\n */\n${CODE}`,
      `/** ${bare(6)} */\n${CODE}`,
      `/**\r\n${starred(6).replaceAll('\n', '\r\n')}\r\n */\r\n${CODE}\r\n`,
      `${line(6).replaceAll('\n', '\r\n')}\r\n${CODE}\r\n`,
      `/*${bare(6).replaceAll('\n', '\r')}*/\n${CODE}`,

      `/**\n${starred(3)}\n *\n${starred(3)}\n */\n${CODE}`,
      `${line(3)}\n//\n${line(3)}\n${CODE}`,
      `${line(1)}\n  ${line(1)}\n\t${line(4)}\n${CODE}`,

      `/**\n${starred(6)}\n * @param {string} a\n */\n${CODE}`,
      `/**\n${starred(5)}\n * @param {string} a\n *   its name\n */\n${CODE}`,
      `/**\n${starred(4)}\n * @example\n * const b = a;\n * read(b);\n */\n${CODE}`,
      `/**\n * @type {{ a: string }}\n${starred(6)}\n */\n${CODE}`,
      `/**\n * @type {{\n *   a: string,\n * }}\n${starred(6)}\n */\n${CODE}`,
      `/**\n${starred(5)}\n * Mail to a@b.example.\n */\n${CODE}`,
      `/**\n * It takes the form {\n${starred(5)}\n */\n${CODE}`,
      `/**\n * @param {string} a - the text before a "{"\n${starred(6)}\n */\n${CODE}`,
      `/**\n * @type {'{'}\n${starred(6)}\n */\n${CODE}`,
      `/**\n * @param {string} [open="{"] the mark\n${starred(6)}\n */\n${CODE}`,
      `/**\n * @note {\n${starred(6)}\n */\n${CODE}`,
      `/**\n * @type {'{'}\n${starred(5)}\n * It ends at a "}".\n */\n${CODE}`,
      `/**\n * @param {string} a - from "{"\n${starred(5)}\n * to "}"\n */\n${CODE}`,
      `/**\n * @note {\n${starred(6)}\n * @note }\n */\n${CODE}`,
      `/**\n * @type {\n${starred(5)}\n * End. }\n */\n${CODE}`,
      `/**\n * @type {{\n${starred(5)}\n * End. }}\n */\n${CODE}`,
      `/**\n * @type {{\n *   a: string,\n${starred(5)}\n */\n${CODE}`,
      `/**\n * @type {string} {@link a} {\n${starred(6)}\n */\n${CODE}`,
      `/**\n * @type {{\n *   a: ,\n *   b: string,\n *   c: string,\n *   d: string,\n *   e: string,\n * }}\n */\n${CODE}`,
      `/**\n * @param {{\n *   a: string,\n * }} b\n${starred(6)}\n * @param {{\n *   a: string,\n * }} c\n */\n${CODE}`,
      `/**\n * @type\n * One\n${starred(5)}\n */\n${CODE}`,
      `/**\n * @param {Object} a\n${starred(6)}\n * @param {string} a.b\n */\n${CODE}`,
      `/**\n * @param {Object} a\n * @param {string} a.b\n${starred(6)}\n * @param {string} a.c\n */\n${CODE}`,
      `${line(5)}\n// @param a\n${CODE}`,
      `${line(5)}\n// @ts-expect-error the package has no types\n${CODE}`,

      `${CODE} // It counts bytes.\n${line(6)}\nconst b = 1;`,
      `${CODE} /*\n${bare(6)}\n*/`,
      line(6),
      `${CODE}\n${line(6)}`,
      `function a() {\n  ${line(6)}\n}`,

      `/*!\n${starred(6)}\n */\n${CODE}`,
      `/**\n * @license MIT\n${starred(6)}\n */\n${CODE}`,
      `/* eslint\n  no-var: "error",\n  eqeqeq: "error",\n  no-eval: "error",\n  no-with: "error",\n  no-empty: "error" */\n${CODE}`,
    ].map(code => ({ code, errors: [long(6)] })),

    { code: `${line(8)}\n${CODE}`, errors: [long(8)] },
    { code: `${line(6)}\n\n${line(7)}\n${CODE}`, errors: [long(6), long(7)] },
    { code: `/*\n${bare(6)}\n*/\n${line(7)}\n${CODE}`, errors: [long(6), long(7)] },
  ],
} satisfies Spec;

it('reports a comment with more than five lines of text', () => {
  assert.deepEqual(runSpec('commentlines', spec), []);
});

const commentsIn = (code: string) => {
  const linter = new Linter();
  linter.verify(code, {});
  return linter.getSourceCode().getAllComments();
};

it('hands no text to TypeScript for a line comment and for a "#!" line', () => {
  const comments = commentsIn(`#!/usr/bin/env node\n// One.\n${CODE}`);
  assert.deepEqual(
    comments.map(comment => jsDocOf(comment)),
    [null, null],
  );
});

it('ends the text of a block comment with a space and the closing mark', () => {
  const comments = commentsIn(`/* One. */\n${CODE}`);
  assert.deepEqual(
    comments.map(comment => jsDocOf(comment)),
    ['/**\n One.  */'],
  );
});

it('reports from the first to the last line of the comment', () => {
  const code = `#!/usr/bin/env node\n${line(7)}\n${CODE}\n/**\n${starred(6)}\n */\nconst b = <b>{/* ${bare(8)} */}</b>;`;
  const messages = new Linter().verify(code, {
    plugins: { own: { rules: { commentlines } } },
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: { 'own/commentlines': 'error' },
  });
  assert.deepEqual(
    messages.map(({ line: start, endLine }) => ({ start, endLine })),
    [
      { start: 2, endLine: 8 },
      { start: 10, endLine: 17 },
      { start: 18, endLine: 25 },
    ],
  );
});

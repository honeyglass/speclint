import assert from 'node:assert/strict';
import { it } from 'node:test';
import { Linter } from 'eslint';
import { topcomment } from '#comments';
import type { Spec } from '#tester';
import { runSpec } from '#tester';

const IMPORT = `import { a } from './a.ts';`;
const top = { messageId: 'top' };
const allow = (...patterns: string[]) => [{ allow: patterns }];

const spec = {
  rule: topcomment,
  valid: [
    ...[
      ``,
      `const a = 1;`,
      IMPORT,

      `// The limit of the API.\nconst a = 1;`,
      `/* The limit of the API. */\nconst a = 1;`,
      `/** The limit of the API. */\nexport const a = 1;`,
      `/**\n * The limit of the API.\n *\n * It counts bytes.\n */\nfunction a() {}`,
      `// The limit of the API,\n// in bytes.\nconst a = 1;`,
      `// The limit of the API.\r\nconst a = 1;\r\n`,
      `\n\n// The limit of the API.\nconst a = 1;`,
      `/* The limit. */ const a = 1;`,
      `const a = 1; // The limit.`,
      `// Old browsers need it.\n'use strict';`,
      `/** Its size. */\n@sealed\nexport class A {}`,
      `// The names a caller reads.\nexport { a } from './a.ts';`,
      `// Every name of the folder.\nexport * from './a.ts';`,
      `// It has side effects.\nimport('./a.ts');`,
      `// It has side effects.\nconst a = require('./a.ts');`,

      `${IMPORT}\n// The limit of the API.\nconst b = 1;`,
      `${IMPORT}\n\n// The limit of the API.\n\nconst b = 1;`,
      `${IMPORT} // It has side effects.\nconst b = 1;`,
      `'use strict';\n// It has side effects.\n${IMPORT}`,
      `const a = 1;\n\n// The end.`,

      `// Nothing here yet.`,
      `/** @typedef {{ name: string }} Item */\n`,

      `#!/usr/bin/env node\n${IMPORT}`,
      `#!/usr/bin/env node\n\nconst a = 1;`,
      `// @ts-check\n${IMPORT}`,
      `// @ts-check\n\nconst a = 1;`,
      `// @ts-check: the callers have types\n${IMPORT}`,
      `//@ts-check\r\n\r\n${IMPORT}\r\n`,
      `// @ts-expect-error the package has no types\n${IMPORT}`,
      `/// <reference types="node" />\n${IMPORT}`,
      `/// <reference path="./a.d.ts" />\n\nconst a = 1;`,
      `/* @jsx h */\n${IMPORT}`,
      `/** @jsx h */\n\nconst a = 1;`,
      `/* @jsxImportSource preact */\n${IMPORT}`,
      `/* @jsxRuntime automatic */\n${IMPORT}`,
      `/**\n * @jsx h\n * @jsxFrag Fragment\n */\n${IMPORT}`,
      `/*! sample 1.0 */\n${IMPORT}`,
      `/*! sample 1.0 */\n\nconst a = 1;`,
      `/**\n * Copyright the authors.\n * @license MIT\n */\n${IMPORT}`,
      `// @license MIT\n\nconst a = 1;`,
      `#!/usr/bin/env node\n// @ts-check\n/*! sample 1.0 */\n\n${IMPORT}`,
    ].map(code => ({ code })),

    { code: `// @vitest-environment jsdom\n${IMPORT}`, options: allow('^@vitest-environment ') },
    { code: `/** @format */\n\nconst a = 1;`, options: allow('^@format$') },
    { code: `// see @format\n${IMPORT}`, options: allow('@format') },
    { code: `// @flow\n${IMPORT}`, options: allow('^@format$', '^@flow$') },
    { code: `// @ts-check\n${IMPORT}`, options: allow('^@format$') },
    { code: `// @ts-nocheck\n${IMPORT}`, options: allow('^@ts-nocheck$') },
  ],
  invalid: [
    ...[
      `// The door of the package.\n${IMPORT}`,
      `/* The door of the package. */\n${IMPORT}`,
      `/** The door of the package. */\n${IMPORT}`,
      `/**\n * The door of the package.\n *\n * It loads the rest.\n */\n${IMPORT}`,
      `// The door of the package.\n\n${IMPORT}`,
      `// The door of the package.\r\n${IMPORT}\r\n`,
      `/* The door. */ ${IMPORT}`,
      `// It has side effects.\nimport './a.ts';`,
      `// Its types.\nimport type { A } from './a.ts';`,
      `// The old form.\nimport a = require('./a.ts');`,

      `// The door of the package.\n\nconst a = 1;`,
      `/* The door of the package. */\n\nconst a = 1;`,
      `/** The door of the package. */\n\nexport const a = 1;`,
      `// The door of the package.\n  \t\nconst a = 1;`,
      `// The door of the package.\r\n\r\nconst a = 1;\r\n`,
      `// The door of the package.\n\n\n\nconst a = 1;`,
      `// The door of the package.\n\nexport { a } from './a.ts';`,
      `// The door of the package.\n\n'use strict';`,
      `// The door of the package.\n\n@sealed\nexport class A {}`,
      `/** @typedef {{ name: string }} Item */\n\nconst a = 1;`,

      `// The door of the package.\n\n// The limit of the API.\nconst a = 1;`,
      `// The door of the package.\n\n/** The limit of the API. */\nexport const a = 1;`,
      `// The door of the package.\n\n// @ts-check\nconst a = 1;`,

      `// @ts-check\n// The door of the package.\n${IMPORT}`,
      `#!/usr/bin/env node\n\n// The door of the package.\n${IMPORT}`,
      `/*! sample 1.0 */\n\n/* The door of the package. */\n\nconst a = 1;`,

      `// This file has no // @ts-check yet\n${IMPORT}`,
      `// @ts-checked by hand\n${IMPORT}`,
      `/* @ts-check */\n${IMPORT}`,
      `// @ts-ignore\n${IMPORT}`,
      `// @ts-nocheck\n${IMPORT}`,
      `/* eslint-disable no-var */\n${IMPORT}`,
      `/* eslint-disable no-var -- old code */\n\nconst a = 1;`,
      `/*eslint eqeqeq: "error"*/\n${IMPORT}`,
      `/* global open */\n\nconst a = 1;`,
      `/* globals open, close */\n\nconst a = 1;`,
      `/* exported a */\n\nconst a = 1;`,
      `// eslint-disable-next-line no-duplicate-imports\n${IMPORT}`,
      `/* eslint-disable-next-line no-duplicate-imports */\n${IMPORT}`,
      `// <reference types="node" />\n${IMPORT}`,
      `/// The door of the package.\n${IMPORT}`,
      `// @jsx h\n${IMPORT}`,
      `/* It needs @jsx h */\n${IMPORT}`,
      `/* @jsxed */\n${IMPORT}`,
      `/** ! The door of the package. */\n${IMPORT}`,
      `//! The door of the package.\n${IMPORT}`,
      `// It is @licensed.\n${IMPORT}`,
      `// Copyright the authors.\n${IMPORT}`,
      `// global state lives here\n${IMPORT}`,
      `/* The global state lives here. */\n${IMPORT}`,
      `// @vitest-environment jsdom\n${IMPORT}`,
    ].map(code => ({ code, errors: [top] })),

    { code: `// The door\n// of the package.\n${IMPORT}`, errors: [top, top] },
    { code: `// The door.\n\n// The rest.\n\nconst a = 1;`, errors: [top, top] },
    { code: `// The door.\n// @ts-check\n/* The rest. */\n${IMPORT}`, errors: [top, top] },

    { code: `// see @format\n${IMPORT}`, options: allow('^@format'), errors: [top] },
    { code: `// @format\n// The door.\n${IMPORT}`, options: allow('^@format$'), errors: [top] },
    { code: `// The door.\n${IMPORT}`, options: allow(), errors: [top] },
    { code: `// The door.\n${IMPORT}`, options: [{}], errors: [top] },
  ],
} satisfies Spec;

it('reports a comment at the top of a file', () => {
  assert.deepEqual(runSpec('topcomment', spec), []);
});

const linesOf = (code: string, option: object = {}) => {
  const messages = new Linter().verify(code, {
    plugins: { own: { rules: { topcomment } } },
    rules: { 'own/topcomment': ['error', option] },
  });
  return messages.map(({ ruleId, line, endLine }) => ({ ruleId, line, endLine }));
};

it('reports on the comment, also with the parser for JavaScript', () => {
  const code = `#!/usr/bin/env node\n// @ts-check\n/*\n * The door.\n */\nimport './a.js';`;
  assert.deepEqual(linesOf(code), [{ ruleId: 'own/topcomment', line: 3, endLine: 5 }]);
});

it('refuses a wrong option before it lints, and names the option and the pattern', () => {
  assert.throws(() => linesOf('', { allow: ['^@format$', '('] }), {
    message: /Value "\(" should match format "regex"[^]*"allow":\["\^@format\$","\("\]/,
  });
  assert.throws(() => linesOf('', { allow: '^@format$' }), /should be array/);
  assert.throws(() => linesOf('', { allow: [1] }), /should be string/);
  assert.throws(() => linesOf('', { allowed: [] }), /Unexpected property "allowed"/);
});

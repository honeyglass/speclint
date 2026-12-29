import assert from 'node:assert/strict';
import { it } from 'node:test';
import { jsonparse } from '#schema';
import type { Spec } from '#tester';
import { runSpec } from '#tester';

const sample = (body: string) => `
declare const text: string;
type Config = { name: string };
${body}`;

const HELPER_FILE = 'core/json.ts';
const options = [{ file: HELPER_FILE, helper: 'parseJson' }];
const other = [{ file: 'lib/read.ts', helper: 'readJson' }];
const errors = [{ messageId: 'parse' }];

const withHelper = {
  rule: jsonparse,
  keep: ['parseJson', 'readJson'],
  valid: [
    {
      code: sample(
        'export const parseJson = (text: string) => {\n  const raw: unknown = JSON.parse(text);\n  return raw;\n};',
      ),
      filename: HELPER_FILE,
    },
    {
      code: sample(
        'export function parseJson(text: string) {\n  return JSON.parse(text) as unknown;\n}',
      ),
      filename: HELPER_FILE,
    },
    {
      code: sample(
        'export function parseJson(text: string): unknown {\n  const { parse } = JSON;\n  return parse(text);\n}',
      ),
      filename: HELPER_FILE,
    },
    { code: sample('const written = JSON.stringify({ text });') },
    {
      code: sample(
        'const JSON = { parse: (text: string) => text };\nconst value = JSON.parse(text);',
      ),
    },
    {
      code: sample('export const readJson = (text: string) => JSON.parse(text) as unknown;'),
      filename: '/project/lib/read.ts',
      options: other,
    },
    {
      code: sample('export const readJson = (text: string) => JSON.parse(text) as unknown;'),
      filename: 'C:\\project\\lib\\read.ts',
      options: other,
    },
  ].map(test => ({ options, ...test })),
  invalid: [
    { code: sample('const value = JSON.parse(text);') },
    { code: sample('const value: Config = JSON.parse(text);') },
    { code: sample('const value = JSON.parse(text) as Config;') },
    { code: sample('const { parse } = JSON;\nconst value = parse(text);') },
    { code: sample('const read = JSON.parse;') },
    { code: sample("const value = JSON['parse'](text);") },
    { code: sample('const json = JSON;\nconst value = json.parse(text);') },
    {
      code: sample('export const other = (text: string) => JSON.parse(text);'),
      filename: HELPER_FILE,
    },
    {
      code: sample('export const parseJson = (text: string) => JSON.parse(text) as unknown;'),
      filename: HELPER_FILE,
      options: other,
    },
    {
      code: sample('export const readJson = (text: string) => JSON.parse(text) as unknown;'),
      filename: 'lib/unread.ts',
      options: other,
    },
  ].map(test => ({ options, ...test, errors })),
} satisfies Spec;

const withoutHelper = {
  rule: jsonparse,
  keep: ['parseJson'],
  valid: [
    {
      code: sample(
        "import { parseJson } from '@honeyglass/utils/ts';\nimport { Config as Schema } from './config.schema.ts';\nconst value = await parseJson(text, Schema);",
      ),
    },
    { code: sample('const written = JSON.stringify({ text });') },
    { code: sample("import JSON from './json.ts';\nconst value = JSON.parse(text);") },
    { code: sample("import JSON = require('./json.ts');\nconst value = JSON.parse(text);") },
    { code: sample('const json = json;\nconst value = json.parse(text);') },
    { code: sample('const json = alias, alias = json;\nconst { parse } = json;') },
    {
      code: sample(
        'declare const JSON: { parse(text: string): string };\nconst value = JSON.parse(text);',
      ),
    },
    {
      code: sample(
        'type JSON = string;\nconst JSON = { parse: (text: string): JSON => text };\nconst value = JSON.parse(text);',
      ),
    },
    { code: sample('const { stringify, ...rest } = JSON;') },
    {
      code: sample(
        'const readers = [{ parse: Number }];\nfor (const { parse } of readers) parse(text);',
      ),
    },
    { code: sample('let value;\ntype Parse = typeof JSON.parse;') },
  ],
  invalid: [
    { code: sample('const value: unknown = JSON.parse(text);') },
    { code: sample('const { parse: read } = JSON;\nconst value = read(text);') },
    { code: sample('const json = JSON, alias = json;\nconst value = alias?.parse(text);') },
    {
      code: sample('export const parseJson = (text: string) => JSON.parse(text) as unknown;'),
      filename: HELPER_FILE,
    },
    { code: 'export const read = text => JSON.parse(text);', filename: 'core/read.mjs' },
    { code: sample('type JSON = string | JSON[];\nconst value: JSON = JSON.parse(text);') },
    { code: sample('interface JSON { name: string }\nconst value: JSON = JSON.parse(text);') },
    { code: sample('const read = <JSON,>(text: string): JSON => JSON.parse(text);') },
  ].map(test => ({ ...test, errors })),
} satisfies Spec;

it('reports JSON.parse outside the helper the option names', () => {
  assert.deepEqual(runSpec('jsonparse', withHelper), []);
});

it('reports every JSON.parse without the option', () => {
  assert.deepEqual(runSpec('jsonparse', withoutHelper), []);
});

it('names the helper to call: the one of the option, else parseJson of @honeyglass/utils/ts', () => {
  const code = sample('const value = JSON.parse(text);');
  const failures = runSpec('jsonparse', {
    rule: jsonparse,
    valid: [],
    invalid: [
      { code, errors: [{ message: /parseJson.*'@honeyglass\/utils\/ts'/ }] },
      { code, options: other, errors: [{ message: /readJson.*'lib\/read\.ts'/ }] },
    ],
  });
  assert.deepEqual(failures, []);
});

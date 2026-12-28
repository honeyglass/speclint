import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { Ancestor, Rule } from '#core';
import * as resolver from '#resolver';
import { runSpec } from '#tester';

type Reader = (context: Rule.RuleContext, node: Ancestor) => unknown;

// Reports each `probe(node)` with what the resolver answers for its argument.
function probeOf(read: Reader) {
  return {
    meta: { type: 'problem', schema: [] },
    create: context => ({
      CallExpression: node => {
        const [argument] = node.arguments;
        if (argument === undefined || context.sourceCode.getText(node.callee) !== 'probe') return;
        context.report({ node, message: String(read(context, argument)) });
      },
    }),
  } satisfies Rule.RuleModule;
}

const CASES: { name: string; read: Reader; keep?: string[]; answers: [string, string][] }[] = [
  {
    name: 'originalName answers the name a module exports',
    read: resolver.originalName,
    keep: ['local'],
    answers: [
      ["import { open as start } from 'files';\nprobe(start);", 'open'],
      ["import { 'open-file' as start } from 'files';\nprobe(start);", 'open-file'],
      ['const local = 1;\nprobe(local);', 'local'],
      ['probe(files.open);', 'undefined'],
    ],
  },
  {
    name: 'stringOf answers the text a node holds',
    read: resolver.stringOf,
    answers: [
      ["probe('deny');", 'deny'],
      ['probe(`deny`);', 'deny'],
      ["const text = 'deny';\nconst alias = text;\nprobe(alias);", 'deny'],
      ["let text = 'deny';\nprobe(text);", 'undefined'],
      ['probe(`deny ${reason}`);', 'undefined'],
      ['const text = text;\nprobe(text);', 'undefined'],
      ['const text = alias, alias = text;\nprobe(text);', 'undefined'],
      ['const { text } = text;\nprobe(text);', 'undefined'],
      ["const { text } = 'deny';\nprobe(text);", 'undefined'],
      ["const [text] = 'deny';\nprobe(text);", 'undefined'],
      ['const start = text, text = alias, alias = text;\nprobe(start);', 'undefined'],
      ['probe(1);', 'undefined'],
    ],
  },
  {
    name: 'keyOf answers the key of a member',
    read: resolver.keyOf,
    answers: [
      ['probe(answer.deny);', 'deny'],
      ["probe(answer['deny']);", 'deny'],
      ["const key = 'deny';\nprobe(answer[key]);", 'deny'],
      ['probe(answer[key]);', 'undefined'],
      ['probe(answer);', 'undefined'],
    ],
  },
  {
    name: 'usageOf answers the node that uses a value',
    read: (context, node) => {
      const [call] = context.sourceCode.getAncestors(node).slice(-1);
      return call === undefined ? undefined : resolver.usageOf(context, call).parent?.type;
    },
    answers: [
      ['const run = (await probe(1)) as Run;', 'VariableDeclarator'],
      ['throw isLate ? probe(1) : other;', 'ThrowStatement'],
      ['throw probe(1) ? first : second;', 'ConditionalExpression'],
    ],
  },
  {
    name: 'readsOf answers the places a variable is read',
    read: (context, node) => resolver.readsOf(context, node).length,
    answers: [
      ['let size = 1;\nsize = 2;\nuse(size);\nprobe(size);', '2'],
      ['probe(1);', '0'],
    ],
  },
  {
    name: 'isInFunction answers whether a node lies in the named function',
    read: (context, node) => resolver.isInFunction(context, node, 'parse'),
    keep: ['parse'],
    answers: [
      ['function parse() { probe(1); }', 'true'],
      ['const parse = () => [1].map(() => probe(1));', 'true'],
      ['const parse = function () { probe(1); };', 'true'],
      ['function read() { probe(1); }', 'false'],
      ['const parse = probe(1);', 'false'],
    ],
  },
];

for (const { name, read, keep = [], answers } of CASES) {
  it(name, () => {
    const invalid = answers.map(([code, message]) => ({ code, errors: [{ message }] }));
    assert.deepEqual(runSpec('probe', { rule: probeOf(read), keep, valid: [], invalid }), []);
  });
}

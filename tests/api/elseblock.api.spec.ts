import assert from 'node:assert/strict';
import { it } from 'node:test';
import { elseblock } from '#flow';
import type { Spec } from '#tester';
import { runSpec } from '#tester';

const sample = (body: string) => `
const save = async (items, a, b, c, d, e) => {
  ${body}
};`;

const errors = [{ messageId: 'else' }];

const spec = {
  rule: elseblock,
  valid: [
    `if (a) b();`,
    `if (a) { b(); }`,
    `if (a) return b;\nreturn c;`,
    `for (const item of items) { if (a) continue; b(item); }`,

    `if (a) b();\nelse if (c) d();`,
    `if (a) { b(); } else if (c) { d(); }`,
    `if (a) b();\nelse if (b) c();\nelse if (c) d();`,
    `if (a) { if (b) c(); } else if (d) e();`,

    `return a ? b : c;`,
    `switch (a) { case 1: b(); break; default: c(); }`,
    `try { a(); } finally { b(); }`,
    `try { a(); } catch { b(); } finally { c(); }`,
    `a({ else: b });`,
    `b(a.else);`,
  ].map(body => ({ code: sample(body) })),
  invalid: [
    `if (a) { b(); } else { c(); }`,
    `if (a) { return b; } else { return c; }`,
    `if (a) { b(); } else { c(); }\nd();`,
    `if (a) {} else { b(); }`,
    `if (a) { b(); } else {}`,

    `if (a) b();\nelse c();`,
    `if (a) return b;\nelse return c;`,
    `if (a) b();\nelse;`,
    `if (a) b();\nelse for (const item of items) c(item);`,
    `if (a) b();\nelse switch (c) { default: d(); }`,
    `if (a) b();\nelse { if (c) d(); }`,

    `if (a) { b(); } else if (c) { d(); } else { e(); }`,
    `if (a) b();\nelse if (b) c();\nelse if (c) d();\nelse e();`,
    `if (a) if (b) c();\nelse d();`,

    `for (const item of items) { if (a) { b(item); } else { c(item); } }`,
    `while (a) { if (b) { continue; } else { c(); } }`,
    `items.forEach(item => { if (a) { b(item); } else { c(item); } });`,
    `if (a) { if (b) { c(); } else { d(); } }`,
    `switch (a) { case 1: if (b) { c(); } else { d(); } }`,
  ].map(body => ({ code: sample(body), errors })),
} satisfies Spec;

it('reports the final else of an if', () => {
  assert.deepEqual(runSpec('elseblock', spec), []);
});

it('reports the else inside an else on its own', () => {
  const failures = runSpec('elseblock', {
    rule: elseblock,
    valid: [],
    invalid: [
      {
        code: sample(`if (a) { b(); } else { if (c) { d(); } else { e(); } }`),
        errors: [...errors, ...errors],
      },
    ],
  });
  assert.deepEqual(failures, []);
});

it('names the switch to write from 3 else if on', () => {
  const failures = runSpec('elseblock', {
    rule: elseblock,
    valid: [],
    invalid: [
      {
        code: sample(
          `if (a) b();\nelse if (b) c();\nelse if (c) d();\nelse if (d) e();\nelse a();`,
        ),
        errors: [{ message: /From 3 'else if' on, write a 'switch' instead\./ }],
      },
    ],
  });
  assert.deepEqual(failures, []);
});

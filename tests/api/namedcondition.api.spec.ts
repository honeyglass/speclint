import assert from 'node:assert/strict';
import { it } from 'node:test';
import { namedcondition } from '#flow';
import type { Spec } from '#tester';
import { runSpec } from '#tester';

const sample = (body: string) => `
const save = async (items, a, b, c, d, e) => {
  ${body}
};`;

const errors = [{ messageId: 'unnamed' }];

const spec = {
  rule: namedcondition,
  valid: [
    `const isReady = (a && b) || c;\nif (isReady) d();`,
    `const isReady = () => a && b && c;\nwhile (isReady()) await d();`,
    `if (a) b();`,
    `if (a && b) c();`,
    `if (a || b) c();`,
    `if (!(a && b)) c();`,
    `if (!a && !b) c();`,
    `if (a) b();\nelse if (c && d) e();`,
    `while (a && b) await c();`,
    `do { await c(); } while (a || b);`,
    `for (let i = 0; a && b; i++) c(i);`,
    `for (;;) await a();`,
    `const label = a && b ? 'open' : 'done';`,

    `if (a ?? b ?? c) d();`,
    `if (a && (b ?? c)) d();`,
    `if ((a ?? b) || (c ?? d)) e();`,
    `if ((a && b && c) ?? d) e();`,

    `const isOpen = a && b && c;`,
    `const isOpen = !(a && b) || c;`,
    `d(a && b && c);`,
    `return a || b || c;`,
    `return a ? b && c && d : b || c || d;`,
    `if (a) d(b && c && d);`,
    `for (let i = a && b && c; i < d; i = a || b || c) e(i);`,
    `for (const item of a || b || c) d(item);`,
    `switch (a && b && c) { default: d(); }`,

    `if (d(a && b && c)) e();`,
    `if (items.some(item => item && a && b)) c();`,
    `if (a && d(b && c)) e();`,
    `if ((a && b && c) === d) e();`,
    `if (a & b & c) d();`,
    `if (a + b + c > d) e();`,
    `if (typeof (a && b && c)) d();`,
  ].map(body => ({ code: sample(body) })),
  invalid: [
    `if ((a && b) || c) d();`,
    `if (a && b && c) d();`,
    `if (a || b || c) d();`,
    `if (a && b && c && d) e();`,
    `if (a) b();\nelse if (b && c && d) e();`,
    `while (a && b && c) await d();`,
    `do { await d(); } while (a || b || c);`,
    `for (let i = 0; a && b && c; i++) d(i);`,
    `const label = a && b && c ? 'open' : 'done';`,

    `if (a && (b || c)) d();`,
    `if (a || (b && (c || d))) e();`,
    `if ((a || b) && (c || d)) e();`,
    `if (((a)) && ((b && c))) d();`,

    `if (!(a && b) || c) d();`,
    `if (c && !(a || b)) d();`,
    `if (!(a && b && c)) d();`,
    `if (!!(a && b) && c) d();`,
    `if (!a && !b && !c) d();`,

    `if ((a ?? b) && c && d) e();`,
    `if (a || b || (c ?? d)) e();`,
    `if (a && b && d(c)) e();`,
    `if (a && b === c && typeof d === 'string') e();`,

    `return a ? b : (b && c && d ? c : e);`,
    `return (a && b && c ? d : e) ? a : b;`,
    `if (a) { if (b && c && d) e(); }`,
  ].map(body => ({ code: sample(body), errors })),
} satisfies Spec;

it('reports a test of three or more parts', () => {
  assert.deepEqual(runSpec('namedcondition', spec), []);
});

it('reports each test once, however many parts it has', () => {
  const failures = runSpec('namedcondition', {
    rule: namedcondition,
    valid: [],
    invalid: [
      {
        code: sample(`if (a && b && c) d();\nelse if ((a || b) && !(c || (d && e))) e();`),
        errors: [{ message: /\b3 parts\b/ }, { message: /\b5 parts\b/ }],
      },
    ],
  });
  assert.deepEqual(failures, []);
});

import assert from 'node:assert/strict';
import { it } from 'node:test';
import { leadingnot } from '#flow';
import type { Spec } from '#tester';
import { runSpec } from '#tester';

const sample = (body: string) => `
const save = async (items, user, ok, a, b, c, d) => {
  ${body}
};`;

const errors = [{ messageId: 'negation' }];

const spec = {
  rule: leadingnot,
  valid: [
    `if (items.length === 0) return;`,
    `if (ok === false) return;`,
    `if (a !== b) return;`,
    `if (ok) return;`,

    `if (a && !b) return;`,
    `if (a || !b) return;`,
    `if ((a && !b) || !c) return;`,
    `if (a && (!b || c)) return;`,
    `if (((a || !b) && !c) || !d) return;`,

    `while (!ok) await a();`,
    `do { await a(); } while (!ok);`,
    `for (; !ok; ) await a();`,
    `const label = !ok ? 'open' : 'done';`,
    `const isOpen = !ok && a;`,
    `if (ok) a(!b);\nelse b(!a);`,
    `if (a) { while (!ok) await b(); }`,

    `if (items.some(item => !item.isOpen)) return;`,
    `if (a(!b)) return;`,
    `if ((!a) === b) return;`,
    `if (!a ? b : c) return;`,
    `if ((a = !b)) return;`,
    `if ((a(), !b)) return;`,
    `if (-a || ~b || typeof c) return;`,
    `if (a! && user!.name) return;`,
    `if (ok as boolean) return;`,
    `if (await a) return;`,
  ].map(body => ({ code: sample(body) })),
  invalid: [
    `if (!items.length) return;`,
    `if (!ok) return;`,
    `if (!a(b)) return;`,
    `if (!user?.name) return;`,
    `if (!(a in user)) return;`,
    `if (!(a && b)) return;`,

    `if (!a && b) return;`,
    `if (!a || b) return;`,
    `if (!a && !b) return;`,
    `if ((!a && b) || c) return;`,
    `if ((!a || b) && c) return;`,
    `if (!a && b && c && d) return;`,
    `if (((!a || b) && c) || d) return;`,
    `if (!a ?? b) return;`,

    `if ((!ok)) return;`,
    `if (((!a)) && b) return;`,
    `if (!!user) return;`,
    `if (!!user && ok) return;`,

    `if (ok) a();\nelse if (!b) c();`,
    `if (ok) a();\nelse if (b) c();\nelse if (!c && d) d();`,
    `if (ok) { if (!a) return; }`,
    `while (!ok) { if (!a) return; }`,
  ].map(body => ({ code: sample(body), errors })),
} satisfies Spec;

it('reports an if whose test starts with a negation', () => {
  assert.deepEqual(runSpec('leadingnot', spec), []);
});

it('reports each if of a chain', () => {
  const failures = runSpec('leadingnot', {
    rule: leadingnot,
    valid: [],
    invalid: [{ code: sample(`if (!a) b();\nelse if (!b) c();`), errors: [...errors, ...errors] }],
  });
  assert.deepEqual(failures, []);
});

it('names the negation alone, not the whole test', () => {
  const failures = runSpec('leadingnot', {
    rule: leadingnot,
    valid: [],
    invalid: [
      { code: sample(`if ((!ok && a) || b) return;`), errors: [{ message: /^'![^&|]*ok\w*' / }] },
    ],
  });
  assert.deepEqual(failures, []);
});

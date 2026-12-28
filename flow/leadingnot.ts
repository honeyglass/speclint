import type { Ancestor, Rule } from '#core';

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description: "Start no 'if' with a negation.",
      url: 'https://github.com/honeyglass/speclint#honeyglassspeclintleadingnot',
    },
    messages: {
      negation:
        "'{{negation}}' starts this 'if' with a negation, which says what is not the case and hides which value the code expects. Compare with that value instead, such as 'items.length === 0', 'ok === false' or 'user === undefined', or test the positive case first and return early.",
    },
    schema: [],
  },
  create: (context): Rule.RuleListener => ({
    IfStatement: ({ test }) => {
      const node = firstOperandOf(test);
      if (node.type !== 'UnaryExpression' || node.operator !== '!') return;
      const negation = context.sourceCode.getText(node);
      context.report({ node, messageId: 'negation', data: { negation } });
    },
  }),
} satisfies Rule.RuleModule;

const firstOperandOf = (test: Ancestor): Ancestor =>
  test.type === 'LogicalExpression' ? firstOperandOf(test.left) : test;

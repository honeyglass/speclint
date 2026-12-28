import type { Ancestor, Rule } from '#core';
import { isAsyncTryCall, targetOf, usageOf } from '#core';

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Await a $try call before its result is destructured.',
      url: 'https://github.com/honeyglass/speclint#honeyglassspeclinttryawait',
    },
    messages: {
      await:
        "This '{{helper}}' call answers a promise and is destructured without await, so the names are read off the promise and not off its result. Write await before the call, as in const { data, error } = await $try(work()). In a function that must stay synchronous, call trySync$ from '@honeyglass/utils/ts' instead, which answers { data, error } at once.",
    },
    schema: [],
  },
  create: (context): Rule.RuleListener => ({
    CallExpression: node => {
      if (isAsyncTryCall(context, node) === false) return;
      if (isDestructured(context, node) === false || isAwaited(context, node)) return;
      const helper = context.sourceCode.getText(node.callee);
      context.report({ node, messageId: 'await', data: { helper } });
    },
  }),
} satisfies Rule.RuleModule;

const isDestructured = (context: Rule.RuleContext, call: Ancestor) => {
  const target = targetOf(context, call);
  return target?.type === 'ObjectPattern' || target?.type === 'ArrayPattern';
};

const isAwaited = (context: Rule.RuleContext, call: Ancestor) => {
  const { value } = usageOf(context, call);
  const nodes = [...context.sourceCode.getAncestors(call), call];
  return nodes.slice(nodes.indexOf(value)).some(node => node.type === 'AwaitExpression');
};

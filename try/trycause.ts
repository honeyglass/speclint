import type { Ancestor, Rule } from '#core';
import { errorsOf, isTryCall, keyOf, targetOf, usageOf } from '#core';

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Pass the error of a $try call on as a cause, or throw it again.',
      url: 'https://github.com/honeyglass/speclint#honeyglassspeclinttrycause',
    },
    messages: {
      cause:
        "The error of this '{{helper}}' call reaches no cause and is not thrown, so its stack and the errors behind it are lost. Pass it on whole as the cause of a new RefusalError from '@honeyglass/utils/ts', or throw it again. For a failure the code expects, await $try(work, { or, expected }) from there, which answers a value and throws every other error.",
    },
    schema: [],
  },
  create: (context): Rule.RuleListener => ({
    CallExpression: node => {
      if (isTryCall(context, node) === false) return;
      if (errorsOf(context, node).some(error => isPassedOn(context, error))) return;
      const helper = context.sourceCode.getText(node.callee);
      context.report({ node, messageId: 'cause', data: { helper } });
    },
  }),
} satisfies Rule.RuleModule;

const isPassedOn = (context: Rule.RuleContext, error: Ancestor) => {
  const { value, parent } = usageOf(context, error);
  if (parent?.type === 'ThrowStatement') return true;
  const holder =
    parent?.type === 'Property' && parent.value === value ? parent : targetOf(context, error);
  return holder !== undefined && keyOf(context, holder) === 'cause';
};

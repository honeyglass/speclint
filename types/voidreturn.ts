import type { Rule } from '#core';

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description: "Leave out 'void' as the return type of a function with a body.",
      url: 'https://github.com/honeyglass/speclint#honeyglassspeclintvoidreturn',
    },
    messages: {
      returnType:
        "This function names 'void' as its return type, which only repeats what TypeScript infers from a body that returns nothing. Leave ': void' out. If the body of an arrow function is an expression, put it in braces, as in () => { save(); }, so that the function still returns nothing.",
    },
    schema: [],
  },
  create: (context): Rule.RuleListener => ({
    // A function without a body, such as an overload, is a node of another type.
    ':function > TSTypeAnnotation.returnType > TSVoidKeyword': (node: Rule.Node) => {
      context.report({ node, messageId: 'returnType' });
    },
  }),
} satisfies Rule.RuleModule;

import { variableOf, type Ancestor, type Rule } from '#core';
import { SCHEMA_FILE, ZOD_MODULE } from './limits.ts';

export default {
  meta: {
    type: 'problem',
    docs: {
      description: "Build a Zod schema only in a '<name>.schema.ts' file.",
      url: 'https://github.com/honeyglass/speclint#honeyglassspeclintschemafile',
    },
    messages: {
      schema:
        "A Zod schema outside a schema file: other code that reads the same data does not find it there, and writes it a second time. Build it in a '<name>.schema.ts' beside this module ('<name>.schema.js' in JavaScript), and import it from there.",
    },
    schema: [],
  },
  create: (context): Rule.RuleListener => ({
    CallExpression: node => {
      if (SCHEMA_FILE.test(context.filename) || isZodCall(context, node) === false) return;
      const ancestors = context.sourceCode.getAncestors(node);
      if (ancestors.some(ancestor => isZodCall(context, ancestor))) return;
      context.report({ node, messageId: 'schema' });
    },
  }),
} satisfies Rule.RuleModule;

const isZodCall = (context: Rule.RuleContext, node: Ancestor) => {
  if (node.type !== 'CallExpression') return false;
  let callee: Ancestor = node.callee;
  while (callee.type === 'MemberExpression') callee = callee.object;
  if (callee.type !== 'Identifier') return false;
  const def = variableOf(context, callee)?.defs[0];
  if (def?.type !== 'ImportBinding') return false;
  const { value } = def.parent.source;
  return typeof value === 'string' && ZOD_MODULE.test(value);
};

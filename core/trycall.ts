import type { Rule } from './eslint.ts';
import { TRY_HELPERS } from './limits.ts';
import { keyOf, originalName, readsOf, usageOf, type Ancestor } from './resolver.ts';

/** With a second argument, `{ or, expected }`, `$try` answers no error: it throws each one nobody expects. */
export const isTryCall = (context: Rule.RuleContext, node: Ancestor) =>
  node.type === 'CallExpression' &&
  node.arguments.length === 1 &&
  TRY_HELPERS.has(originalName(context, node.callee));

/** The nodes that read the error of a `$try` call, those that only hand it to an alias included. */
export const errorsOf = (context: Rule.RuleContext, call: Ancestor): Ancestor[] =>
  aliasesOf(context, call)
    .flatMap(result => errorsIn(context, result))
    .flatMap(error => aliasesOf(context, error));

// The value itself, and every read of a variable it is assigned to, such as `const failed = error`.
const aliasesOf = (context: Rule.RuleContext, node: Ancestor) => {
  const aliases = new Set([node]);
  for (const alias of aliases) {
    const { value, parent } = usageOf(context, alias);
    if (parent?.type !== 'VariableDeclarator' || parent.init !== value) continue;
    for (const read of readsOf(context, parent.id)) aliases.add(read);
  }
  return [...aliases];
};

const errorsIn = (context: Rule.RuleContext, result: Ancestor): Ancestor[] => {
  const { value, parent } = usageOf(context, result);
  if (parent?.type === 'MemberExpression' && parent.object === value)
    return keyOf(context, parent) === 'error' ? [parent] : [];
  if (parent?.type !== 'VariableDeclarator' || parent.id.type !== 'ObjectPattern') return [];
  return parent.id.properties.flatMap(property =>
    property.type === 'Property' && keyOf(context, property) === 'error'
      ? readsOf(context, property.value)
      : [],
  );
};

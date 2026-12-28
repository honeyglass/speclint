import type { Rule } from './eslint.ts';
import { PASSING_ASSIGNMENTS, TRY_HELPERS } from './limits.ts';
import { keyOf, originalName, readsOf, usageOf, type Ancestor } from './resolver.ts';

/** With a second argument, `{ or, expected }`, `$try` answers no error: it throws each one nobody expects. */
export const isTryCall = (context: Rule.RuleContext, node: Ancestor) =>
  node.type === 'CallExpression' &&
  node.arguments.length === 1 &&
  TRY_HELPERS.has(originalName(context, node.callee));

/** The nodes that stand for the error of a `$try` call, those that only hand it to an alias included. */
export const errorsOf = (context: Rule.RuleContext, call: Ancestor): Ancestor[] =>
  aliasesOf(context, call)
    .flatMap(result => errorsIn(context, result))
    .flatMap(error => aliasesOf(context, error));

// The value itself, and every read of a variable it goes to, such as `const failed = error`.
const aliasesOf = (context: Rule.RuleContext, node: Ancestor) => {
  const aliases = new Set([node]);
  for (const alias of aliases) {
    const target = targetOf(context, alias);
    if (target === undefined) continue;
    for (const read of readsOf(context, target)) aliases.add(read);
    const { parent } = usageOf(context, alias);
    // An assignment is a value itself, as in `first = last = error`.
    if (parent?.type === 'AssignmentExpression') aliases.add(parent);
  }
  return [...aliases];
};

const errorsIn = (context: Rule.RuleContext, result: Ancestor): Ancestor[] => {
  const { value, parent } = usageOf(context, result);
  if (parent?.type === 'MemberExpression' && parent.object === value)
    return keyOf(context, parent) === 'error' ? [parent] : [];
  const target = targetOf(context, result);
  if (target?.type !== 'ObjectPattern') return [];
  return target.properties.flatMap(property =>
    property.type === 'Property' && keyOf(context, property) === 'error'
      ? readsOf(context, property.value)
      : [],
  );
};

/** What a declaration or an assignment gives a value to: a name, a pattern or a member. */
export const targetOf = (context: Rule.RuleContext, node: Ancestor): Ancestor | undefined => {
  const { value, parent } = usageOf(context, node);
  if (parent?.type === 'VariableDeclarator' && parent.init === value) return parent.id;
  if (parent?.type !== 'AssignmentExpression' || parent.right !== value) return undefined;
  return PASSING_ASSIGNMENTS.has(parent.operator) ? parent.left : undefined;
};

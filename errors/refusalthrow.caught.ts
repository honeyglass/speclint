import type { Ancestor, Rule, Scope } from '#core';
import { readsOf, targetOf, usageOf, variableOf } from '#core';
import { CASTS } from './limits.ts';

/** Every node that holds one of these errors: past a name it goes to, but past no cast. */
export const rethrownOf = (context: Rule.RuleContext, errors: Ancestor[]): Set<Ancestor> => {
  const nodes = new Set(errors);
  for (const node of nodes) {
    const target = node.type === 'Property' ? node.value : targetOf(context, node);
    if (target === undefined || isCast(context, node)) continue;
    const { parent } = usageOf(context, node);
    // An assignment is a value itself, as in `first = last = error`.
    if (parent?.type === 'AssignmentExpression') nodes.add(parent);
    if (annotationOf(context, target) === 'other') continue;
    for (const read of readsOf(context, target)) nodes.add(read);
  }
  return nodes;
};

const isCast = (context: Rule.RuleContext, node: Ancestor) => {
  const { value } = usageOf(context, node);
  if (value === node) return false;
  const ancestors = context.sourceCode.getAncestors(node);
  return ancestors.slice(ancestors.indexOf(value)).some(({ type }) => CASTS.has(type));
};

/** What each assignment gives a name, its declaration included; for a pattern the property inside it. */
export const assignedTo = (
  context: Rule.RuleContext,
  name: Ancestor & { name: string },
): Ancestor[] => {
  const references = variableOf(context, name)?.references ?? [];
  return references.flatMap(({ identifier, writeExpr }) => {
    if (identifier.type !== 'Identifier' || !writeExpr) return [];
    const holder = context.sourceCode.getAncestors(identifier).at(-1);
    return [holder?.type === 'Property' ? holder : writeExpr];
  });
};

/** The annotation of a name. The one of a `catch` can only be `unknown` or `any`, so it counts as none. */
export const annotationOf = (context: Rule.RuleContext, node: Ancestor) => {
  const def = node.type === 'Identifier' ? variableOf(context, node)?.defs[0] : undefined;
  if (def === undefined || def.type === 'CatchClause') return 'none';
  if (def.type === 'Parameter') return isAnnotated(context, def) ? 'other' : 'none';
  const annotation = typeIn(typeIn(def.name));
  if (annotation === undefined) return 'none';
  return 'type' in annotation && annotation.type === 'TSUnknownKeyword' ? 'unknown' : 'other';
};

// The caller gives a parameter its first value, so `unknown` is an annotation like any other here.
const isAnnotated = (context: Rule.RuleContext, { name, node }: Scope.Definition) => {
  const ancestors = context.sourceCode.getAncestors(name);
  // A pattern holds the annotation of the names inside it, as in `({ last }: { last: unknown })`.
  const patterns = ancestors.slice(ancestors.indexOf(node) + 1);
  return [name, ...patterns].some(holder => typeIn(holder) !== undefined);
};

// ESLint's types know no annotation. It holds the type under the same key as the name holds it.
const typeIn = (holder: unknown) => {
  if (typeof holder !== 'object' || holder === null) return undefined;
  const type = 'typeAnnotation' in holder ? holder.typeAnnotation : undefined;
  return typeof type === 'object' && type !== null ? type : undefined;
};

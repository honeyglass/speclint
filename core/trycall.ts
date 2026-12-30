import type { Rule, Scope } from './eslint.ts';
import { PASSING_ASSIGNMENTS, TRY_HELPERS } from './limits.ts';
import { calledHelper } from './origin.ts';
import type { Ancestor } from './resolver.ts';
import {
  keyOf,
  originalName,
  originalNode,
  readsOfVariable,
  typesIn,
  usageOf,
  variableOf,
} from './resolver.ts';

/** With a second argument, `{ or, expected }`, `$try` answers no error: it throws each one nobody expects. */
export const isTryCall = (context: Rule.RuleContext, node: Ancestor) =>
  node.type === 'CallExpression' &&
  node.arguments.length === 1 &&
  helperOf(context, node.callee) !== undefined;

/** A second argument changes what the promise holds, so this takes any number of them. */
export const isAsyncTryCall = (context: Rule.RuleContext, node: Ancestor) =>
  node.type === 'CallExpression' && helperOf(context, node.callee) === '$try';

const helperOf = (context: Rule.RuleContext, callee: Ancestor) => {
  const types = typesIn(context);
  const name =
    types === undefined ? importedName(context, callee) : calledHelper(context, types, callee);
  return TRY_HELPERS.has(name) ? name : undefined;
};

/** Without types, the name alone tells a helper, whatever module it comes from. */
const importedName = (context: Rule.RuleContext, callee: Ancestor) =>
  isOwnFunction(context, callee) ? undefined : originalName(context, callee);

const isOwnFunction = (context: Rule.RuleContext, callee: Ancestor) => {
  const { type } = originalNode(context, callee);
  if (type === 'ArrowFunctionExpression' || type === 'FunctionExpression') return true;
  if (callee.type !== 'Identifier') return false;
  return variableOf(context, callee)?.defs[0]?.type === 'FunctionName';
};

/** The nodes that hold a value, and the variables it goes to. */
type Flow = { nodes: Ancestor[]; variables: Scope.Variable[] };

/** The nodes that stand for the error of a `$try` call, those that only hand it to an alias included. */
export const errorsOf = (context: Rule.RuleContext, call: Ancestor): Ancestor[] => {
  const sources = errorSourcesOf(context, call);
  const { nodes, variables } = flowOf(context, sources);
  const names = sources.flatMap(source =>
    source.type === 'Property' ? variablesOf(context, source.value) : [],
  );
  return aliasesOf(context, { nodes, variables: [...variables, ...names] });
};

/** Where the error of a `$try` call first stands: `result.error`, or the property of a pattern. */
export const errorSourcesOf = (context: Rule.RuleContext, call: Ancestor): Ancestor[] =>
  aliasesOf(context, flowOf(context, [call])).flatMap(result => errorsIn(context, result));

// Every node of a flow, and every read of a variable it goes to, such as `const failed = error`.
const aliasesOf = (context: Rule.RuleContext, flow: Flow) => {
  const aliases = new Set(flow.nodes);
  const variables = new Set(flow.variables);
  for (const variable of variables) {
    const next = flowOfReads(context, variable);
    for (const node of next.nodes) aliases.add(node);
    for (const target of next.variables) variables.add(target);
  }
  return [...aliases];
};

// ESLint makes one context per rule and run. A variable outlives the run, and the next run on the
// same parsed file can add globals.
const flowsByContext = new WeakMap<Rule.RuleContext, Map<Scope.Variable, Flow>>();

const flowOfReads = (context: Rule.RuleContext, variable: Scope.Variable) => {
  const flows = flowsByContext.get(context) ?? new Map<Scope.Variable, Flow>();
  flowsByContext.set(context, flows);
  const flow = flows.get(variable) ?? flowOf(context, readsOfVariable(variable));
  flows.set(variable, flow);
  return flow;
};

const flowOf = (context: Rule.RuleContext, values: Ancestor[]): Flow => {
  const nodes = new Set(values);
  const variables = new Set<Scope.Variable>();
  for (const node of nodes) {
    const target = targetOf(context, node);
    if (target === undefined) continue;
    for (const variable of variablesOf(context, target)) variables.add(variable);
    const { parent } = usageOf(context, node);
    // An assignment is a value itself, as in `first = last = error`.
    if (parent?.type === 'AssignmentExpression') nodes.add(parent);
  }
  return { nodes: [...nodes], variables: [...variables] };
};

const errorsIn = (context: Rule.RuleContext, result: Ancestor): Ancestor[] => {
  const { value, parent } = usageOf(context, result);
  if (parent?.type === 'MemberExpression' && parent.object === value)
    return keyOf(context, parent) === 'error' ? [parent] : [];
  const target = targetOf(context, result);
  const properties = target?.type === 'ObjectPattern' ? target.properties : [];
  return properties.filter(property => keyOf(context, property) === 'error');
};

const variablesOf = (context: Rule.RuleContext, node: Ancestor) => {
  const variable = node.type === 'Identifier' ? variableOf(context, node) : undefined;
  return variable === undefined ? [] : [variable];
};

/** What a declaration or an assignment gives a value to: a name, a pattern or a member. */
export const targetOf = (context: Rule.RuleContext, node: Ancestor): Ancestor | undefined => {
  const { value, parent } = usageOf(context, node);
  if (parent?.type === 'VariableDeclarator' && parent.init === value) return parent.id;
  if (parent?.type !== 'AssignmentExpression' || parent.right !== value) return undefined;
  return PASSING_ASSIGNMENTS.has(parent.operator) ? parent.left : undefined;
};

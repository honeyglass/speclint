import type { Rule, Scope } from './eslint.ts';
import { typesMissing } from './issues.ts';
import { PASSING } from './limits.ts';
import type { ts } from './typescript.ts';

export type Ancestor = ReturnType<Rule.RuleContext['sourceCode']['getAncestors']>[number];
type Identifier = Extract<Ancestor, { type: 'Identifier' }>;
type Usage = { value: Ancestor; parent: Ancestor | undefined };

export const variableOf = (context: Rule.RuleContext, node: Ancestor & { name: string }) => {
  for (
    let scope: Scope.Scope | null = context.sourceCode.getScope(node);
    scope !== null;
    scope = scope.upper
  ) {
    const found = scope.set.get(node.name);
    if (found !== undefined) return found;
  }
  return undefined;
};

/** The name a module exports, so a rule reads `$try` for `import { $try as attempt }`. */
export const originalName = (context: Rule.RuleContext, node: Ancestor) => {
  if (node.type !== 'Identifier') return undefined;
  const def = variableOf(context, node)?.defs[0];
  if (def?.type !== 'ImportBinding' || def.node.type !== 'ImportSpecifier') return node.name;
  const { imported } = def.node;
  return imported.type === 'Identifier' ? imported.name : imported.value;
};

export const stringOf = (context: Rule.RuleContext, node: Ancestor) =>
  literalOf(originalNode(context, node));

/** The text of a string literal, or of a template without expressions. */
export const literalOf = (node: Ancestor) => {
  if (node.type === 'Literal') return typeof node.value === 'string' ? node.value : undefined;
  if (node.type !== 'TemplateLiteral' || node.expressions.length > 0) return undefined;
  return node.quasis[0]?.value.cooked ?? undefined;
};

export const originalNode = (context: Rule.RuleContext, node: Ancestor): Ancestor => {
  const visited = new Set<Ancestor>();
  let original = node;
  while (visited.has(original) === false) {
    visited.add(original);
    original = initOf(context, original) ?? original;
  }
  return original;
};

export const initOf = (context: Rule.RuleContext, node: Ancestor): Ancestor | null | undefined => {
  if (node.type !== 'Identifier') return undefined;
  const def = variableOf(context, node)?.defs[0];
  if (def?.type !== 'Variable' || def.parent.kind !== 'const') return undefined;
  return def.node.id.type === 'Identifier' ? def.node.init : undefined;
};

export const keyOf = (context: Rule.RuleContext, node: Ancestor) => {
  if (node.type !== 'Property' && node.type !== 'MemberExpression') return undefined;
  const key = node.type === 'Property' ? node.key : node.property;
  if (node.computed) return stringOf(context, key);
  return key.type === 'Identifier' ? key.name : stringOf(context, key);
};

/** The node that uses a value, past those that pass it through, and the value as that node holds it. */
export const usageOf = (context: Rule.RuleContext, node: Ancestor): Usage => {
  const ancestors = context.sourceCode.getAncestors(node);
  let value = node;
  for (const parent of ancestors.reverse()) {
    const isPassing =
      PASSING.has(parent.type) ||
      (parent.type === 'ConditionalExpression' && parent.test !== value);
    if (isPassing === false) return { value, parent };
    value = parent;
  }
  return { value, parent: undefined };
};

export const readsOf = (context: Rule.RuleContext, node: Ancestor): Identifier[] => {
  if (node.type !== 'Identifier') return [];
  const variable = variableOf(context, node);
  return variable === undefined ? [] : readsOfVariable(variable);
};

export const readsOfVariable = (variable: Scope.Variable): Identifier[] =>
  variable.references
    .filter(reference => reference.isRead())
    .map(reference => reference.identifier)
    .filter(read => read.type === 'Identifier');

export const isInFunction = (context: Rule.RuleContext, node: Ancestor, name: string) => {
  const ancestors = context.sourceCode.getAncestors(node);
  return ancestors.some((ancestor, i) => {
    if (ancestor.type === 'FunctionDeclaration') return ancestor.id?.name === name;
    const holder = ancestors[i - 1];
    const isFunction =
      ancestor.type === 'ArrowFunctionExpression' || ancestor.type === 'FunctionExpression';
    return (
      isFunction &&
      holder?.type === 'VariableDeclarator' &&
      holder.id.type === 'Identifier' &&
      holder.id.name === name
    );
  });
};

/**
 * Ask for the type of a value itself, never for the contextual type of a callback: on one file
 * that took over 40 seconds, where the type of a value takes milliseconds.
 */
export const typesOf = (context: Rule.RuleContext, rule: string) => {
  const types = typesIn(context);
  if (types === undefined) throw typesMissing(rule);
  return types;
};

/** The types of the file, or none where the run has no program for it. */
export const typesIn = (context: Rule.RuleContext) => {
  const services: unknown = context.sourceCode.parserServices;
  if (isTyped(services) === false) return undefined;
  const { program, esTreeNodeToTSNodeMap: nodes } = services;
  const checker = program.getTypeChecker();
  const nodeOf = (node: Ancestor) => nodes.get(node);
  const typeOf = (node: Ancestor) => checker.getTypeAtLocation(nodeOf(node));
  return { program, checker, nodeOf, typeOf };
};

export type Types = ReturnType<typeof typesOf>;

/** The class or the interface a type is an instance of, whose bases `getBaseTypes` answers. */
export const declaredOf = ({ checker }: Types, type: ts.Type) => {
  const symbol = type.getSymbol();
  if (symbol === undefined) return undefined;
  const declared = checker.getDeclaredTypeOfSymbol(symbol);
  // A use such as `Task<string>` only refers to the declaration. The class itself, `typeof Task`,
  // has the same symbol and is no instance.
  const isInstance = type === declared || ('target' in type && type.target === declared);
  return isInstance && declared.isClassOrInterface() ? declared : undefined;
};

// A project may have a type of its own with the name of a builtin one.
export const isBuiltin = ({ program }: Types, type: ts.Type, name: string) =>
  type.getSymbol()?.getName() === name &&
  type
    .getSymbol()
    ?.getDeclarations()
    ?.some(declaration => program.isSourceFileDefaultLibrary(declaration.getSourceFile())) === true;

type TypedServices = {
  program: ts.Program;
  esTreeNodeToTSNodeMap: { get(node: Ancestor): ts.Node };
};

// The services of typescript-eslint, whose program is null when the run has no project.
const isTyped = (services: unknown): services is TypedServices => {
  if (typeof services !== 'object' || services === null) return false;
  const program = 'program' in services ? services.program : null;
  return program !== null && program !== undefined && 'esTreeNodeToTSNodeMap' in services;
};

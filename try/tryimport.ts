import type { Ancestor, Origin, Rule, Scope, Types } from '#core';
import { isTypeAt, originOf, originOfExport, stringOf, TRY_NAMES, typesIn } from '#core';
import { EXPRESSION_HOLDERS, NAME_FIELDS, TYPE_FIELDS } from './limits.ts';

/** A place that holds one of the names, and the nodes around it, the innermost last. */
type Occurrence = { node: Ancestor; name: string; holders: Ancestor[] };

/** What the file says about a name: its declarations, and whether this place is one or reads it. */
type Binding = { defs: Scope.Definition[]; def?: Scope.Definition; isRead?: boolean };

type Name = Ancestor | Scope.Reference['identifier'];

type Bindings = Map<Name, Binding>;

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Use $try, trySync$ and anyError only for the helpers of @honeyglass/utils/ts.',
      url: 'https://github.com/honeyglass/speclint#honeyglassspeclinttryimport',
    },
    messages: {
      origin:
        "Nothing proves that '{{name}}' is the helper '{{name}}' of '@honeyglass/utils/ts' here: {{origin}}. Write import { {{name}} } from '@honeyglass/utils/ts' and use it by this name, since a member access, a key in brackets and a rename prove nothing. A file hands it on with export { {{name}} } from '@honeyglass/utils/ts'. A copy misses the fixes of the package, and another value of that name misleads the reader: give a value that is no copy another name.",
      unresolved:
        "'{{name}}' is not the helper '{{name}}' of '@honeyglass/utils/ts' here: {{origin}}. An import of this name from '@honeyglass/utils/ts' gives no helper of the installed package in this file either. Change the project so that this import leads to an installed '@honeyglass/utils' that has the helper, then lint again. For a copy or another value of your own, another name is enough.",
      untyped:
        "Where '{{name}}' comes from is unknown: this file is linted without types, and only the TypeScript compiler can prove that it is the helper of '@honeyglass/utils/ts'. Lint the file with types: set 'projectService' in the parserOptions of the ESLint config, and include the file in a tsconfig.json.",
    },
    schema: [],
  },
  create: (context): Rule.RuleListener => {
    const types = typesIn(context);
    const occurrences: Occurrence[] = [];
    return {
      '*': (node: Rule.Node) => {
        const name = nameAt(context, types, node);
        if (name === undefined) return;
        occurrences.push({ node, name, holders: context.sourceCode.getAncestors(node) });
      },
      'Program:exit': () => {
        if (occurrences.length > 0) judge(context, types, occurrences);
      },
    };
  },
} satisfies Rule.RuleModule;

/** The helper's name that stands here: an identifier of any kind, or a string in place of one. */
const nameAt = (context: Rule.RuleContext, types: Types | undefined, node: Rule.Node) => {
  if ('name' in node && isReserved(node.name)) return node.name;
  const holder: Rule.Node | null = node.parent;
  if (holder === null) return undefined;
  const isComputed = 'computed' in holder && holder.computed;
  if (node.type === 'Identifier' && isComputed === false) return undefined;
  const text = stringOf(context, node);
  if (isComputed === false && isReserved(text) === false) return undefined;
  if (NAME_FIELDS.has(fieldOf(holder, node)) === false) return undefined;
  const typed = isComputed && types !== undefined ? textsOf(types, node) : [];
  return [text, ...typed].find(isReserved);
};

/** The texts that the type of a key names, one of them or each of a union. */
const textsOf = (types: Types, key: Ancestor) => {
  const type = types.typeOf(key);
  const parts = type.isUnion() ? type.types : [type];
  return parts.flatMap(part => (part.isStringLiteral() ? [part.value] : []));
};

const isReserved = (name: unknown): name is string => TRY_NAMES.some(helper => helper === name);

const fieldOf = (holder: Ancestor, node: Ancestor) => {
  const fields = Object.entries(holder);
  return fields.find(([, value]) => [value].flat().includes(node))?.[0] ?? '';
};

/** Reports each occurrence that is no type and no proven helper of the package. */
const judge = (context: Rule.RuleContext, types: Types | undefined, occurrences: Occurrence[]) => {
  const bindings = bindingsOf(context);
  const reported = new Set<number>();
  for (const occurrence of occurrences) {
    const { node, name } = occurrence;
    // `{ $try }` and `export { $try }` hold one name in two nodes, and both have to pass.
    const [start] = context.sourceCode.getRange(node);
    if (reported.has(start)) continue;
    if (isType(types, occurrence, bindings)) continue;
    const origin = types && proofOf(context, types, occurrence, bindings);
    if (origin?.helper === name) continue;
    reported.add(start);
    const messageId = origin === undefined ? 'untyped' : messageOf(origin, name);
    context.report({ node, messageId, data: { name, origin: textOf(origin) } });
  }
};

const bindingsOf = (context: Rule.RuleContext): Bindings => {
  const { scopes } = context.sourceCode.scopeManager;
  const reads = scopes
    .flatMap(scope => scope.references)
    .map((reference): [Name, Binding] => [
      reference.identifier,
      { defs: reference.resolved?.defs ?? [], isRead: reference.isReadOnly() },
    ]);
  const declarations = scopes
    .flatMap(scope => scope.variables)
    .flatMap(({ defs }) => defs.map((def): [Name, Binding] => [def.name, { defs, def }]));
  return new Map([...reads, ...declarations]);
};

/** Whether a name stands inside a type, or every declaration of it in the file is a type. */
const isType = (types: Types | undefined, { node, holders }: Occurrence, bindings: Bindings) => {
  const path = [...holders, node];
  if (holders.some((holder, i) => isTypeField(holder, path[i + 1] ?? node))) return true;
  const [declaration, holder] = holders.slice(-2);
  const isExport = holder?.type === 'ExportSpecifier' && isFrom(declaration) === false;
  const defs = bindings.get(isExport ? holder.local : node)?.defs ?? [];
  if (defs.length > 0) return defs.every(isTypeDef);
  const exported = isExport ? holder.exported : undefined;
  return types !== undefined && exported !== undefined && isTypeAt(types, exported);
};

// ESLint's types know nothing of TypeScript's own nodes and definitions.
const isTypeDef = (def: Scope.Definition) => {
  const kind: string = def.type;
  return kind === 'Type';
};

const isTypeField = (holder: Ancestor, node: Ancestor) => {
  const field = fieldOf(holder, node);
  const kind: string = holder.type;
  return TYPE_FIELDS.has(field) || (kind === 'TSInterfaceDeclaration' && field !== 'id');
};

const isFrom = (declaration: Ancestor | undefined) =>
  declaration?.type === 'ExportNamedDeclaration' && declaration.source != null;

/**
 * The origin of an occurrence that is one of these: a name in an import, in an `export … from` or in
 * the pattern of an awaited `import()`, or a read of a declared name in an expression. At any other
 * place the way to a helper ends.
 */
const proofOf = (
  context: Rule.RuleContext,
  types: Types,
  { node, name, holders }: Occurrence,
  bindings: Bindings,
): Origin => {
  const [declaration, holder] = holders.slice(-2);
  if (holder?.type === 'ExportSpecifier' && isFrom(declaration))
    return originOfExport(context, types, holder);
  const def = bindings.get(declaredIn(holder) ?? node)?.def;
  if (def !== undefined) return originOf(context, types, def);
  const { defs, isRead } = bindings.get(node) ?? { defs: [] };
  const isInExpression = isRead === true && EXPRESSION_HOLDERS.has(holder?.type ?? '');
  const origins = isInExpression ? defs.map(def => originOf(context, types, def)) : [];
  const foreign = origins.find(({ helper }) => helper !== name);
  const place = `${context.filename}:${context.sourceCode.getLoc(node).start.line}`;
  return foreign ?? origins[0] ?? { place };
};

/** The name an import declares, or the short form `{ $try }`: both write it in two nodes. */
const declaredIn = (holder: Ancestor | undefined) => {
  if (holder?.type === 'ImportSpecifier') return holder.local;
  return holder?.type === 'Property' && holder.shorthand ? holder.value : undefined;
};

const messageOf = ({ importable }: Origin, name: string) =>
  importable?.includes(name) === false ? 'unresolved' : 'origin';

const textOf = ({ helper, place }: Origin = {}) => {
  if (helper !== undefined) return `it is the helper '${helper}' of that package`;
  if (place !== undefined) return `the way to it ends at ${place}`;
  return 'the compiler finds no declaration of it';
};

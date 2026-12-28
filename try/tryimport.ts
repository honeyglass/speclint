import type { Ancestor, Rule, Scope } from '#core';
import { endsWithPath, keyOf, originalName, partsOf, stringOf, variableOf } from '#core';
import { CODE_ENDING, TRY_MODULE, TRY_NAMES, NOT_VARIABLES } from './limits.ts';

/** A place that names a helper. Without a `source`, this file declares the name itself. */
type Helper = { node: Ancestor; name: string; source?: string | undefined };
type ExportSpecifier = Extract<Ancestor, { type: 'ExportSpecifier' }>;

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Import $try, trySync$ and anyError only from @honeyglass/utils/ts.',
      url: 'https://github.com/honeyglass/speclint#honeyglassspeclinttryimport',
    },
    messages: {
      source:
        "'{{name}}' comes from '{{source}}' here and not from '@honeyglass/utils/ts': a copy misses the fixes of the package, and another function of that name misleads the reader. Import '{{name}}' from '{{from}}' instead.",
      declared:
        "This file declares '{{name}}' itself, the name of a helper of '@honeyglass/utils/ts': a copy misses the fixes of the package, and another value of that name misleads the reader. Import '{{name}}' from '{{from}}' instead of writing it, or give a value that is no copy another name.",
      reexport:
        "This export hands on '{{name}}', the name of a helper of '@honeyglass/utils/ts'. Only the one file in the option 'reexport' of this rule may do that, so that every other file imports the helper from one place. Remove the export, and import '{{name}}' from '{{from}}' in each file that uses it.",
    },
    schema: [
      {
        type: 'object',
        properties: {
          reexport: {
            type: 'string',
            description:
              "the path of the one file that re-exports the helpers, matched as a suffix of the linted file's path and of an import's source, such as 'core/try.ts'",
          },
        },
        required: ['reexport'],
        additionalProperties: false,
      },
    ],
  },
  create: (context): Rule.RuleListener => {
    const option: unknown = context.options[0];
    const file = isOption(option) ? option.reexport : undefined;
    const isReexportFile = file !== undefined && endsWithPath(context.filename, file);
    const from = file === undefined || isReexportFile ? TRY_MODULE : file;
    const isAllowed = (source: string) =>
      source === TRY_MODULE || (file !== undefined && isImportOf(context, source, file));
    const report = ({ node, name, source }: Helper) => {
      const messageId = source === undefined ? 'declared' : 'source';
      context.report({ node, messageId, data: { name, source: source ?? '', from } });
    };
    return {
      Program: () => {
        // A class and an enum define their name in two scopes, with one node.
        const reported = new Set<Ancestor>();
        const { scopes } = context.sourceCode.scopeManager;
        for (const variable of scopes.flatMap(scope => scope.variables)) {
          const helper = helpersOf(context, variable).find(
            ({ source }) => source === undefined || isAllowed(source) === false,
          );
          if (helper === undefined || reported.has(helper.node)) continue;
          reported.add(helper.node);
          report(helper);
        }
      },
      ExportNamedDeclaration: ({ source, specifiers }) => {
        for (const node of specifiers) {
          const name = reexportedBy(context, node, source);
          if (name === undefined) continue;
          if (isReexportFile === false) {
            context.report({ node, messageId: 'reexport', data: { name, from } });
            continue;
          }
          // Without a source the export hands on an import, which `Program` has judged.
          const path = source == null ? undefined : stringOf(context, source);
          if (path === undefined || isAllowed(path)) continue;
          report({ node, name, source: path });
        }
      },
    };
  },
} satisfies Rule.RuleModule;

// The key is enough here: ESLint has checked the option against `schema` before.
const isOption = (option: unknown): option is { reexport: string } =>
  typeof option === 'object' && option !== null && 'reexport' in option;

const isHelperName = (name: unknown): name is string => TRY_NAMES.has(name);

const helpersOf = (context: Rule.RuleContext, { name, defs }: Scope.Variable): Helper[] =>
  defs.flatMap(def => {
    const { source, exported } = originOf(context, def);
    const helper = [exported, name].find(isHelperName);
    if (helper === undefined || NOT_VARIABLES.has(def.type)) return [];
    return [{ node: def.name, name: helper, source }];
  });

/** The module a definition takes its value from, and the name that module exports it under. */
const originOf = (context: Rule.RuleContext, def: Scope.Definition) => {
  // ESLint's types do not know `import path = require('node:path')`, whose parent has no source.
  if (def.type === 'ImportBinding' && def.parent.type === 'ImportDeclaration')
    return {
      source: stringOf(context, def.parent.source),
      exported: originalName(context, def.name),
    };
  if (def.type !== 'Variable' || def.node.init == null) return {};
  const source = loadedBy(context, def.node.init);
  if (source === undefined) return {};
  const [outer, parent] = context.sourceCode.getAncestors(def.name).slice(-2);
  // In `{ $try = fallback }` the default stands between the name and its property.
  const property = parent?.type === 'AssignmentPattern' ? outer : parent;
  const holder = property?.type === 'Property' ? property : def.node.init;
  return { source, exported: keyOf(context, holder) };
};

/** The source of a `require` or an `import()`, also behind `await` and a member. */
const loadedBy = (context: Rule.RuleContext, init: Ancestor) => {
  let load = init;
  while (load.type === 'AwaitExpression' || load.type === 'MemberExpression')
    load = load.type === 'AwaitExpression' ? load.argument : load.object;
  if (load.type === 'ImportExpression') return stringOf(context, load.source);
  if (load.type !== 'CallExpression' || load.callee.type !== 'Identifier') return undefined;
  const [source] = load.arguments;
  if (load.callee.name !== 'require' || source === undefined) return undefined;
  return stringOf(context, source);
};

/** The name of the helper that an `export { … }` hands on from another module. */
const reexportedBy = (
  context: Rule.RuleContext,
  { local, exported }: ExportSpecifier,
  source: Ancestor | null | undefined,
) => {
  if (source != null) return [textOf(local), textOf(exported)].find(isHelperName);
  const isImported =
    local.type === 'Identifier' && variableOf(context, local)?.defs[0]?.type === 'ImportBinding';
  if (isImported === false) return undefined;
  return [originalName(context, local), textOf(exported)].find(isHelperName);
};

const textOf = (node: ExportSpecifier['local']) =>
  node.type === 'Identifier' ? node.name : node.value;

const isImportOf = (context: Rule.RuleContext, source: string, file: string) => {
  const path = pathOf(context, source).replace(CODE_ENDING, '');
  const suffix = file.replace(CODE_ENDING, '');
  // `#core` and `../core` name the folder, and mean the index file in it.
  return endsWithPath(path, suffix) || endsWithPath(`${path}/index`, suffix);
};

// Where an alias points stands in a package.json or a tsconfig.json, which a rule does not read.
// Its text counts as the path, without the sign that marks it, as in `#core` and `@/core`.
const pathOf = (context: Rule.RuleContext, source: string) => {
  if (source.startsWith('.') === false) return source.replace(/^\W/, '');
  const parts = partsOf(context.filename).slice(0, -1);
  const steps = source.split('/').filter(step => step !== '' && step !== '.');
  for (const step of steps) {
    if (step === '..') parts.pop();
    if (step !== '..') parts.push(step);
  }
  return parts.join('/');
};

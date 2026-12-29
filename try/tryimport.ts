import type { Ancestor, Rule, Scope } from '#core';
import {
  endsWithPath,
  keyOf,
  originalName,
  partsOf,
  stringOf,
  UTILS_MODULE,
  variableOf,
} from '#core';
import {
  CODE_ENDING,
  NOT_VARIABLES,
  PLAIN_PATH,
  REEXPORT_FILE,
  RELATIVE,
  SUBPATH_IMPORT,
  TRY_NAMES,
} from './limits.ts';
import { importedFile } from './tryimport.imports.ts';

/**
 * A place that names a helper. Without a `source`, this file declares the name itself. `exported` is
 * the name of the export it takes from there, `*` in `export * as`, and missing where the code names
 * none.
 */
type Helper = { node: Ancestor; name: string; source?: string | undefined; exported?: unknown };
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
        "'{{name}}' comes from '{{source}}' here and not from '@honeyglass/utils/ts': a copy misses the fixes of the package, and another function of that name misleads the reader. Import '{{name}}' from {{from}} instead.",
      declared:
        "This file declares '{{name}}' itself, the name of a helper of '@honeyglass/utils/ts': a copy misses the fixes of the package, and another value of that name misleads the reader. Import '{{name}}' from {{from}} instead of writing it, or give a value that is no copy another name.",
      alias:
        "'{{name}}' stands for something else here than the export '{{name}}' of '{{source}}', so the name misleads the reader. Give this value a name that no helper of the package has, and import '{{name}}' from {{from}} where you need the helper.",
      reexport:
        "This export hands on '{{name}}', the name of a helper of '@honeyglass/utils/ts'. Only the one file in the option 'reexport' of this rule may do that, so that every other file imports the helper from one place. Remove the export, and import '{{name}}' from {{from}} in each file that uses it.",
    },
    schema: [
      {
        type: 'object',
        properties: {
          reexport: {
            type: 'string',
            pattern: REEXPORT_FILE,
            description:
              "the path of the one file that re-exports the helpers, with at least one folder, matched as a suffix of the linted file's path and of the path an import names, such as 'core/try.ts'",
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
    const from =
      file === undefined || isReexportFile
        ? `'${UTILS_MODULE}'`
        : `the file '${file}' (by a relative path, or by a '#…' import whose entry in package.json is one string that leads to it)`;
    const isAllowed = (source: string) =>
      source === UTILS_MODULE || (file !== undefined && isImportOf(context, source, file));
    const faultOf = ({ name, source, exported }: Helper) => {
      if (source === undefined) return 'declared';
      if (isAllowed(source) === false) return 'source';
      // The re-export file may hand on `$try` as `attempt`, so there the name proves nothing.
      const isOther = source === UTILS_MODULE ? exported !== name : exported === '*';
      return isOther ? 'alias' : undefined;
    };
    const report = (helper: Helper) => {
      const messageId = faultOf(helper);
      if (messageId === undefined) return;
      const { node, name, source = '' } = helper;
      context.report({ node, messageId, data: { name, source, from } });
    };
    const reportExport = (helper: Helper) => {
      if (isReexportFile) {
        report(helper);
        return;
      }
      const { node, name } = helper;
      context.report({ node, messageId: 'reexport', data: { name, from } });
    };
    // An `alias` at the import covers its export where the value is no helper of the package.
    const isJudged = (local: Ancestor) =>
      isReexportFile ||
      importedBy(context, local).some(
        helper => faultOf(helper) === 'alias' && isHelperName(helper.exported) === false,
      );
    return {
      Program: () => {
        // A class and an enum define their name in two scopes, with one node.
        const reported = new Set<Ancestor>();
        const { scopes } = context.sourceCode.scopeManager;
        for (const variable of scopes.flatMap(scope => scope.variables)) {
          const helper = helpersOf(context, variable).find(
            candidate => faultOf(candidate) !== undefined,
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
          // Without a source the export hands on an import, which `Program` has judged.
          if (source == null && isJudged(node.local)) continue;
          const path = source == null ? undefined : stringOf(context, source);
          reportExport({ node, name, source: path, exported: textOf(node.local) });
        }
      },
      ExportAllDeclaration: node => {
        const name = node.exported == null ? undefined : textOf(node.exported);
        if (isHelperName(name) === false) return;
        reportExport({ node, name, source: stringOf(context, node.source), exported: '*' });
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
    const helper = [name, exported].find(isHelperName);
    if (helper === undefined || NOT_VARIABLES.has(def.type)) return [];
    return [{ node: def.name, name: helper, source, exported }];
  });

/** The module a definition takes its value from, and the name that module exports it under. */
const originOf = (context: Rule.RuleContext, def: Scope.Definition) => {
  // ESLint's types do not know `import path = require('node:path')`, whose parent has no source.
  if (def.type === 'ImportBinding' && def.parent.type === 'ImportDeclaration')
    return {
      source: stringOf(context, def.parent.source),
      exported: def.node.type === 'ImportSpecifier' ? originalName(context, def.name) : undefined,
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
  if (source != null) return [textOf(exported), textOf(local)].find(isHelperName);
  const isImported =
    local.type === 'Identifier' && variableOf(context, local)?.defs[0]?.type === 'ImportBinding';
  if (isImported === false) return undefined;
  return [originalName(context, local), textOf(exported)].find(isHelperName);
};

/** The helpers behind the local name an `export { … }` hands on. */
const importedBy = (context: Rule.RuleContext, local: Ancestor) => {
  const variable = local.type === 'Identifier' ? variableOf(context, local) : undefined;
  return variable === undefined ? [] : helpersOf(context, variable);
};

const textOf = (node: ExportSpecifier['local']) =>
  node.type === 'Identifier' ? node.name : node.value;

const isImportOf = (context: Rule.RuleContext, source: string, file: string) => {
  if (SUBPATH_IMPORT.test(source)) {
    const path = importedFile(context, source);
    return path !== undefined && endsWithPath(path, file);
  }
  if (RELATIVE.test(source) === false || PLAIN_PATH.test(source) === false) return false;
  const path = resolvedFrom(context.filename, source);
  return spellingsOf(file).some(spelling => endsWithPath(path, spelling));
};

/** Every way an import may write the file: `core/index.ts` is also `core/index`, `core/index.js` and `core`. */
const spellingsOf = (file: string) => {
  const bare = file.replace(CODE_ENDING, '');
  // TypeScript lets an import name the JavaScript file that it writes for a TypeScript file.
  const emitted = file.replace(/\.([cm]?)tsx?$/, '.$1js');
  return [file, bare, emitted, bare.replace(/\/index$/, '')];
};

const resolvedFrom = (filename: string, source: string) => {
  const parts = partsOf(filename).slice(0, -1);
  const steps = source.split('/').filter(step => step !== '' && step !== '.');
  for (const step of steps) {
    if (step === '..') parts.pop();
    if (step !== '..') parts.push(step);
  }
  return parts.join('/');
};

import type { Rule, Scope } from './eslint.ts';
import { TRY_NAMES, UTILS_MODULE } from './limits.ts';
import type { Ancestor, Types } from './resolver.ts';
import { initOf, keyOf, originalName, stringOf, variableOf } from './resolver.ts';
import { ts } from './typescript.ts';

/**
 * The helper of UTILS_MODULE a name stands for, if any, and the place that declares the value.
 * `importable` holds the helpers that an import of UTILS_MODULE gives in the linted file.
 */
export type Origin = {
  helper?: string | undefined;
  place?: string | undefined;
  importable?: string[];
};

/** The origin of what a definition names. */
export const originOf = (
  context: Rule.RuleContext,
  types: Types | undefined,
  def: Scope.Definition,
): Origin => {
  if (types === undefined) return { helper: importedHelper(context, def) };
  const isTaken = def.type === 'ImportBinding' || loadOf(context, def) !== undefined;
  // A declaration in a `declare module` merges with the one of the package, so no symbol is asked.
  if (isTaken === false) return { place: placeOf(types.nodeOf(def.name)) };
  return originIn(context, types, takenBy(context, types, def));
};

/** The origin of a name without a definition in the file, such as the one of an `export … from`. */
export const originAt = (
  context: Rule.RuleContext,
  types: Types | undefined,
  node: Ancestor,
): Origin => (types === undefined ? {} : originIn(context, types, symbolAt(types, node)));

/** Whether a name without a definition in the file stands for a type alone, as a global interface. */
export const isTypeAt = (types: Types | undefined, node: Ancestor) => {
  const symbol = types && symbolAt(types, node);
  // The compiler also makes a type of a name that nothing declares.
  if (symbol?.declarations === undefined) return false;
  return (symbol.flags & ts.SymbolFlags.Type) !== 0 && (symbol.flags & ts.SymbolFlags.Value) === 0;
};

/** The helper a call runs, past an import, a namespace, a `require` and an `import()`. */
export const calledHelper = (context: Rule.RuleContext, types: Types, callee: Ancestor) => {
  const { root, keys } = chainOf(context, callee);
  return helperIn(context, types, memberAt(types, valueOf(context, types, root), keys));
};

/** The name a definition takes from a module, by an import, a `require` or an `import()`. */
export const takenName = (context: Rule.RuleContext, def: Scope.Definition) => {
  if (def.type !== 'ImportBinding') return loadOf(context, def)?.keys.at(-1);
  return def.node.type === 'ImportSpecifier' ? originalName(context, def.name) : undefined;
};

/** Without types, only what a file takes from UTILS_MODULE itself counts. */
const importedHelper = (context: Rule.RuleContext, def: Scope.Definition) => {
  // ESLint's types do not know `import path = require('node:path')`, whose parent has no source.
  const isImport = def.type === 'ImportBinding' && def.parent.type === 'ImportDeclaration';
  const source = isImport ? def.parent.source : loadOf(context, def)?.source;
  if (source === undefined || stringOf(context, source) !== UTILS_MODULE) return undefined;
  return TRY_NAMES.find(name => name === takenName(context, def));
};

/** A file that a `require` loads and the program does not hold, or an export of it. */
type Unread = { path: string; name?: string };
type Value = ts.Symbol | Unread;

const isUnread = (value: Value): value is Unread => 'path' in value;

const originIn = (context: Rule.RuleContext, types: Types, value: Value | undefined): Origin => {
  const helper = helperIn(context, types, value);
  if (helper !== undefined) return { helper };
  return { place: placeIn(value), importable: importableIn(context, types) };
};

/** The one question: is this value an export of the file UTILS_MODULE leads to from here? */
const helperIn = (context: Rule.RuleContext, types: Types, value: Value | undefined) => {
  if (value === undefined) return undefined;
  if (isUnread(value)) return TRY_NAMES.find(name => name === value.name);
  const path = packageFile(context, types);
  const module = path === undefined ? undefined : moduleAt(types, path);
  return TRY_NAMES.find(name => module && memberAt(types, module, [name]) === value);
};

const placeIn = (value: Value | undefined) => {
  if (value !== undefined && isUnread(value)) return value.path;
  const [declaration] = value?.declarations ?? [];
  return declaration && placeOf(declaration);
};

/** `paths`, `baseUrl` and a `declare module` stand before the package, so none of it is reached. */
const importableIn = (context: Rule.RuleContext, types: Types) => {
  const path = packageFile(context, types);
  const isDeclared = types.checker
    .getAmbientModules()
    .some(({ name }) => name === `"${UTILS_MODULE}"`);
  if (path === undefined || isDeclared) return [];
  const options = types.program.getCompilerOptions();
  const { resolvedModule } = ts.resolveModuleName(UTILS_MODULE, context.filename, options, ts.sys);
  if (resolvedModule?.resolvedFileName !== path) return [];
  const module = moduleAt(types, path);
  // The program does not hold the package where only a `require` names it.
  return TRY_NAMES.filter(name => module === undefined || memberAt(types, module, [name]));
};

const placeOf = (node: ts.Node) => {
  const file = node.getSourceFile();
  const { line } = file.getLineAndCharacterOfPosition(node.getStart());
  return `${file.fileName}:${line + 1}`;
};

const cachesByProgram = new WeakMap<ts.Program, ts.ModuleResolutionCache>();

/**
 * The file of the installed or linked package that UTILS_MODULE leads to from the linted file.
 * `paths` and `baseUrl` could give the name to any file, and a `package.json` to its own folder,
 * which is no external library to the compiler.
 */
const packageFile = ({ filename }: Rule.RuleContext, { program }: Types) => {
  const options = { ...program.getCompilerOptions(), paths: undefined, baseUrl: undefined };
  const cache =
    cachesByProgram.get(program) ??
    ts.createModuleResolutionCache(program.getCurrentDirectory(), path => path, options);
  cachesByProgram.set(program, cache);
  const { resolvedModule } = ts.resolveModuleName(UTILS_MODULE, filename, options, ts.sys, cache);
  return resolvedModule?.isExternalLibraryImport === true
    ? resolvedModule.resolvedFileName
    : undefined;
};

const moduleAt = ({ program, checker }: Types, path: string) => {
  const file = program.getSourceFile(path);
  return file && checker.getSymbolAtLocation(file);
};

const symbolAt = (types: Types, node: Ancestor) =>
  unaliased(types, types.checker.getSymbolAtLocation(types.nodeOf(node)));

const unaliased = ({ checker }: Types, symbol: ts.Symbol | undefined) =>
  symbol !== undefined && (symbol.flags & ts.SymbolFlags.Alias) !== 0
    ? checker.getAliasedSymbol(symbol)
    : symbol;

/** Reads the symbols of modules, not their types: the type of a namespace also follows a spread. */
const memberAt = (types: Types, value: Value | undefined, keys: (string | undefined)[]) =>
  keys.reduce((module: Value | undefined, key) => {
    if (module === undefined || key === undefined) return undefined;
    if (isUnread(module))
      return module.name === undefined ? { path: module.path, name: key } : undefined;
    if ((module.flags & ts.SymbolFlags.ValueModule) === 0) return undefined;
    return unaliased(types, types.checker.tryGetMemberInModuleExports(key, module));
  }, value);

const valueOf = (context: Rule.RuleContext, types: Types, node: Ancestor): Value | undefined => {
  const source = sourceOf(context, node);
  if (source !== undefined) return loadedBy(context, types, { root: node, source });
  const def = node.type === 'Identifier' ? variableOf(context, node)?.defs[0] : undefined;
  return def && takenBy(context, types, def);
};

const takenBy = (context: Rule.RuleContext, types: Types, def: Scope.Definition) => {
  if (def.type === 'ImportBinding') return symbolAt(types, def.name);
  const load = loadOf(context, def);
  return load && memberAt(types, loadedBy(context, types, load), load.keys);
};

/** A `require` or an `import()`, and what it names. */
type Load = { root: Ancestor; source: Ancestor };

/**
 * TypeScript answers `any` for a `require` in a TypeScript file and for an `import()` of a name in a
 * variable, so its resolver is asked where the name leads.
 */
const loadedBy = (
  context: Rule.RuleContext,
  types: Types,
  { root, source }: Load,
): Value | undefined => {
  const name = stringOf(context, source);
  if (name === undefined) return undefined;
  const { resolvedModule } = ts.resolveModuleName(
    name,
    context.filename,
    types.program.getCompilerOptions(),
    ts.sys,
    undefined,
    undefined,
    root.type === 'ImportExpression' ? ts.ModuleKind.ESNext : ts.ModuleKind.CommonJS,
  );
  if (resolvedModule === undefined) return undefined;
  const { resolvedFileName: path } = resolvedModule;
  return moduleAt(types, path) ?? (packageFile(context, types) === path ? { path } : undefined);
};

/** The `require` or the `import()` behind a variable, and the keys that lead from it to the name. */
const loadOf = (context: Rule.RuleContext, def: Scope.Definition) => {
  if (def.type !== 'Variable' || def.node.init == null) return undefined;
  const { root, keys } = chainOf(context, def.node.init);
  const source = sourceOf(context, root);
  if (source === undefined) return undefined;
  const ancestors = context.sourceCode.getAncestors(def.name);
  // A default, as in `{ $try = fallback }`, has no key of its own.
  const steps = ancestors
    .slice(ancestors.indexOf(def.node) + 1)
    .filter(({ type }) => type !== 'ObjectPattern' && type !== 'AssignmentPattern');
  const path = [...keys, ...steps.map(step => keyOf(context, step))];
  // A list, a rest element and an unknown key make a value of their own.
  return path.includes(undefined) ? undefined : { root, source, keys: path };
};

/** What an expression starts from, past `await`, and the keys it reads from there. */
const chainOf = (
  context: Rule.RuleContext,
  node: Ancestor,
): { root: Ancestor; keys: (string | undefined)[] } => {
  if (node.type === 'AwaitExpression') return chainOf(context, node.argument);
  if (node.type !== 'MemberExpression') return { root: node, keys: [] };
  const { root, keys } = chainOf(context, node.object);
  return { root, keys: [...keys, keyOf(context, node)] };
};

/** The module a `require` or an `import()` names. */
const sourceOf = (context: Rule.RuleContext, node: Ancestor) => {
  if (node.type === 'ImportExpression') return node.source;
  if (node.type !== 'CallExpression' || isRequire(context, node.callee) === false) return undefined;
  return node.arguments[0];
};

/** Whether this is the `require` of Node, and no function the file writes under that name. */
const isRequire = (context: Rule.RuleContext, callee: Ancestor) => {
  if (callee.type !== 'Identifier' || callee.name !== 'require') return false;
  const init = initOf(context, callee);
  if (init?.type !== 'CallExpression')
    return variableOf(context, callee)?.defs.every(isAmbient) ?? true;
  return [originalName(context, init.callee), keyOf(context, init.callee)].includes(
    'createRequire',
  );
};

/** Whether a file only says that a name exists, as in `declare const require: NodeJS.Require`. */
const isAmbient = (def: Scope.Definition) =>
  def.type === 'Variable' && 'declare' in def.parent && def.parent.declare === true;

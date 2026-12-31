import type { Rule, Scope } from './eslint.ts';
import {
  EXPORT_KEY,
  IMPORT_STATEMENT,
  MODULE_LINKS,
  STATEMENT_HOLDERS,
  TRY_NAMES,
  TYPED_FILE,
  UTILS_MODULE,
} from './limits.ts';
import type { Ancestor, Types } from './resolver.ts';
import { variableOf } from './resolver.ts';
import { ts } from './typescript.ts';

type ExportSpecifier = Extract<Ancestor, { type: 'ExportSpecifier' }>;

/**
 * The helper of UTILS_MODULE a name stands for, if any, and the place that declares the value.
 * `importable` holds the helpers that an import of UTILS_MODULE gives in the linted file.
 */
export type Origin = {
  helper?: string | undefined;
  place?: string | undefined;
  importable?: string[];
};

/**
 * The origin of a name the file declares. Two declarations prove one: `import { $try } from '…'` and
 * `const { $try } = await import('…')`.
 */
export const originOf = (
  context: Rule.RuleContext,
  types: Types,
  def: Scope.Definition,
): Origin => {
  const isProof = isNamedImport(context, def) || pathOf(context, def) !== undefined;
  // A declaration in a `declare module` merges with the one of the package, so no symbol is asked.
  if (isProof === false) return { place: placeOf(types.nodeOf(def.name)) };
  return originIn(context, types, takenBy(context, types, def));
};

/** The origin of a name in an `export … from`. One form proves it: `export { $try } from '…'`. */
export const originOfExport = (
  context: Rule.RuleContext,
  types: Types,
  { local, exported }: ExportSpecifier,
): Origin => {
  if (isOneName(context, local, exported) === false)
    return { place: placeOf(types.nodeOf(exported)) };
  return originIn(context, types, symbolAt(types, exported));
};

const isNamedImport = (context: Rule.RuleContext, { type, node }: Scope.Definition) =>
  type === 'ImportBinding' &&
  node.type === 'ImportSpecifier' &&
  isOneName(context, node.imported, node.local);

/** Whether a specifier writes one identifier: `$try`, and neither `$try as $try` nor `'$try'`. */
const isOneName = ({ sourceCode }: Rule.RuleContext, name: Ancestor, other: Ancestor) =>
  name.type === 'Identifier' && sourceCode.getRange(name)[0] === sourceCode.getRange(other)[0];

/** Whether a name without a definition in the file stands for a type alone, as a global interface. */
export const isTypeAt = (types: Types, node: Ancestor) => {
  const symbol = symbolAt(types, node);
  if (symbol === undefined) return false;
  return (symbol.flags & ts.SymbolFlags.Type) !== 0 && (symbol.flags & ts.SymbolFlags.Value) === 0;
};

/**
 * The helper a call runs by a name that an import or `const { $try } = await import('…')` declares. It
 * takes a renamed import too: that lets nothing through, and `tryimport` reports the new name.
 */
export const calledHelper = (context: Rule.RuleContext, types: Types, callee: Ancestor) => {
  const def = callee.type === 'Identifier' ? variableOf(context, callee)?.defs[0] : undefined;
  return def && helperIn(context, types, takenBy(context, types, def));
};

const originIn = (
  context: Rule.RuleContext,
  types: Types,
  value: ts.Symbol | undefined,
): Origin => {
  const helper = helperIn(context, types, value);
  if (helper !== undefined) return { helper };
  return { place: placeIn(value), importable: importableIn(context, types) };
};

/** The one question: is this value an export of the file UTILS_MODULE leads to from here? */
const helperIn = (context: Rule.RuleContext, types: Types, value: ts.Symbol | undefined) => {
  if (value === undefined) return undefined;
  const path = packageFile(context, types);
  const module = path === undefined ? undefined : moduleAt(types, path);
  return TRY_NAMES.find(name => exportOf(types, module, name) === value);
};

const placeIn = (value: ts.Symbol | undefined) => {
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
  // The program lacks a file that nothing imports. One without types it lacks after an import too.
  if (types.program.getSourceFile(path) === undefined)
    return TYPED_FILE.test(path) ? TRY_NAMES : [];
  const module = moduleAt(types, path);
  return TRY_NAMES.filter(name => exportOf(types, module, name) !== undefined);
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
  behindLinks(types, types.checker.getSymbolAtLocation(types.nodeOf(node)));

/** The symbol behind each link that proves an origin. Any other link is the end of the way. */
const behindLinks = ({ checker }: Types, symbol: ts.Symbol | undefined) => {
  const visited = new Set<ts.Symbol | undefined>();
  let value = symbol;
  while (visited.has(value) === false) {
    visited.add(value);
    if (value && isLinked(checker, value)) value = checker.getImmediateAliasedSymbol(value);
  }
  return value;
};

/** `undefined` and `globalThis` have no declaration, so they are no link either. */
const isLinked = (checker: ts.TypeChecker, { declarations = [] }: ts.Symbol) =>
  declarations.length > 0 && declarations.every(node => isLink(checker, node));

const isLink = (checker: ts.TypeChecker, node: ts.Declaration) => {
  if (MODULE_LINKS.has(node.kind) === false) return false;
  const source = ts.findAncestor(node, isImportOrExport)?.moduleSpecifier;
  return source === undefined || hasOnlyExports(checker.getSymbolAtLocation(source));
};

const isImportOrExport = (node: ts.Node): node is ts.ImportDeclaration | ts.ExportDeclaration =>
  ts.isImportDeclaration(node) || ts.isExportDeclaration(node);

/**
 * Whether a module holds nothing but exports with a name and `export *`. The compiler keeps
 * `export = utils` in the same table, follows it to a member and names no link for it.
 */
const hasOnlyExports = (module: ts.Symbol | undefined) =>
  [...(module?.exports?.keys() ?? [])].every(
    key => key === ts.InternalSymbolName.ExportStar || EXPORT_KEY.test(String(key)),
  );

/** Reads the symbols of modules, not their types: a type also follows a cast and an annotation. */
const exportOf = (types: Types, module: ts.Symbol | undefined, name: string) => {
  const isFile = module?.declarations?.some(node => ts.isSourceFile(node)) === true;
  if (isFile === false || hasOnlyExports(module) === false) return undefined;
  return behindLinks(types, types.checker.tryGetMemberInModuleExports(name, module));
};

/** What a declaration takes from a module, by an import or an awaited `import()`. */
const takenBy = (context: Rule.RuleContext, types: Types, def: Scope.Definition) => {
  if (def.type === 'ImportBinding') return symbolAt(types, def.name);
  const path = pathOf(context, def);
  const module = path && types.checker.getSymbolAtLocation(types.nodeOf(path));
  return exportOf(types, module, def.name.name);
};

/**
 * The path in `const { $try } = await import('…')`. The one form of an `import()` that proves an
 * origin is a statement of its own: the name itself in a pattern of one level, and IMPORT_STATEMENT.
 */
const pathOf = ({ sourceCode }: Rule.RuleContext, { name }: Scope.Definition) => {
  const nodes = sourceCode.getAncestors(name).slice(-5);
  const [holder, declaration, declarator, pattern, property] = nodes;
  if (STATEMENT_HOLDERS.has(holder?.type ?? '') === false) return undefined;
  if (declaration === undefined || pattern?.type !== 'ObjectPattern') return undefined;
  if (property?.type !== 'Property' || property.shorthand === false) return undefined;
  const names = new Set(pattern.properties.flatMap(node => sourceCode.getTokens(node)));
  const around = sourceCode.getTokens(declaration).filter(token => names.has(token) === false);
  if (IMPORT_STATEMENT.test(around.map(({ value }) => value).join(' ')) === false) return undefined;
  const init = declarator?.type === 'VariableDeclarator' ? declarator.init : undefined;
  const load = init?.type === 'AwaitExpression' ? init.argument : undefined;
  return load?.type === 'ImportExpression' ? load.source : undefined;
};

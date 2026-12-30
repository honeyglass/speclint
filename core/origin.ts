import type { Rule, Scope } from './eslint.ts';
import { MODULE_LINKS, TRY_NAMES, TYPED_FILE, UTILS_MODULE } from './limits.ts';
import type { Ancestor, Types } from './resolver.ts';
import { keyOf, variableOf } from './resolver.ts';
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

/** What an expression or a pattern starts from, and the keys it reads from there. */
type Chain = { root: Ancestor; keys: (string | undefined)[] };

/** The origin of what a definition names. */
export const originOf = (
  context: Rule.RuleContext,
  types: Types,
  def: Scope.Definition,
): Origin => {
  const isTaken = def.type === 'ImportBinding' || importOf(context, def) !== undefined;
  // A declaration in a `declare module` merges with the one of the package, so no symbol is asked.
  if (isTaken === false) return { place: placeOf(types.nodeOf(def.name)) };
  return originIn(context, types, takenBy(context, types, def));
};

/** The origin of a name without a definition in the file, such as the one of an `export … from`. */
export const originAt = (context: Rule.RuleContext, types: Types, node: Ancestor) =>
  originIn(context, types, symbolAt(types, node));

/** The origin of what a member access, or a property of a pattern, reads from its holder. */
export const originOfMember = (
  context: Rule.RuleContext,
  types: Types,
  { node, holder }: { node: Ancestor; holder: Ancestor },
): Origin => {
  const ancestors = context.sourceCode.getAncestors(node);
  const chain =
    node.type === 'Property' ? boundTo(context, [...ancestors, node]) : chainOf(context, node);
  const origin = originIn(context, types, chain && valueOf(context, types, chain));
  const name = keyOf(context, node);
  const property = name === undefined ? undefined : types.typeOf(holder).getProperty(name);
  return { ...origin, place: origin.place ?? placeIn(property) };
};

/** Whether a name without a definition in the file stands for a type alone, as a global interface. */
export const isTypeAt = (types: Types, node: Ancestor) => {
  const symbol = symbolAt(types, node);
  // The compiler also makes a type of a name that nothing declares.
  if (symbol?.declarations === undefined) return false;
  return (symbol.flags & ts.SymbolFlags.Type) !== 0 && (symbol.flags & ts.SymbolFlags.Value) === 0;
};

/** The helper a call runs, past an import, a namespace and an `import()`. */
export const calledHelper = (context: Rule.RuleContext, types: Types, callee: Ancestor) =>
  helperIn(context, types, valueOf(context, types, chainOf(context, callee)));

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
  return TRY_NAMES.find(name => module && memberAt(types, module, [name]) === value);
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
  return TRY_NAMES.filter(name => memberAt(types, module, [name]) !== undefined);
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
  // `export default $try`. In `export default utils.$try` the compiler skips the link of `utils`.
  if (ts.isExportAssignment(node)) return ts.isIdentifier(node.expression);
  if (MODULE_LINKS.has(node.kind) === false) return false;
  const source = ts.findAncestor(node, isImportOrExport)?.moduleSpecifier;
  return source === undefined || hasExportEquals(checker.getSymbolAtLocation(source)) === false;
};

const isImportOrExport = (node: ts.Node): node is ts.ImportDeclaration | ts.ExportDeclaration =>
  ts.isImportDeclaration(node) || ts.isExportDeclaration(node);

/** The compiler follows `export = utils` on the way to a member and names no link for it. */
const hasExportEquals = (module: ts.Symbol | undefined) =>
  module?.exports?.has(ts.InternalSymbolName.ExportEquals) === true;

/** Reads the symbols of modules, not their types: a type also follows a cast and an annotation. */
const memberAt = (types: Types, value: ts.Symbol | undefined, keys: Chain['keys']) =>
  keys.reduce((module: ts.Symbol | undefined, key) => {
    if (module === undefined || key === undefined) return undefined;
    // A namespace, as in `declare namespace tools`, is no module, and its members are no exports.
    const isModule = module.declarations?.some(node => ts.isSourceFile(node)) === true;
    if (isModule === false || hasExportEquals(module)) return undefined;
    return behindLinks(types, types.checker.tryGetMemberInModuleExports(key, module));
  }, value);

const valueOf = (
  context: Rule.RuleContext,
  types: Types,
  { root, keys }: Chain,
): ts.Symbol | undefined => {
  const path = pathOf(root);
  if (path !== undefined) return memberAt(types, loadedBy(types, path), keys);
  const def = root.type === 'Identifier' ? variableOf(context, root)?.defs[0] : undefined;
  return def && memberAt(types, takenBy(context, types, def), keys);
};

/** The path of an awaited `import()`. Without `await` the value is a promise and no module. */
const pathOf = (node: Ancestor) =>
  node.type === 'AwaitExpression' && node.argument.type === 'ImportExpression'
    ? node.argument.source
    : undefined;

/** What a definition takes from a module, by an import or an `import()`. */
const takenBy = (context: Rule.RuleContext, types: Types, def: Scope.Definition) => {
  if (def.type === 'ImportBinding') return symbolAt(types, def.name);
  const chain = importOf(context, def);
  return chain && valueOf(context, types, chain);
};

/** The module of an `import()`, which the compiler finds for a path that stands in the call. */
const loadedBy = ({ checker, nodeOf }: Types, source: Ancestor) => {
  const path = nodeOf(source);
  return ts.isStringLiteralLike(path) ? checker.getSymbolAtLocation(path) : undefined;
};

/** The `import()` behind a variable, and the keys that lead from it to the name. */
const importOf = (context: Rule.RuleContext, def: Scope.Definition) => {
  if (def.type !== 'Variable') return undefined;
  const chain = boundTo(context, context.sourceCode.getAncestors(def.name));
  // A list, a rest element and an unknown key make a value of their own.
  if (chain === undefined || chain.keys.includes(undefined)) return undefined;
  return pathOf(chain.root) === undefined ? undefined : chain;
};

/** What a declaration gives to the innermost of these nodes, a declarator and the parts of its pattern. */
const boundTo = (context: Rule.RuleContext, nodes: Ancestor[]): Chain | undefined => {
  const declarator = nodes.findLast(({ type }) => type === 'VariableDeclarator');
  if (declarator?.type !== 'VariableDeclarator' || declarator.init == null) return undefined;
  const { root, keys } = chainOf(context, declarator.init);
  // A default, as in `{ $try = fallback }`, has no key of its own.
  const steps = nodes
    .slice(nodes.indexOf(declarator) + 1)
    .filter(({ type }) => type !== 'ObjectPattern' && type !== 'AssignmentPattern');
  return { root, keys: [...keys, ...steps.map(step => keyOf(context, step))] };
};

/** What an expression starts from, and the keys it reads from there. */
const chainOf = (context: Rule.RuleContext, node: Ancestor): Chain => {
  if (node.type !== 'MemberExpression') return { root: node, keys: [] };
  const { root, keys } = chainOf(context, node.object);
  return { root, keys: [...keys, keyOf(context, node)] };
};

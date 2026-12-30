import type { Rule, Scope } from './eslint.ts';
import {
  EXPORT_KEY,
  MODULE_LINKS,
  PATTERN_PARTS,
  TRY_NAMES,
  TYPED_FILE,
  UTILS_MODULE,
} from './limits.ts';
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

/** The origin of what an import, or the pattern of an awaited `import()`, names. */
export const originOf = (
  context: Rule.RuleContext,
  types: Types,
  def: Scope.Definition,
): Origin => {
  const isInPattern = def.type === 'Variable' && def.node.id !== def.name;
  const isLoaded = isInPattern && importOf(context, types, def) !== undefined;
  // A declaration in a `declare module` merges with the one of the package, so no symbol is asked.
  if (def.type !== 'ImportBinding' && isLoaded === false)
    return { place: placeOf(types.nodeOf(def.name)) };
  return originIn(context, types, takenBy(context, types, def));
};

/** The origin of a name without a definition in the file, such as the one of an `export … from`. */
export const originAt = (context: Rule.RuleContext, types: Types, node: Ancestor) =>
  originIn(context, types, symbolAt(types, node));

/** The origin of what a member access, or a property of a pattern, reads from a module. */
export const originOfMember = (context: Rule.RuleContext, types: Types, node: Ancestor): Origin => {
  const ancestors = context.sourceCode.getAncestors(node);
  const chain =
    node.type === 'Property'
      ? boundTo(context, types, [...ancestors, node])
      : chainOf(context, types, node);
  if (chain === undefined) return { place: placeOf(types.nodeOf(node)) };
  const origin = originIn(context, types, valueOf(context, types, chain));
  return { ...origin, place: origin.place ?? endOf(context, types, chain) };
};

/** The last place the way to a member reaches: what a key leads to, or what the chain starts from. */
const endOf = (context: Rule.RuleContext, types: Types, { root, keys }: Chain): string => {
  const place = placeIn(valueOf(context, types, { root, keys }));
  if (place !== undefined) return place;
  if (keys.length > 0) return endOf(context, types, { root, keys: keys.slice(0, -1) });
  const def = root.type === 'Identifier' ? variableOf(context, root)?.defs[0] : undefined;
  return placeOf(types.nodeOf(def?.name ?? root));
};

/** Whether a name without a definition in the file stands for a type alone, as a global interface. */
export const isTypeAt = (types: Types, node: Ancestor) => {
  const symbol = symbolAt(types, node);
  if (symbol === undefined) return false;
  return (symbol.flags & ts.SymbolFlags.Type) !== 0 && (symbol.flags & ts.SymbolFlags.Value) === 0;
};

/** The helper a call runs, past an import, a namespace and an `import()`. */
export const calledHelper = (context: Rule.RuleContext, types: Types, callee: Ancestor) =>
  helperIn(context, types, valueOf(context, types, chainOf(context, types, callee)));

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
const memberAt = (types: Types, value: ts.Symbol | undefined, keys: Chain['keys']) =>
  keys.reduce((module: ts.Symbol | undefined, key) => {
    if (module === undefined || key === undefined) return undefined;
    // A namespace, as in `declare namespace tools`, is no module, and its members are no exports.
    const isModule = module.declarations?.some(node => ts.isSourceFile(node)) === true;
    if (isModule === false || hasOnlyExports(module) === false) return undefined;
    return behindLinks(types, types.checker.tryGetMemberInModuleExports(key, module));
  }, value);

const valueOf = (
  context: Rule.RuleContext,
  types: Types,
  { root, keys }: Chain,
): ts.Symbol | undefined => {
  const path = pathOf(root);
  // The compiler finds the module of a path that stands in the call.
  if (path !== undefined)
    return memberAt(types, types.checker.getSymbolAtLocation(types.nodeOf(path)), keys);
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
  const chain = importOf(context, types, def);
  return chain && valueOf(context, types, chain);
};

/** The `import()` behind a variable, and the keys that lead from it to the name. */
const importOf = (context: Rule.RuleContext, types: Types, def: Scope.Definition) => {
  if (def.type !== 'Variable') return undefined;
  const chain = boundTo(context, types, context.sourceCode.getAncestors(def.name));
  return chain && pathOf(chain.root) !== undefined ? chain : undefined;
};

/** The one place that says what a pattern takes, for a name and a key alike: `nodes` lead to either. */
const boundTo = (context: Rule.RuleContext, types: Types, nodes: Ancestor[]): Chain | undefined => {
  const index = nodes.findLastIndex(({ type }) => type === 'VariableDeclarator');
  const [holder, declaration, declarator] = nodes.slice(Math.max(index - 2, 0), index + 1);
  if (declarator?.type !== 'VariableDeclarator' || declarator.init == null) return undefined;
  if (declaration?.type !== 'VariableDeclaration' || declaration.kind !== 'const') return undefined;
  const steps = nodes.slice(index + 1);
  if (holder?.type === 'ForStatement' || steps.every(isPatternStep) === false) return undefined;
  const { root, keys } = chainOf(context, types, declarator.init);
  const properties = steps.filter(({ type }) => type === 'Property');
  return { root, keys: [...keys, ...properties.map(step => keyIn(context, types, step))] };
};

const isPatternStep = (node: Ancestor) =>
  node.type === 'ObjectPattern' || (node.type === 'Property' && PATTERN_PARTS.has(node.value.type));

/** What an expression starts from, and the keys it reads from there. */
const chainOf = (context: Rule.RuleContext, types: Types, node: Ancestor): Chain => {
  if (node.type !== 'MemberExpression') return { root: node, keys: [] };
  const { root, keys } = chainOf(context, types, node.object);
  return { root, keys: [...keys, keyIn(context, types, node)] };
};

/** The key of a member access or a property, where the compiler knows a computed one to be one text. */
const keyIn = (context: Rule.RuleContext, types: Types, node: Ancestor) => {
  if (node.type !== 'Property' && node.type !== 'MemberExpression') return undefined;
  if (node.computed === false) return keyOf(context, node);
  const [text, ...others] = textsOf(types, node.type === 'Property' ? node.key : node.property);
  return others.length === 0 ? text : undefined;
};

/** The texts a key can be by its type, with `undefined` for a part of the type that names none. */
export const textsOf = (types: Types, key: Ancestor) => {
  const type = types.typeOf(key);
  const parts = type.isUnion() ? type.types : [type];
  return parts.map(part => (part.isStringLiteral() ? part.value : undefined));
};

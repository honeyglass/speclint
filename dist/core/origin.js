import { EXPORT_KEY, MODULE_LINKS, TRY_NAMES, TYPED_FILE, UTILS_MODULE } from "./limits.js";
import { keyOf, variableOf } from "./resolver.js";
import { ts } from "./typescript.js";
/** The origin of what an import, or the pattern of an awaited `import()`, names. */
export const originOf = (context, types, def) => {
    const isInPattern = def.type === 'Variable' && def.node.id !== def.name;
    const isLoaded = isInPattern && importOf(context, def) !== undefined;
    // A declaration in a `declare module` merges with the one of the package, so no symbol is asked.
    if (def.type !== 'ImportBinding' && isLoaded === false)
        return { place: placeOf(types.nodeOf(def.name)) };
    return originIn(context, types, takenBy(context, types, def));
};
/** The origin of a name without a definition in the file, such as the one of an `export … from`. */
export const originAt = (context, types, node) => originIn(context, types, symbolAt(types, node));
/** The origin of what a member access, or a property of a pattern, reads from a module. */
export const originOfMember = (context, types, node) => {
    const ancestors = context.sourceCode.getAncestors(node);
    const chain = node.type === 'Property' ? boundTo(context, [...ancestors, node]) : chainOf(context, node);
    if (chain === undefined)
        return { place: placeOf(types.nodeOf(node)) };
    const origin = originIn(context, types, valueOf(context, types, chain));
    return { ...origin, place: origin.place ?? endOf(context, types, chain) };
};
/** The last place the way to a member reaches: what a key leads to, or what the chain starts from. */
const endOf = (context, types, { root, keys }) => {
    const place = placeIn(valueOf(context, types, { root, keys }));
    if (place !== undefined)
        return place;
    if (keys.length > 0)
        return endOf(context, types, { root, keys: keys.slice(0, -1) });
    const def = root.type === 'Identifier' ? variableOf(context, root)?.defs[0] : undefined;
    return placeOf(types.nodeOf(def?.name ?? root));
};
/** Whether a name without a definition in the file stands for a type alone, as a global interface. */
export const isTypeAt = (types, node) => {
    const symbol = symbolAt(types, node);
    // The compiler also makes a type of a name that nothing declares.
    if (symbol?.declarations === undefined)
        return false;
    return (symbol.flags & ts.SymbolFlags.Type) !== 0 && (symbol.flags & ts.SymbolFlags.Value) === 0;
};
/** The helper a call runs, past an import, a namespace and an `import()`. */
export const calledHelper = (context, types, callee) => helperIn(context, types, valueOf(context, types, chainOf(context, callee)));
const originIn = (context, types, value) => {
    const helper = helperIn(context, types, value);
    if (helper !== undefined)
        return { helper };
    return { place: placeIn(value), importable: importableIn(context, types) };
};
/** The one question: is this value an export of the file UTILS_MODULE leads to from here? */
const helperIn = (context, types, value) => {
    if (value === undefined)
        return undefined;
    const path = packageFile(context, types);
    const module = path === undefined ? undefined : moduleAt(types, path);
    return TRY_NAMES.find(name => module && memberAt(types, module, [name]) === value);
};
const placeIn = (value) => {
    const [declaration] = value?.declarations ?? [];
    return declaration && placeOf(declaration);
};
/** `paths`, `baseUrl` and a `declare module` stand before the package, so none of it is reached. */
const importableIn = (context, types) => {
    const path = packageFile(context, types);
    const isDeclared = types.checker
        .getAmbientModules()
        .some(({ name }) => name === `"${UTILS_MODULE}"`);
    if (path === undefined || isDeclared)
        return [];
    const options = types.program.getCompilerOptions();
    const { resolvedModule } = ts.resolveModuleName(UTILS_MODULE, context.filename, options, ts.sys);
    if (resolvedModule?.resolvedFileName !== path)
        return [];
    // The program lacks a file that nothing imports. One without types it lacks after an import too.
    if (types.program.getSourceFile(path) === undefined)
        return TYPED_FILE.test(path) ? TRY_NAMES : [];
    const module = moduleAt(types, path);
    return TRY_NAMES.filter(name => memberAt(types, module, [name]) !== undefined);
};
const placeOf = (node) => {
    const file = node.getSourceFile();
    const { line } = file.getLineAndCharacterOfPosition(node.getStart());
    return `${file.fileName}:${line + 1}`;
};
const cachesByProgram = new WeakMap();
/**
 * The file of the installed or linked package that UTILS_MODULE leads to from the linted file.
 * `paths` and `baseUrl` could give the name to any file, and a `package.json` to its own folder,
 * which is no external library to the compiler.
 */
const packageFile = ({ filename }, { program }) => {
    const options = { ...program.getCompilerOptions(), paths: undefined, baseUrl: undefined };
    const cache = cachesByProgram.get(program) ??
        ts.createModuleResolutionCache(program.getCurrentDirectory(), path => path, options);
    cachesByProgram.set(program, cache);
    const { resolvedModule } = ts.resolveModuleName(UTILS_MODULE, filename, options, ts.sys, cache);
    return resolvedModule?.isExternalLibraryImport === true
        ? resolvedModule.resolvedFileName
        : undefined;
};
const moduleAt = ({ program, checker }, path) => {
    const file = program.getSourceFile(path);
    return file && checker.getSymbolAtLocation(file);
};
const symbolAt = (types, node) => behindLinks(types, types.checker.getSymbolAtLocation(types.nodeOf(node)));
/** The symbol behind each link that proves an origin. Any other link is the end of the way. */
const behindLinks = ({ checker }, symbol) => {
    const visited = new Set();
    let value = symbol;
    while (visited.has(value) === false) {
        visited.add(value);
        if (value && isLinked(checker, value))
            value = checker.getImmediateAliasedSymbol(value);
    }
    return value;
};
/** `undefined` and `globalThis` have no declaration, so they are no link either. */
const isLinked = (checker, { declarations = [] }) => declarations.length > 0 && declarations.every(node => isLink(checker, node));
const isLink = (checker, node) => {
    if (MODULE_LINKS.has(node.kind) === false)
        return false;
    const source = ts.findAncestor(node, isImportOrExport)?.moduleSpecifier;
    return source === undefined || hasOnlyExports(checker.getSymbolAtLocation(source));
};
const isImportOrExport = (node) => ts.isImportDeclaration(node) || ts.isExportDeclaration(node);
/**
 * Whether a module holds nothing but exports with a name and `export *`. The compiler keeps
 * `export = utils` in the same table, follows it to a member and names no link for it.
 */
const hasOnlyExports = (module) => [...(module?.exports?.keys() ?? [])].every(key => key === ts.InternalSymbolName.ExportStar || EXPORT_KEY.test(String(key)));
/** Reads the symbols of modules, not their types: a type also follows a cast and an annotation. */
const memberAt = (types, value, keys) => keys.reduce((module, key) => {
    if (module === undefined || key === undefined)
        return undefined;
    // A namespace, as in `declare namespace tools`, is no module, and its members are no exports.
    const isModule = module.declarations?.some(node => ts.isSourceFile(node)) === true;
    if (isModule === false || hasOnlyExports(module) === false)
        return undefined;
    return behindLinks(types, types.checker.tryGetMemberInModuleExports(key, module));
}, value);
const valueOf = (context, types, { root, keys }) => {
    const path = pathOf(root);
    // The compiler finds the module of a path that stands in the call.
    if (path !== undefined)
        return memberAt(types, types.checker.getSymbolAtLocation(types.nodeOf(path)), keys);
    const def = root.type === 'Identifier' ? variableOf(context, root)?.defs[0] : undefined;
    return def && memberAt(types, takenBy(context, types, def), keys);
};
/** The path of an awaited `import()`. Without `await` the value is a promise and no module. */
const pathOf = (node) => node.type === 'AwaitExpression' && node.argument.type === 'ImportExpression'
    ? node.argument.source
    : undefined;
/** What a definition takes from a module, by an import or an `import()`. */
const takenBy = (context, types, def) => {
    if (def.type === 'ImportBinding')
        return symbolAt(types, def.name);
    const chain = importOf(context, def);
    return chain && valueOf(context, types, chain);
};
/** The `import()` behind a `const`, and the keys that lead from it to the name. */
const importOf = (context, def) => {
    if (def.type !== 'Variable' || def.parent.kind !== 'const')
        return undefined;
    const ancestors = context.sourceCode.getAncestors(def.name);
    if (ancestors[ancestors.indexOf(def.parent) - 1]?.type === 'ForStatement')
        return undefined;
    const chain = boundTo(context, ancestors);
    return chain && pathOf(chain.root) !== undefined ? chain : undefined;
};
/** What a declaration gives to the innermost of these nodes, a declarator and the parts of its pattern. */
const boundTo = (context, nodes) => {
    const declarator = nodes.findLast(({ type }) => type === 'VariableDeclarator');
    if (declarator?.type !== 'VariableDeclarator' || declarator.init == null)
        return undefined;
    const { root, keys } = chainOf(context, declarator.init);
    // A default, as in `{ $try = fallback }`, has no key of its own.
    const steps = nodes
        .slice(nodes.indexOf(declarator) + 1)
        .filter(({ type }) => type !== 'ObjectPattern' && type !== 'AssignmentPattern');
    return { root, keys: [...keys, ...steps.map(step => keyOf(context, step))] };
};
/** What an expression starts from, and the keys it reads from there. */
const chainOf = (context, node) => {
    if (node.type !== 'MemberExpression')
        return { root: node, keys: [] };
    const { root, keys } = chainOf(context, node.object);
    return { root, keys: [...keys, keyOf(context, node)] };
};

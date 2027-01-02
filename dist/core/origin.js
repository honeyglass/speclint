import { EXPORT_KEY, IMPORT_STATEMENT, MODULE_LINKS, STATEMENT_HOLDERS, TRY_NAMES, TYPED_FILE, UTILS_MODULE, UTILS_PACKAGE, } from "./limits.js";
import { variableOf } from "./resolver.js";
import { ts } from "./typescript.js";
/**
 * The origin of a name the file declares. Two declarations prove one: `import { $try } from '…'` and
 * `const { $try } = await import('…')`. Inside the package the declaration of the helper is a third.
 */
export const originOf = (context, types, def) => {
    const isProof = isNamedImport(context, def) || pathOf(context, def) !== undefined;
    if (isProof)
        return originIn(context, types, takenBy(context, types, def));
    return {
        helper: declaredHelper(context, types, def),
        place: placeOf(types.nodeOf(def.name)),
    };
};
/** The origin of a name in an `export … from`. One form proves it: `export { $try } from '…'`. */
export const originOfExport = (context, types, { local, exported }) => {
    if (isOneName(context, local, exported) === false)
        return { place: placeOf(types.nodeOf(exported)) };
    return originIn(context, types, symbolAt(types, exported));
};
const isNamedImport = (context, { type, node }) => type === 'ImportBinding' &&
    node.type === 'ImportSpecifier' &&
    isOneName(context, node.imported, node.local);
/** Whether a specifier writes one identifier: `$try`, and neither `$try as $try` nor `'$try'`. */
const isOneName = ({ sourceCode }, name, other) => name.type === 'Identifier' && sourceCode.getRange(name)[0] === sourceCode.getRange(other)[0];
/** Whether a name without a definition in the file stands for a type alone, as a global interface. */
export const isTypeAt = (types, node) => {
    const symbol = symbolAt(types, node);
    if (symbol === undefined)
        return false;
    return (symbol.flags & ts.SymbolFlags.Type) !== 0 && (symbol.flags & ts.SymbolFlags.Value) === 0;
};
/**
 * The helper a call runs by a name that an import or `const { $try } = await import('…')` declares. A
 * renamed import counts too, unlike in `originOf`: the helper runs under any name. Inside the package
 * no call counts, since its tests read the error of each call.
 */
export const calledHelper = (context, types, callee) => {
    const def = callee.type === 'Identifier' ? variableOf(context, callee)?.defs[0] : undefined;
    const helper = def && helperIn(context, types, takenBy(context, types, def));
    // Asked last: inside the package `packageFile` reads each `package.json`, for every call of a file.
    return helper !== undefined && packageFile(context, types)?.isOwn === false ? helper : undefined;
};
/** The helper that a `function` or a `const` of the linted file declares for the package itself. */
const declaredHelper = (context, types, def) => {
    if (packageFile(context, types)?.isOwn !== true)
        return undefined;
    if (def.type === 'Variable' && def.parent.kind !== 'const')
        return undefined;
    const name = types.nodeOf(def.name);
    const file = name.getSourceFile();
    const symbol = types.checker.getSymbolAtLocation(name);
    // A declaration in a `declare module` merges with the one of the package, so each one counts.
    const isDeclaredHere = symbol?.declarations?.every(node => (ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node)) && fileOf(node) === file);
    return isDeclaredHere === true ? helperIn(context, types, symbol) : undefined;
};
/** The file that holds a declaration at its top level. A `declare module` is no such file. */
const fileOf = (declaration) => {
    const holder = ts.findAncestor(declaration, ts.isStatement)?.parent;
    return holder && ts.isSourceFile(holder) ? holder : undefined;
};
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
    const file = packageFile(context, types);
    if (file === undefined)
        return undefined;
    const module = moduleAt(types, file.path);
    return TRY_NAMES.find(name => {
        const way = wayOfExport(types, module, name);
        return way.at(-1) === value && (file.isOwn === false || isInFiles(way));
    });
};
/**
 * Whether no step of a way to a value comes from a `declare module` alone. A type of the package can
 * have the name of the value, so for the value itself only the declaration of the value counts.
 */
const isInFiles = (way) => {
    const declaration = way.at(-1)?.valueDeclaration;
    return declaration !== undefined && fileOf(declaration) !== undefined && way.every(isInFile);
};
const isInFile = (symbol) => symbol?.declarations?.some(node => fileOf(node) !== undefined) === true;
const placeIn = (value) => {
    const [declaration] = value?.declarations ?? [];
    return declaration && placeOf(declaration);
};
/** `paths`, `baseUrl` and a `declare module` stand before the package, so none of it is reached. */
const importableIn = (context, types) => {
    const path = packageFile(context, types)?.path;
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
    return TRY_NAMES.filter(name => exportOf(types, module, name) !== undefined);
};
const placeOf = (node) => {
    const file = node.getSourceFile();
    const { line } = file.getLineAndCharacterOfPosition(node.getStart());
    return `${file.fileName}:${line + 1}`;
};
const cachesByProgram = new WeakMap();
/**
 * The file of the package that UTILS_MODULE leads to from the linted file. `paths` and `baseUrl` could
 * give the name to any file. A `package.json` can give it to its own folder, which is no external
 * library to the compiler: that file counts only inside the package itself, and is `isOwn` there.
 */
const packageFile = ({ filename }, { program }) => {
    const options = { ...program.getCompilerOptions(), paths: undefined, baseUrl: undefined };
    const cache = cachesByProgram.get(program) ??
        ts.createModuleResolutionCache(program.getCurrentDirectory(), path => path, options);
    cachesByProgram.set(program, cache);
    const { resolvedModule } = ts.resolveModuleName(UTILS_MODULE, filename, options, ts.sys, cache);
    if (resolvedModule === undefined)
        return undefined;
    const isOwn = resolvedModule.isExternalLibraryImport !== true;
    if (isOwn && isInUtils(filename) === false)
        return undefined;
    return { path: resolvedModule.resolvedFileName, isOwn };
};
/**
 * Whether each `package.json` from the folder of a file up to the root has the name UTILS_PACKAGE, and
 * one is there. The nearest alone is not enough: any repository can hold a folder that has one.
 */
const isInUtils = (filename) => {
    const names = new Set();
    const addName = (path) => {
        if (ts.sys.fileExists(path))
            names.add(nameIn(path));
        // The compiler asks in the next folder up as long as no file is found.
        return false;
    };
    ts.findConfigFile(filename, addName, 'package.json');
    return names.size === 1 && names.has(UTILS_PACKAGE);
};
/** The `name` of a `package.json`, or nothing when it has none or is no JSON. */
const nameIn = (path) => {
    const read = ts.readConfigFile(path, file => ts.sys.readFile(file));
    const manifest = read.error === undefined ? read.config : undefined;
    const isObject = typeof manifest === 'object' && manifest !== null;
    return isObject && 'name' in manifest ? manifest.name : undefined;
};
const moduleAt = ({ program, checker }, path) => {
    const file = program.getSourceFile(path);
    return file && checker.getSymbolAtLocation(file);
};
const symbolAt = (types, node) => behindLinks(types, types.checker.getSymbolAtLocation(types.nodeOf(node)));
const behindLinks = (types, symbol) => wayOf(types, symbol).at(-1);
/** A symbol, each link that proves its origin, and last the symbol where the way ends. */
const wayOf = ({ checker }, symbol) => {
    const visited = new Set();
    let value = symbol;
    while (visited.has(value) === false) {
        visited.add(value);
        if (value && isLinked(checker, value))
            value = checker.getImmediateAliasedSymbol(value);
    }
    return [...visited, value];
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
const exportOf = (types, module, name) => wayOfExport(types, module, name).at(-1);
/** Reads the symbols of modules, not their types: a type also follows a cast and an annotation. */
const wayOfExport = (types, module, name) => {
    const isFile = module?.declarations?.some(node => ts.isSourceFile(node)) === true;
    if (isFile === false || hasOnlyExports(module) === false)
        return [];
    return wayOf(types, types.checker.tryGetMemberInModuleExports(name, module));
};
/** What a declaration takes from a module, by an import or an awaited `import()`. */
const takenBy = (context, types, def) => {
    if (def.type === 'ImportBinding')
        return symbolAt(types, def.name);
    const path = pathOf(context, def);
    const module = path && types.checker.getSymbolAtLocation(types.nodeOf(path));
    return exportOf(types, module, def.name.name);
};
/**
 * The path in `const { $try } = await import('…')`. The one form of an `import()` that proves an
 * origin is a statement of its own: the name itself in a pattern of one level, and IMPORT_STATEMENT.
 */
const pathOf = ({ sourceCode }, { name }) => {
    const nodes = sourceCode.getAncestors(name).slice(-5);
    const [holder, declaration, declarator, pattern, property] = nodes;
    if (STATEMENT_HOLDERS.has(holder?.type ?? '') === false)
        return undefined;
    if (declaration === undefined || pattern?.type !== 'ObjectPattern')
        return undefined;
    if (property?.type !== 'Property' || property.shorthand === false)
        return undefined;
    const names = new Set(pattern.properties.flatMap(node => sourceCode.getTokens(node)));
    const around = sourceCode.getTokens(declaration).filter(token => names.has(token) === false);
    if (IMPORT_STATEMENT.test(around.map(({ value }) => value).join(' ')) === false)
        return undefined;
    const init = declarator?.type === 'VariableDeclarator' ? declarator.init : undefined;
    const load = init?.type === 'AwaitExpression' ? init.argument : undefined;
    return load?.type === 'ImportExpression' ? load.source : undefined;
};

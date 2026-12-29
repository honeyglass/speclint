import { parsed } from "./parsed.js";
/**
 * The code with every name it declares renamed, but those of `keep`. A name another file reads
 * keeps its spelling there, and so does the key of a shorthand property, so the renamed code
 * means what the original means.
 */
export const renamed = (code, keep) => {
    const source = parsed(code);
    return [...identifierEdits(source, keep), ...exportEdits(source, keep)]
        .sort((a, b) => b.start - a.start)
        .reduce((text, edit) => `${text.slice(0, edit.start)}${edit.text}${text.slice(edit.end)}`, source.text);
};
const identifierEdits = (source, keep) => {
    const edits = new Map();
    for (const variable of source.scopeManager.scopes.flatMap(scope => scope.variables)) {
        if (variable.defs.length === 0 || keep.includes(variable.name))
            continue;
        if (isMember(source, variable))
            continue;
        const identifiers = [
            ...variable.identifiers,
            ...variable.references.map(reference => reference.identifier),
        ];
        for (const identifier of identifiers) {
            if (identifier.type !== 'Identifier')
                continue;
            const [start] = source.getRange(identifier); // the range holds a type annotation too
            const text = renamingOf(source, identifier, renamedNameOf(variable.name));
            edits.set(start, { start, end: start + identifier.name.length, text });
        }
    }
    return edits.values();
};
const renamedNameOf = (name) => `${name}Renamed`;
// Code also reads these through what holds them, as in `Kind.Open`, `Files.open` and `this.path`,
// which names no variable. `this` as a parameter only types the `this` of the function.
const isMember = (source, { name, scope, defs, identifiers }) => {
    // ESLint's types know nothing of TypeScript's own nodes and definitions.
    const holder = scope.block.type;
    const kinds = defs.map(def => def.type);
    if (name === 'this' || holder === 'TSModuleDeclaration')
        return true;
    if (kinds.includes('TSEnumMemberName'))
        return true;
    return identifiers.some(identifier => isParameterProperty(source, identifier));
};
// In `constructor(private path = '')` the default stands between the name and its property.
const isParameterProperty = (source, identifier) => {
    const holders = source.getAncestors(identifier).map(ancestor => ancestor.type);
    const [outer, parent] = holders.slice(-2);
    const property = parent === 'AssignmentPattern' ? outer : parent;
    return property === 'TSParameterProperty';
};
const renamingOf = (source, identifier, name) => {
    const [outer, parent] = source.getAncestors(identifier).slice(-2);
    // In `{ kind = fallback }` the default stands between the name and its property.
    const hasDefault = parent?.type === 'AssignmentPattern' && parent.left === identifier;
    const property = hasDefault ? outer : parent;
    if (property?.type === 'Property' && property.shorthand)
        return `${identifier.name}: ${name}`;
    if (parent?.type === 'ImportSpecifier' && isBare(source, parent.imported, parent.local))
        return `${identifier.name} as ${name}`;
    if (parent?.type === 'ExportSpecifier' && isBare(source, parent.exported, parent.local))
        return `${name} as ${identifier.name}`;
    return name;
};
// A specifier without `as` holds one name for both sides.
const isBare = (source, outside, local) => {
    const [start] = source.getRange(outside);
    const [localStart] = source.getRange(local);
    return start === localStart;
};
// `export const open` cannot export `openRenamed` as `open`, so the export moves to a list.
const exportEdits = (source, keep) => {
    const cuts = [];
    const specifiers = new Set();
    for (const node of source.ast.body) {
        const declaration = node.type === 'ExportNamedDeclaration' ? node.declaration : undefined;
        if (declaration === null || declaration === undefined)
            continue;
        const names = source
            .getDeclaredVariables(declaration)
            .filter(variable => variable.scope.type === 'module')
            .map(variable => variable.name);
        if (names.every(name => keep.includes(name)))
            continue;
        const [start] = source.getRange(node);
        const [end] = source.getRange(declaration);
        cuts.push({ start, end, text: '' });
        for (const name of names)
            specifiers.add(keep.includes(name) ? name : `${renamedNameOf(name)} as ${name}`);
    }
    if (specifiers.size === 0)
        return cuts;
    const end = source.text.length;
    return [...cuts, { start: end, end, text: `\nexport { ${[...specifiers].join(', ')} };` }];
};

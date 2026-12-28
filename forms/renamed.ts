import type { Ancestor, Scope } from '#core';
import type { SourceCode } from './eslint.ts';
import { parsed } from './parsed.ts';

type Edit = { start: number; end: number; text: string };

/**
 * The code with every name it declares renamed, but those of `keep`. A name another file reads
 * keeps its spelling there, and so does the key of a shorthand property, so the renamed code
 * means what the original means.
 */
export const renamed = (code: string, keep: string[]) => {
  const source = parsed(code);
  return [...identifierEdits(source, keep), ...exportEdits(source, keep)]
    .sort((a, b) => b.start - a.start)
    .reduce(
      (text, edit) => `${text.slice(0, edit.start)}${edit.text}${text.slice(edit.end)}`,
      source.text,
    );
};

const identifierEdits = (source: SourceCode, keep: string[]) => {
  const edits = new Map<number, Edit>();
  for (const variable of source.scopeManager.scopes.flatMap(scope => scope.variables)) {
    if (variable.defs.length === 0 || keep.includes(variable.name)) continue;
    if (isAugmenting(variable)) continue;
    const identifiers = [
      ...variable.identifiers,
      ...variable.references.map(reference => reference.identifier),
    ];
    for (const identifier of identifiers) {
      if (identifier.type !== 'Identifier') continue;
      const [start] = source.getRange(identifier); // the range holds a type annotation too
      const text = renamingOf(source, identifier, renamedNameOf(variable.name));
      edits.set(start, { start, end: start + identifier.name.length, text });
    }
  }
  return edits.values();
};

const renamedNameOf = (name: string) => `${name}Renamed`;

// `declare module '…'` and `declare global` name a declaration that stands elsewhere.
const isAugmenting = ({ scope: { block } }: Scope.Variable) => {
  const type: string = block.type;
  const kind: unknown = 'kind' in block ? block.kind : undefined;
  return type === 'TSModuleDeclaration' && (kind === 'module' || kind === 'global');
};

const renamingOf = (source: SourceCode, identifier: Ancestor & { name: string }, name: string) => {
  const [outer, parent] = source.getAncestors(identifier).slice(-2);
  // In `{ kind = fallback }` the default stands between the name and its property.
  const hasDefault = parent?.type === 'AssignmentPattern' && parent.left === identifier;
  const property = hasDefault ? outer : parent;
  if (property?.type === 'Property' && property.shorthand) return `${identifier.name}: ${name}`;
  const isBare = source.getText(parent) === identifier.name;
  if (parent?.type === 'ImportSpecifier' && isBare) return `${identifier.name} as ${name}`;
  if (parent?.type === 'ExportSpecifier' && isBare) return `${name} as ${identifier.name}`;
  return name;
};

// `export const open` cannot export `openRenamed` as `open`, so the export moves to a list.
const exportEdits = (source: SourceCode, keep: string[]) => {
  const cuts: Edit[] = [];
  const specifiers = new Set<string>();
  for (const node of source.ast.body) {
    const declaration = node.type === 'ExportNamedDeclaration' ? node.declaration : undefined;
    if (declaration === null || declaration === undefined) continue;
    const names = source
      .getDeclaredVariables(declaration)
      .filter(variable => variable.scope.type === 'module')
      .map(variable => variable.name);
    if (names.every(name => keep.includes(name))) continue;
    const [start] = source.getRange(node);
    const [end] = source.getRange(declaration);
    cuts.push({ start, end, text: '' });
    for (const name of names)
      specifiers.add(keep.includes(name) ? name : `${renamedNameOf(name)} as ${name}`);
  }
  if (specifiers.size === 0) return cuts;
  const end = source.text.length;
  return [...cuts, { start: end, end, text: `\nexport { ${[...specifiers].join(', ')} };` }];
};

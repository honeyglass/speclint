// Usage: node single.mjs <absolute path of a .ts file>
// Compiles the file against each declaration of the rules whose final answer is "all" or
// "part", one declaration at a time, and prints per declaration the lines it refuses that
// compile without it. With a second argument `tight` it takes tight.d.ts of every rule.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const root = import.meta.dirname;
const repo = root.slice(0, root.lastIndexOf('/plannings/'));
const ts = createRequire(`${repo}/package.json`)('typescript');
const [target, which] = process.argv.slice(2);
if (target === undefined || existsSync(target) === false) {
  console.error('Usage: node single.mjs <absolute path of a .ts file> [tight]');
  process.exit(2);
}
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const rules = read(`${root}/final.json`).filter(row => ['all', 'part'].includes(row.final));
const chunks = new Map(read(`${root}/all.json`).map(row => [row.name, row.chunk]));

const options = {
  strict: true,
  noEmit: true,
  target: ts.ScriptTarget.ES2022,
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
  module: ts.ModuleKind.NodeNext,
  moduleResolution: ts.ModuleResolutionKind.NodeNext,
  typeRoots: [`${repo}/node_modules/@types`],
  types: ['node'],
};
const parsed = new Map();
const host = ts.createCompilerHost(options);
const original = host.getSourceFile.bind(host);
host.getSourceFile = (name, ...rest) => {
  if (name.endsWith('.d.ts') === false) return original(name, ...rest);
  if (parsed.has(name) === false) parsed.set(name, original(name, ...rest));
  return parsed.get(name);
};

function linesOf(files) {
  const program = ts.createProgram([`${root}/prelude.d.ts`, ...files, target], options, host);
  const source = program.getSourceFile(target);
  const lines = new Map();
  for (const diagnostic of [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)]) {
    if (diagnostic.category !== ts.DiagnosticCategory.Error) continue;
    const line = source.getLineAndCharacterOfPosition(diagnostic.start ?? 0).line + 1;
    lines.set(line, `TS${diagnostic.code}`);
  }
  return lines;
}

const text = readFileSync(target, 'utf8').split('\n');
const baseline = linesOf([]);
console.log(`without a declaration: ${baseline.size} line(s) with an error${baseline.size > 0 ? `: ${[...baseline.keys()].join(', ')}` : ''}`);
const byLine = new Map();
let refusing = 0;
for (const row of rules) {
  const declaration = `${root}/out/chunk-${chunks.get(row.name)}/${row.name}/${which === 'tight' ? 'tight.d.ts' : row.declaration}`;
  const added = [...linesOf([declaration]).keys()].filter(line => baseline.has(line) === false);
  if (added.length === 0) continue;
  refusing += 1;
  for (const line of added) byLine.set(line, [...(byLine.get(line) ?? []), row.name]);
}
for (const [line, names] of [...byLine].sort((a, b) => a[0] - b[0])) {
  console.log(`${String(line).padStart(3)}: ${text[line - 1].trim().slice(0, 110)}\n       refused by ${names.join(', ')}`);
}
console.log(`${rules.length} declarations (${which === 'tight' ? 'tight.d.ts' : 'as measured'}): ${refusing} refuse at least one line, ${byLine.size} line(s) refused`);

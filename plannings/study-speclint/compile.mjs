// Usage: node compile.mjs <absolute path>...
// Compiles the given files together with prelude.d.ts, with the options of the study
// (TypeScript 6.0.3, strict, es2022 and dom), and prints the errors. Runs in this process.
import { createRequire } from 'node:module';

const root = import.meta.dirname;
const repo = root.slice(0, root.lastIndexOf('/plannings/'));
const ts = createRequire(`${repo}/package.json`)('typescript');

const files = process.argv.slice(2);
if (files.length === 0 || files.some(file => file.startsWith(`${root}/`) === false)) {
  console.error(`Usage: node compile.mjs <absolute path under ${root}>...`);
  process.exit(2);
}
const program = ts.createProgram([`${root}/prelude.d.ts`, ...files], {
  strict: true,
  noEmit: true,
  target: ts.ScriptTarget.ES2022,
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
  module: ts.ModuleKind.NodeNext,
  moduleResolution: ts.ModuleResolutionKind.NodeNext,
  types: [],
});
let count = 0;
for (const diagnostic of ts.getPreEmitDiagnostics(program)) {
  if (diagnostic.category !== ts.DiagnosticCategory.Error) continue;
  count += 1;
  const text = ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ').slice(0, 300);
  const at = diagnostic.file && diagnostic.start !== undefined
    ? `${diagnostic.file.fileName.slice(diagnostic.file.fileName.lastIndexOf('/') + 1)}(${diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start).line + 1})`
    : '';
  console.log(`${at}: TS${diagnostic.code}: ${text}`);
}
console.log(`(${count} error${count === 1 ? '' : 's'})`);

// Usage: node together.mjs
// The interplay of the declaration files: every one was measured alone so far, a project holds
// all of them at once. For the rules whose final answer is "all" or "part" this compares, per
// statement of every probe file, what the compiler refuses with the rule's own declaration
// alone and with all declarations in one program, and sorts each difference with the real
// rules (run with type information):
//   gained, right   another rule's declaration refuses a statement that this other rule reports
//   gained, open    another rule's declaration refuses a statement its rule allows
//   lost catch      a statement the rule reports is no longer refused
//   lost refusal    an allowed statement is no longer refused
// Helper types with the same name in two script files (IsAny, Is, ...) are renamed per file
// in memory first: a generator would write them once. Writes together.json.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const root = import.meta.dirname;
const repo = root.slice(0, root.lastIndexOf('/plannings/'));
const require = createRequire(`${repo}/package.json`);
const ts = require('typescript');
const { Linter } = require('eslint');
const parser = require('typescript-eslint').parser;
const plugin = (await import(`${repo}/node_modules/eslint-plugin-unicorn/dist/index.js`)).default;
const globalNames = require('globals');

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const rules = read(`${root}/final.json`).filter(row => ['all', 'part'].includes(row.final));
const chunks = new Map(read(`${root}/all.json`).map(row => [row.name, row.chunk]));
const folderOf = name => `${root}/out/chunk-${chunks.get(name)}/${name}`;
const declarations = rules.map(row => `${folderOf(row.name)}/${row.declaration}`);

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

// Library and declaration files do not change between programs: parse each one once. A
// declaration file with a renamed helper type is served with the new names.
const renames = new Map();
const parsed = new Map();
const host = ts.createCompilerHost(options);
const original = host.getSourceFile.bind(host);
host.getSourceFile = (name, languageVersion, ...rest) => {
  if (name.endsWith('.d.ts') === false) return original(name, languageVersion, ...rest);
  if (parsed.has(name)) return parsed.get(name);
  let file = original(name, languageVersion, ...rest);
  const names = renames.get(name);
  if (names) {
    let text = readFileSync(name, 'utf8');
    for (const [from, to] of names) text = text.replace(new RegExp(`\\b${from}\\b`, 'g'), to);
    file = ts.createSourceFile(name, text, languageVersion, true);
  }
  parsed.set(name, file);
  return file;
};

const errorsIn = diagnostics => diagnostics.filter(diagnostic => diagnostic.category === ts.DiagnosticCategory.Error);
const textOf = diagnostic => ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ');
const programOf = files => ts.createProgram([`${root}/prelude.d.ts`, ...files], options, host);

// Step 1: all declarations in one program, as written. The only errors allowed are helper
// types that two files name alike; each such name gets a suffix of its own per file.
const clashes = errorsIn(ts.getPreEmitDiagnostics(programOf(declarations)));
const otherErrors = clashes.filter(diagnostic => diagnostic.code !== 2300);
console.log(`${declarations.length} declaration files in one program, as written: ${clashes.length} error(s), ${otherErrors.length} of them no name clash`);
for (const diagnostic of otherErrors.slice(0, 10)) console.log(`  TS${diagnostic.code} ${diagnostic.file?.fileName.replace(`${root}/out/`, '')}: ${textOf(diagnostic).slice(0, 140)}`);
const clashNames = new Set();
for (const diagnostic of clashes.filter(item => item.code === 2300 && item.file)) {
  const name = /'([^']+)'/.exec(textOf(diagnostic))?.[1];
  if (name === undefined) continue;
  clashNames.add(name);
  const path = diagnostic.file.fileName;
  if (renames.has(path) === false) renames.set(path, new Map());
  renames.get(path).set(name, `${name}__${declarations.indexOf(path)}`);
}
console.log(`helper types named alike: ${[...clashNames].join(', ')} (in ${renames.size} files)`);
for (const path of renames.keys()) parsed.delete(path);
const renamed = errorsIn(ts.getPreEmitDiagnostics(programOf(declarations)));
console.log(`with one name per helper type: ${renamed.length} error(s)`);
for (const diagnostic of renamed.slice(0, 10)) console.log(`  TS${diagnostic.code} ${diagnostic.file?.fileName.replace(`${root}/out/`, '')}: ${textOf(diagnostic).slice(0, 140)}`);

// The statements of a file as verify3.mjs counts them: a statement inside a function, a bare
// block or a try block counts on its own, before the statement around it.
function statementsOf(source) {
  const inner = [];
  const outer = [];
  function collect(statement, isTop) {
    if (ts.isTryStatement(statement)) {
      for (const block of [statement.tryBlock, statement.catchClause?.block, statement.finallyBlock]) {
        for (const child of block?.statements ?? []) collect(child, false);
      }
      return;
    }
    const body = ts.isFunctionDeclaration(statement) ? statement.body : ts.isBlock(statement) ? statement : undefined;
    if (body === undefined || body.statements.length === 0) {
      (isTop ? outer : inner).push(statement);
      return;
    }
    for (const child of body.statements) collect(child, false);
    if (ts.isFunctionDeclaration(statement)) outer.push(statement);
  }
  for (const statement of source.statements) collect(statement, true);
  return [...inner, ...outer].map(statement => ({
    first: source.getLineAndCharacterOfPosition(statement.getStart(source)).line + 1,
    last: source.getLineAndCharacterOfPosition(statement.getEnd()).line + 1,
    text: source.text.slice(statement.getStart(source), statement.getEnd()).replace(/\s+/g, ' ').slice(0, 130),
  }));
}
const indexOf = (statements, line) => statements.findIndex(statement => line >= statement.first && line <= statement.last);

// Per statement of the target file: the texts of the compiler's errors on it.
function refusedOf(files, target, statements) {
  const program = programOf([...files, target]);
  const source = program.getSourceFile(target);
  const found = new Map();
  for (const diagnostic of errorsIn([...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)])) {
    const line = source.getLineAndCharacterOfPosition(diagnostic.start ?? 0).line + 1;
    const index = indexOf(statements, line);
    if (index >= 0) found.set(index, `${found.get(index) ?? ''}${textOf(diagnostic)} `);
  }
  return found;
}

// Per statement: the names of the real rules that report it, all rules of this study at once.
const optionsOf = name => (existsSync(`${folderOf(name)}/options.json`) ? [read(`${folderOf(name)}/options.json`)] : []);
const ruleConfig = Object.fromEntries(rules.map(row => [`unicorn/${row.name}`, ['error', ...optionsOf(row.name)]]));
function reportedOf(target, statements) {
  const program = programOf([target]);
  const linter = new Linter({ configType: 'flat', cwd: target.slice(0, target.lastIndexOf('/')) });
  const messages = linter.verify(readFileSync(target, 'utf8'), [{
    files: ['**/*.ts'],
    languageOptions: { parser, ecmaVersion: 'latest', sourceType: 'module', globals: { ...globalNames.browser, ...globalNames.node }, parserOptions: { programs: [program] } },
    plugins: { unicorn: plugin },
    rules: ruleConfig,
  }], { filename: target });
  const found = new Map();
  for (const message of messages) {
    if (message.ruleId === null) continue;
    const index = indexOf(statements, message.line);
    if (index < 0) continue;
    if (found.has(index) === false) found.set(index, new Set());
    found.get(index).add(message.ruleId.replace('unicorn/', ''));
  }
  return found;
}

// Step 2: per rule and probe file, alone against all at once.
const differences = [];
for (const row of rules) {
  const folder = folderOf(row.name);
  for (const file of ['bad.ts', 'bad-used.ts', 'good.ts', 'good-used.ts', 'near.ts', 'near2.ts', 'own.ts']) {
    const target = `${folder}/${file}`;
    if (existsSync(target) === false) continue;
    const statements = statementsOf(ts.createSourceFile(target, readFileSync(target, 'utf8'), ts.ScriptTarget.ES2022, true));
    const alone = refusedOf([`${folder}/${row.declaration}`], target, statements);
    const all = refusedOf(declarations, target, statements);
    const changed = statements.map((_, index) => index).filter(index => alone.has(index) !== all.has(index));
    if (changed.length === 0) continue;
    const reported = reportedOf(target, statements);
    for (const index of changed) {
      const by = [...new Set([...(all.get(index) ?? '').matchAll(/unicorn\/([a-z0-9-]+)/g)].map(match => match[1]))];
      const reporters = [...(reported.get(index) ?? [])];
      const kind = all.has(index)
        ? (reporters.some(name => name !== row.name) && (by.length === 0 || by.some(name => reporters.includes(name))) ? 'gained, right' : 'gained, open')
        : (reporters.includes(row.name) ? 'lost catch' : 'lost refusal');
      differences.push({ rule: row.name, file, kind, statement: statements[index].text, by, reporters, error: (all.get(index) ?? '').slice(0, 260) });
    }
  }
}

// Step 3: for every lost catch, the one other declaration that makes it disappear.
for (const item of differences.filter(entry => entry.kind === 'lost catch')) {
  const row = rules.find(entry => entry.name === item.rule);
  const folder = folderOf(item.rule);
  const target = `${folder}/${item.file}`;
  const statements = statementsOf(ts.createSourceFile(target, readFileSync(target, 'utf8'), ts.ScriptTarget.ES2022, true));
  const index = statements.findIndex(statement => statement.text === item.statement);
  item.displacedBy = rules
    .filter(other => other.name !== item.rule)
    .filter(other => refusedOf([`${folder}/${row.declaration}`, `${folderOf(other.name)}/${other.declaration}`], target, statements).has(index) === false)
    .map(other => other.name);
}
writeFileSync(`${root}/together.json`, JSON.stringify(differences, null, 1));

const kinds = ['gained, right', 'gained, open', 'lost catch', 'lost refusal'];
console.log(`\n${rules.length} rules compared, ${differences.length} statement(s) differ: ${kinds.map(kind => `${kind} ${differences.filter(item => item.kind === kind).length}`).join(', ')}`);
for (const kind of ['gained, open', 'lost catch', 'lost refusal']) {
  console.log(`\n== ${kind}`);
  for (const item of differences.filter(entry => entry.kind === kind)) {
    console.log(`${item.rule} ${item.file}: ${item.statement}`);
    if (kind === 'gained, open') console.log(`     by ${item.by.join(', ') || '?'}; real rules reporting it: ${item.reporters.join(', ') || 'none'}\n     ${item.error}`);
    if (kind === 'lost catch') console.log(`     displaced by: ${item.displacedBy.join(', ') || 'no single declaration'}`);
  }
}
const right = differences.filter(item => item.kind === 'gained, right');
const tally = {};
for (const item of right) for (const name of (item.by.length > 0 ? item.by : item.reporters)) tally[name] = (tally[name] ?? 0) + 1;
console.log(`\n== gained, right, by the declaration that refuses: ${Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([name, count]) => `${name} ${count}`).join(', ')}`);

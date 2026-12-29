// Usage: node verify3.mjs
// The final measure for the 99 rules whose first verdict is yes, used or partial. Per rule and
// per probe file it sets three answers beside each other, counted per top-level statement:
//   - what the real ESLint rule reports, run WITH type information (a program without base.d.ts),
//   - what the compiler refuses without base.d.ts (TypeScript's own errors),
//   - what the compiler refuses with base.d.ts.
// From these: how much of what the rule reports the declaration file catches, and how much
// code the rule allows it refuses. Writes verify3.json and prints one line per rule.
// The compiler runs in this process; the library files are parsed once.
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
const knownGlobals = { ...globalNames.browser, ...globalNames.node };

const read = path => JSON.parse(readFileSync(path, 'utf8'));
// Arguments: which declaration file to measure, `base` (base.d.ts, the first draft) or `tight`
// (tight.d.ts, the narrowed one), then nothing (all rules, written to verify3.json for base
// and verify4.json for tight), a group number 1-6 or one rule name (printed only).
const [which = 'base', scope] = process.argv.slice(2);
if (['base', 'tight', 'practical'].includes(which) === false) {
  console.error('Usage: node verify3.mjs <base|tight|practical> [group number 1-6 | rule name]');
  process.exit(2);
}
// `practical` measures practical.d.ts where a rule has one, and tight.d.ts where it has none.
let declarationFile = `${which}.d.ts`;
const isGroup = /^[1-6]$/.test(scope ?? '');
const inGroup = isGroup ? new Set(read(`${root}/groups/group-${scope}.json`).map(row => row.name)) : undefined;
const rules = read(`${root}/all.json`).filter(row => ['yes', 'used', 'partial'].includes(row.verdict))
  .filter(row => scope === undefined || (isGroup ? inGroup.has(row.name) : row.name === scope));
const causes = new Map();
for (const group of [1, 2, 3, 4, 5, 6]) {
  const file = `${root}/out2/group-${group}.json`;
  if (existsSync(file)) for (const row of read(file)) causes.set(row.name, row);
}

function optionsOf(withNode) {
  return {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2022,
    lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    pretty: false,
    ...(withNode ? { typeRoots: [`${repo}/node_modules/@types`], types: ['node'] } : { types: [] }),
  };
}

// Library files do not change between programs: parse each one once.
const parsed = new Map();
function hostOf(options) {
  const host = ts.createCompilerHost(options);
  const original = host.getSourceFile.bind(host);
  host.getSourceFile = (name, ...rest) => {
    if (name.includes('/node_modules/') === false) return original(name, ...rest);
    if (parsed.has(name) === false) parsed.set(name, original(name, ...rest));
    return parsed.get(name);
  };
  return host;
}

function programOf(folder, files, withNode) {
  const options = optionsOf(withNode);
  const paths = [`${root}/prelude.d.ts`, ...files.map(file => `${folder}/${file}`)];
  return ts.createProgram(paths, options, hostOf(options));
}

// The compiler's errors: per line of the target file its text, and the count of all others.
function errorsOf(program, target) {
  const lines = new Map();
  const codes = [];
  let elsewhere = 0;
  for (const diagnostic of ts.getPreEmitDiagnostics(program)) {
    if (diagnostic.category !== ts.DiagnosticCategory.Error) continue;
    codes.push(`TS${diagnostic.code}`);
    const text = ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ');
    if (diagnostic.file?.fileName === target && diagnostic.start !== undefined) {
      const line = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start).line + 1;
      lines.set(line, `${lines.get(line) ?? ''}TS${diagnostic.code}: ${text} `);
    } else {
      elsewhere += 1;
    }
  }
  return { lines, codes, elsewhere };
}

// The top-level statements of a file, each with its line range and whether it is only setup:
// an import, an export list, a type, or a declaration with `declare`.
function statementsOf(program, path) {
  const source = program.getSourceFile(path);
  // An example inside a function, a bare block or a try block counts by its own statements,
  // not as the one statement around it. The statements inside come first in the list, so a
  // line is matched to them before it is matched to the function that holds them.
  const inner = [];
  const outer = [];
  function collect(statement, isTop) {
    const body = ts.isFunctionDeclaration(statement) ? statement.body
      : ts.isBlock(statement) ? statement
        : undefined;
    if (ts.isTryStatement(statement)) {
      for (const block of [statement.tryBlock, statement.catchClause?.block, statement.finallyBlock]) {
        for (const child of block?.statements ?? []) collect(child, false);
      }
      return;
    }
    if (body === undefined || body.statements.length === 0) {
      (isTop ? outer : inner).push(statement);
      return;
    }
    for (const child of body.statements) collect(child, false);
    if (ts.isFunctionDeclaration(statement)) outer.push(statement);
  }
  for (const statement of source.statements) collect(statement, true);
  return [...inner, ...outer].map(statement => {
    const first = source.getLineAndCharacterOfPosition(statement.getStart(source)).line + 1;
    const last = source.getLineAndCharacterOfPosition(statement.getEnd()).line + 1;
    const modifiers = ts.canHaveModifiers(statement) ? ts.getModifiers(statement) ?? [] : [];
    const isDeclared = modifiers.some(modifier => modifier.kind === ts.SyntaxKind.DeclareKeyword)
      || ts.isModuleDeclaration(statement);
    const isType = ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)
      || ts.isTypeAliasDeclaration(statement) || ts.isInterfaceDeclaration(statement)
      || ts.isImportEqualsDeclaration(statement) || ts.isEmptyStatement(statement);
    // A function or class is setup unless something is reported or refused inside it.
    const isHelper = ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement);
    return { first, last, isSetup: isDeclared || isType, isHelper, text: source.text.slice(statement.getStart(source), statement.getEnd()).replace(/\s+/g, ' ').slice(0, 150) };
  });
}

const indexOf = (statements, line) => statements.findIndex(statement => line >= statement.first && line <= statement.last);

// The lines the real rule reports, with or without a program for type information.
function lint(rule, path, text, options, program) {
  const folder = path.slice(0, path.lastIndexOf('/'));
  const linter = new Linter({ configType: 'flat', cwd: folder });
  const config = [{
    files: ['**/*.ts'],
    // The names a browser and Node.js provide, such as atob: a rule reports them only when the
    // linter knows them as globals.
    languageOptions: { parser, ecmaVersion: 'latest', sourceType: 'module', globals: knownGlobals, parserOptions: program ? { programs: [program] } : {} },
    plugins: { unicorn: plugin },
    rules: { [`unicorn/${rule}`]: ['error', ...options] },
  }];
  const messages = linter.verify(text, config, { filename: path });
  return {
    lines: [...new Set(messages.filter(message => message.ruleId !== null).map(message => message.line))],
    broken: messages.filter(message => message.ruleId === null).map(message => message.message.slice(0, 140)),
  };
}

const nodeCodes = ['TS2591', 'TS2580', 'TS2307', 'TS2304', 'TS2867', 'TS2584'];

function measure(rule, folder, file, withNode, options) {
  const path = `${folder}/${file}`;
  const text = readFileSync(path, 'utf8');
  const plain = programOf(folder, [file], withNode);
  const statements = statementsOf(plain, path);
  const own = errorsOf(plain, path);
  const based = errorsOf(programOf(folder, [declarationFile, file], withNode), path);
  const typed = lint(rule, path, text, options, plain);
  const untyped = lint(rule, path, text, options, undefined);

  const toSet = lines => new Set([...lines].map(line => indexOf(statements, line)).filter(index => index >= 0));
  const reported = toSet(typed.lines);
  const refusedOwn = toSet(own.lines.keys());
  const refusedBased = toSet(based.lines.keys());
  const adviceAt = toSet([...based.lines].filter(([, message]) => message.includes(`unicorn/${rule}`)).map(([line]) => line));

  const units = statements.map((statement, index) => ({ ...statement, index }))
    .filter(unit => unit.isSetup === false)
    .filter(unit => unit.isHelper === false || reported.has(unit.index) || refusedBased.has(unit.index) || refusedOwn.has(unit.index));

  const count = test => units.filter(test).length;
  const isNew = unit => refusedBased.has(unit.index) && refusedOwn.has(unit.index) === false;
  const allowedRefused = units.filter(unit => reported.has(unit.index) === false && isNew(unit));
  return {
    statements: units.length,
    reported: count(unit => reported.has(unit.index)),
    // Of what the rule reports: refused by the declaration file, with its advice, or by TypeScript alone.
    caught: count(unit => reported.has(unit.index) && isNew(unit)),
    caughtWithAdvice: count(unit => reported.has(unit.index) && isNew(unit) && adviceAt.has(unit.index)),
    caughtByCompilerAlone: count(unit => reported.has(unit.index) && refusedOwn.has(unit.index)),
    // Of what the rule allows: refused by the declaration file, or by TypeScript alone.
    allowed: count(unit => reported.has(unit.index) === false),
    allowedRefused: allowedRefused.length,
    allowedRefusedByCompilerAlone: count(unit => reported.has(unit.index) === false && refusedOwn.has(unit.index)),
    refusedTexts: allowedRefused.slice(0, 12).map(unit => unit.text),
    reportedUntyped: toSet(untyped.lines).size,
    broken: [...typed.broken, ...(own.elsewhere > 0 ? [`${own.elsewhere} compiler error(s) outside the file without base.d.ts`] : [])],
    codes: own.codes,
  };
}

const results = [];
for (const rule of rules) {
  const folder = `${root}/out/chunk-${rule.chunk}/${rule.name}`;
  const optionsFile = `${folder}/options.json`;
  const options = existsSync(optionsFile) ? [read(optionsFile)] : [];
  // own.ts is the controller's own everyday code for a spot check of a rule.
  const files = ['bad.ts', 'bad-used.ts', 'good.ts', 'good-used.ts', 'near.ts', 'near2.ts', 'own.ts'].filter(file => existsSync(`${folder}/${file}`));
  const result = { name: rule.name, chunk: rule.chunk, first: rule.verdict, options: options[0] ?? null, cause: causes.get(rule.name)?.cause ?? null, note: causes.get(rule.name)?.note ?? null, files: {}, flags: [] };
  results.push(result);
  if (which === 'practical') declarationFile = existsSync(`${folder}/practical.d.ts`) ? 'practical.d.ts' : 'tight.d.ts';
  result.declaration = declarationFile;
  if (existsSync(`${folder}/${declarationFile}`) === false) {
    result.flags.push(`${declarationFile} is missing`);
    console.log(`FLAG ${rule.name}: ${declarationFile} is missing`);
    continue;
  }
  try {
    // Node.js types are used when a probe file does not compile without them.
    const needsNode = files.some(file => errorsOf(programOf(folder, [file], false), `${folder}/${file}`).codes.some(code => nodeCodes.includes(code)));
    result.node = needsNode;
    for (const file of files) result.files[file] = measure(rule.name, folder, file, needsNode, options);
    const declaration = errorsOf(programOf(folder, [declarationFile], needsNode), `${folder}/${declarationFile}`);
    result.declarationErrors = declaration.lines.size + declaration.elsewhere;
  } catch (failure) {
    result.failure = String(failure?.message ?? failure).slice(0, 200);
  }

  // Defects of the probe itself, which its author repairs. A refused statement is no defect.
  if (result.failure) result.flags.push(`the measure failed: ${result.failure}`);
  if (result.declarationErrors > 0) result.flags.push(`${declarationFile} alone gives ${result.declarationErrors} compiler error(s)`);
  for (const [file, measured] of Object.entries(result.files)) {
    for (const defect of measured.broken) result.flags.push(`${file}: ${defect}`);
  }
  if (which !== 'base') {
    const second = result.files['near2.ts'];
    if (second === undefined) result.flags.push('near2.ts is missing');
    else if (second.allowed < 3) result.flags.push(`near2.ts has ${second.allowed} allowed statement(s), 3 are the least`);
    for (const file of ['near2.ts']) {
      const measured = result.files[file];
      if (measured && measured.allowedRefusedByCompilerAlone > 0) result.flags.push(`${file}: ${measured.allowedRefusedByCompilerAlone} statement(s) do not compile even without ${declarationFile}`);
      if (measured && measured.reported > 0) result.flags.push(`${file}: the real rule reports ${measured.reported} statement(s), so they are no allowed code`);
    }
  }

  const show = (file, a, b) => (result.files[file] ? `${result.files[file][a]}/${result.files[file][b]}` : '-');
  const refused = ['good-used.ts', 'near.ts', 'near2.ts'].reduce((sum, file) => sum + (result.files[file]?.allowedRefused ?? 0), 0);
  console.log(`${result.flags.length > 0 ? 'FLAG' : refused > 0 ? 'OVER' : 'ok  '} ${rule.name.padEnd(42)} ${which === 'practical' ? `${declarationFile.padEnd(14)} ` : ''}bad ${show('bad.ts', 'caught', 'reported').padEnd(6)} bad-used ${show('bad-used.ts', 'caught', 'reported').padEnd(6)} refused of allowed: good-used ${show('good-used.ts', 'allowedRefused', 'allowed').padEnd(5)} near ${show('near.ts', 'allowedRefused', 'allowed').padEnd(5)} near2 ${show('near2.ts', 'allowedRefused', 'allowed')}`);
  for (const flag of result.flags) console.log(`       FLAG ${flag}`);
  const mine = result.files['own.ts'];
  if (mine) console.log(`       own.ts: ${mine.statements} statements, the rule reports ${mine.reported}, refused of allowed ${mine.allowedRefused}/${mine.allowed}, tsc alone refuses ${mine.allowedRefusedByCompilerAlone}`);
  for (const text of mine?.refusedTexts ?? []) console.log(`       refused (own.ts): ${text}`);
  if (scope !== undefined) {
    for (const file of ['good-used.ts', 'near.ts', 'near2.ts']) {
      for (const text of result.files[file]?.refusedTexts ?? []) console.log(`       refused (${file}): ${text}`);
    }
  }
}
if (scope === undefined) writeFileSync(`${root}/${{ base: 'verify3', tight: 'verify4', practical: 'verify5' }[which]}.json`, JSON.stringify(results, null, 1));
const over = results.filter(result => ['good-used.ts', 'near.ts', 'near2.ts'].some(file => (result.files[file]?.allowedRefused ?? 0) > 0)).length;
console.log(`\n${results.length} rules measured with ${declarationFile}: ${results.filter(result => result.flags.length > 0).length} flagged, ${over} refuse allowed code`);

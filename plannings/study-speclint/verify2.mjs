// Usage: node verify2.mjs [group number]
// The second pass, measured: for every rule whose verdict is yes, used or partial (or only the
// rules of one group) it compiles good-used.ts and near.ts with and without base.d.ts and runs
// the real ESLint rule over them. It prints one line per rule and writes verify2.json
// (verify2-group-<G>.json for one group). A line that starts with FLAG names a probe to repair.
// It starts the compiler directly, without a shell.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const root = import.meta.dirname;
const repo = root.slice(0, root.lastIndexOf('/plannings/'));
const require = createRequire(`${repo}/package.json`);
const compiler = `${repo}/node_modules/typescript/bin/tsc`;
const base = [
  '--ignoreConfig', '--noEmit', '--strict', '--target', 'es2022', '--lib', 'es2022,dom,dom.iterable',
  '--module', 'nodenext', '--pretty', 'false',
];
const node = ['--typeRoots', `${repo}/node_modules/@types`, '--types', 'node'];

const group = process.argv[2];
if (group !== undefined && /^[1-6]$/.test(group) === false) {
  console.error('Usage: node verify2.mjs [group number 1-6]');
  process.exit(2);
}
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const rules = group === undefined
  ? read(`${root}/all.json`).filter(row => ['yes', 'used', 'partial'].includes(row.verdict))
  : read(`${root}/groups/group-${group}.json`);

const { Linter } = require('eslint');
const parser = require('typescript-eslint').parser;
const plugin = (await import(`${repo}/node_modules/eslint-plugin-unicorn/dist/index.js`)).default;

// The numbers of the lines of one file that carry a compiler error, and the error texts.
function compile(folder, files, withNode, target) {
  const paths = [`${root}/prelude.d.ts`, ...files.map(file => `${folder}/${file}`)];
  let output = '';
  try {
    execFileSync(process.execPath, [compiler, ...base, ...(withNode ? node : []), ...paths], { cwd: folder, encoding: 'utf8', stdio: 'pipe' });
  } catch (failure) {
    output = `${failure.stdout ?? ''}${failure.stderr ?? ''}`;
  }
  const lines = new Map();
  let other = 0;
  for (const line of output.split('\n')) {
    const match = /^(\S+?)\((\d+),\d+\): error (TS\d+): (.*)$/.exec(line);
    if (match && match[1] === target) lines.set(Number(match[2]), `${match[3]}: ${match[4]}`);
    else if (/error TS\d+/.test(line) && /^\s/.test(line) === false) other += 1;
  }
  return { lines, other, codes: [...output.matchAll(/error (TS\d+)/g)].map(match => match[1]) };
}

// The numbers of the lines the real rule reports.
function lint(folder, rule, file, options) {
  const linter = new Linter({ configType: 'flat', cwd: folder });
  const config = [{
    files: ['**/*.ts'],
    languageOptions: { parser, ecmaVersion: 'latest', sourceType: 'module' },
    plugins: { unicorn: plugin },
    rules: { [`unicorn/${rule}`]: ['error', ...options] },
  }];
  const messages = linter.verify(readFileSync(`${folder}/${file}`, 'utf8'), config, { filename: file });
  return {
    lines: new Set(messages.filter(message => message.ruleId !== null).map(message => message.line)),
    broken: messages.filter(message => message.ruleId === null).map(message => message.message.slice(0, 120)),
  };
}

// A statement line: code that is no comment, no declaration made only for the probe, no brace.
function statements(text) {
  const numbers = [];
  text.split('\n').forEach((line, index) => {
    const code = line.trim();
    const isSetup = code === '' || code.startsWith('//') || code.startsWith('declare ') || code.startsWith('import ')
      || code.startsWith('export ') || code.startsWith('function ') || code.startsWith('type ')
      || code.startsWith('interface ') || code.startsWith('class ') || /^[{}()\];,]*$/.test(code);
    if (isSetup === false) numbers.push(index + 1);
  });
  return numbers;
}

const nodeCodes = ['TS2591', 'TS2580', 'TS2307', 'TS2304', 'TS2867'];
const results = [];
for (const rule of rules) {
  const folder = `${root}/out/chunk-${rule.chunk}/${rule.name}`;
  const flags = [];
  const result = { name: rule.name, chunk: rule.chunk, verdict: rule.verdict, flags };
  results.push(result);
  const optionsFile = `${folder}/options.json`;
  const options = existsSync(optionsFile) ? [read(optionsFile)] : [];

  // The advice counts as visible when a compiler error for bad-used.ts shows the rule's name.
  if (existsSync(`${folder}/bad-used.ts`)) {
    const plain = compile(folder, ['bad-used.ts'], false, 'bad-used.ts');
    result.node = plain.codes.some(code => nodeCodes.includes(code));
    const caught = compile(folder, ['base.d.ts', 'bad-used.ts'], result.node, 'bad-used.ts');
    const texts = [...caught.lines.values()];
    result.adviceShown = texts.filter(text => text.includes(`unicorn/${rule.name}`)).length;
    result.caughtLines = texts.length;
    result.ruleReportsBadUsed = lint(folder, rule.name, 'bad-used.ts', options).lines.size;
  } else {
    result.node = false;
  }

  for (const file of ['good-used.ts', 'near.ts']) {
    const key = file === 'near.ts' ? 'near' : 'goodUsed';
    if (existsSync(`${folder}/${file}`) === false) {
      flags.push(`${file} is missing`);
      continue;
    }
    const text = readFileSync(`${folder}/${file}`, 'utf8');
    const total = statements(text);
    const without = compile(folder, [file], result.node, file);
    const reported = lint(folder, rule.name, file, options);
    const withBase = compile(folder, ['base.d.ts', file], result.node, file);
    const refused = [...withBase.lines.keys()].filter(line => without.lines.has(line) === false);
    result[key] = {
      total: total.length,
      refused: refused.length,
      refusedLines: refused.slice(0, 4).map(line => text.split('\n')[line - 1].trim().slice(0, 140)),
    };
    if (total.length === 0) flags.push(`${file} has no statement`);
    if (without.lines.size > 0 || without.other > 0) flags.push(`${file}: ${without.lines.size + without.other} compiler error(s) WITHOUT base.d.ts (line ${[...without.lines.keys()].join(', ')})`);
    if (reported.broken.length > 0) flags.push(`${file}: ESLint could not read it: ${reported.broken[0]}`);
    if (reported.lines.size > 0) flags.push(`${file}: the real rule reports line ${[...reported.lines].join(', ')}, so that code is not allowed code`);
  }
  if (result.near && result.near.total < 5) flags.push(`near.ts has ${result.near.total} statement(s), 5 are the least`);

  const show = value => (value ? `${value.refused}/${value.total}` : '-');
  console.log(`${flags.length > 0 ? 'FLAG' : 'ok  '} ${rule.name.padEnd(44)} advice ${result.adviceShown ?? '-'}/${result.caughtLines ?? '-'}  good-used refused ${show(result.goodUsed)}  near refused ${show(result.near)}`);
  for (const flag of flags) console.log(`       ${flag}`);
  for (const line of [...(result.goodUsed?.refusedLines ?? []), ...(result.near?.refusedLines ?? [])]) console.log(`       refused: ${line}`);
}

writeFileSync(`${root}/${group === undefined ? 'verify2' : `verify2-group-${group}`}.json`, JSON.stringify(results, null, 1));
console.log(`\n${results.length} rules, ${results.filter(result => result.flags.length > 0).length} flagged`);

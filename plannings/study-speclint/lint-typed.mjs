// Usage: node lint-typed.mjs <chunk number> <rule name>
// Like lint.mjs, but twice per file: once without type information and once with it (a
// TypeScript program over the probe files, base.d.ts left out, as in a project that has no
// generated declaration file). Prints the lines the real rule reports in each run.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const root = import.meta.dirname;
const repo = root.slice(0, root.lastIndexOf('/plannings/'));
const require = createRequire(`${repo}/package.json`);

const [chunk, rule] = process.argv.slice(2);
const names = readFileSync(`${root}/names.txt`, 'utf8').split('\n');
if (/^[1-9]$/.test(chunk ?? '') === false || names.includes(rule) === false) {
  console.error('Usage: node lint-typed.mjs <chunk number 1-9> <rule name>');
  process.exit(2);
}

const { Linter } = require('eslint');
const ts = require('typescript');
const parser = require('typescript-eslint').parser;
const plugin = (await import(`${repo}/node_modules/eslint-plugin-unicorn/dist/index.js`)).default;
// The names a browser and Node.js provide, such as atob: a rule reports them only when the
// linter knows them as globals.
const globalNames = require('globals');
const knownGlobals = { ...globalNames.browser, ...globalNames.node };

const folder = `${root}/out/chunk-${chunk}/${rule}`;
const optionsFile = `${folder}/options.json`;
const options = existsSync(optionsFile) ? [JSON.parse(readFileSync(optionsFile, 'utf8'))] : [];
const files = ['bad.ts', 'bad-used.ts', 'good.ts', 'good-used.ts', 'near.ts'].filter(file => existsSync(`${folder}/${file}`));

// One program per file, so that the probe files do not see each other's declarations.
function programOf(file) {
  return ts.createProgram([`${root}/prelude.d.ts`, `${folder}/${file}`], {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2022,
    lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    typeRoots: [`${repo}/node_modules/@types`],
    types: ['node'],
  });
}

function lint(file, typed) {
  const linter = new Linter({ configType: 'flat', cwd: folder });
  const parserOptions = typed ? { programs: [programOf(file)] } : {};
  const config = [{
    files: ['**/*.ts'],
    languageOptions: { parser, ecmaVersion: 'latest', sourceType: 'module', globals: knownGlobals, parserOptions },
    plugins: { unicorn: plugin },
    rules: { [`unicorn/${rule}`]: ['error', ...options] },
  }];
  const text = readFileSync(`${folder}/${file}`, 'utf8');
  return linter.verify(text, config, { filename: `${folder}/${file}` });
}

for (const file of files) {
  const text = readFileSync(`${folder}/${file}`, 'utf8').split('\n');
  for (const typed of [false, true]) {
    const messages = lint(file, typed);
    const lines = [...new Set(messages.filter(message => message.ruleId !== null).map(message => message.line))];
    const broken = messages.filter(message => message.ruleId === null).map(message => message.message.slice(0, 160));
    console.log(`\n=== ${file} ${typed ? 'WITH types' : 'without types'}: the rule reports ${lines.length} line(s)${lines.length > 0 ? `: ${lines.join(', ')}` : ''}`);
    for (const message of broken) console.log(`    BROKEN: ${message}`);
    if (typed) for (const line of lines) console.log(`    ${line}: ${(text[line - 1] ?? '').trim().slice(0, 120)}`);
  }
}

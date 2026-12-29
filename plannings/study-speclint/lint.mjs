// Usage: node lint.mjs <chunk number> <rule name>
// Runs the real ESLint rule unicorn/<rule name> (eslint-plugin-unicorn 81.0.2, with the
// TypeScript parser) over the probe files of one rule, out/chunk-<N>/<rule>/*.ts, and prints
// per file the lines the rule reports. This is the measure: what the declaration file refuses
// is compared with what the rule itself reports.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const root = import.meta.dirname;
const repo = root.slice(0, root.lastIndexOf('/plannings/'));
const require = createRequire(`${repo}/package.json`);

const [chunk, rule] = process.argv.slice(2);
const names = readFileSync(`${root}/names.txt`, 'utf8').split('\n');
if (/^[1-9]$/.test(chunk ?? '') === false || names.includes(rule) === false) {
  console.error('Usage: node lint.mjs <chunk number 1-9> <rule name>');
  process.exit(2);
}
// The rule's options, when the probe folder holds an options.json.
const optionsFile = `${root}/out/chunk-${chunk}/${rule}/options.json`;
const options = existsSync(optionsFile) ? [JSON.parse(readFileSync(optionsFile, 'utf8'))] : [];

const { Linter } = require('eslint');
const parser = require('typescript-eslint').parser;
const plugin = (await import(`${repo}/node_modules/eslint-plugin-unicorn/dist/index.js`)).default;

const folder = `${root}/out/chunk-${chunk}/${rule}`;
// A flat config matches files below the linter's folder only.
const linter = new Linter({ configType: 'flat', cwd: folder });
const config = [{
  files: ['**/*.ts'],
  languageOptions: { parser, ecmaVersion: 'latest', sourceType: 'module', globals: { ...require('globals').browser, ...require('globals').node } },
  plugins: { unicorn: plugin },
  rules: { [`unicorn/${rule}`]: ['error', ...options] },
}];

for (const file of ['bad.ts', 'bad-used.ts', 'good.ts', 'good-used.ts', 'near.ts']) {
  console.log(`\n=== ${file}`);
  if (existsSync(`${folder}/${file}`) === false) {
    console.log('(no file)');
    continue;
  }
  const text = readFileSync(`${folder}/${file}`, 'utf8');
  const messages = linter.verify(text, config, { filename: file });
  const lines = text.split('\n');
  for (const message of messages) {
    const where = message.ruleId === null ? 'PARSE OR CONFIG ERROR' : `line ${message.line}`;
    console.log(`${where}: ${(lines[message.line - 1] ?? '').trim().slice(0, 110)}`);
    console.log(`    ${message.message.slice(0, 200)}`);
  }
  const reported = new Set(messages.filter(message => message.ruleId !== null).map(message => message.line)).size;
  console.log(`(the rule reports ${reported} line${reported === 1 ? '' : 's'})`);
}

// Usage: node probe.mjs <chunk number> <rule name> [--node]
// Compiles the probe of one rule, out/chunk-<N>/<rule>/{base.d.ts,bad.ts,bad-used.ts,good.ts}:
// first each file without base.d.ts, then base.d.ts alone, then each file with it.
// Prints the compiler's error lines per run. --node adds the types of Node.js.
// It starts the compiler directly, without a shell.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const root = import.meta.dirname;
const repo = root.slice(0, root.lastIndexOf('/plannings/'));
const compiler = `${repo}/node_modules/typescript/bin/tsc`;

const [chunk, rule, flag] = process.argv.slice(2);
const names = readFileSync(`${root}/names.txt`, 'utf8').split('\n');
const isKnown = /^[1-9]$/.test(chunk ?? '') && names.includes(rule) && [undefined, '--node'].includes(flag);
if (isKnown === false) {
  console.error('Usage: node probe.mjs <chunk number 1-9> <rule name> [--node]');
  process.exit(2);
}

const folder = `${root}/out/chunk-${chunk}/${rule}`;
const options = [
  '--ignoreConfig', '--noEmit', '--strict', '--target', 'es2022', '--lib', 'es2022,dom,dom.iterable',
  '--module', 'nodenext', '--pretty', 'false',
  ...(flag === '--node' ? ['--typeRoots', `${repo}/node_modules/@types`, '--types', 'node'] : []),
];

function compile(files) {
  const paths = [`${root}/prelude.d.ts`, ...files.map(file => `${folder}/${file}`)];
  try {
    execFileSync(process.execPath, [compiler, ...options, ...paths], { cwd: folder, encoding: 'utf8', stdio: 'pipe' });
    return [];
  } catch (failure) {
    return `${failure.stdout ?? ''}${failure.stderr ?? ''}`.split('\n').filter(line => line !== '');
  }
}

function run(label, files) {
  const missing = files.filter(file => existsSync(`${folder}/${file}`) === false);
  console.log(`\n=== ${label}`);
  if (missing.length > 0) return console.log(`(no file: ${missing.join(', ')})`);
  const lines = compile(files);
  // A line that does not start a new error continues the one above it.
  const errors = lines.filter(line => /^\S.*error TS\d+/.test(line));
  for (const line of lines) console.log(line.slice(0, 420));
  console.log(`(${errors.length} error${errors.length === 1 ? '' : 's'})`);
}

// The two files of the second pass are compiled when they exist.
const probes = ['bad.ts', 'bad-used.ts', 'good.ts', 'good-used.ts', 'near.ts']
  .filter(file => ['good-used.ts', 'near.ts'].includes(file) === false || existsSync(`${folder}/${file}`));
for (const probe of probes) run(`without base.d.ts: ${probe}`, [probe]);
run('base.d.ts alone', ['base.d.ts']);
for (const probe of probes) run(`with base.d.ts: ${probe}`, ['base.d.ts', probe]);

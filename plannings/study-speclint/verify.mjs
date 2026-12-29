// Usage: node verify.mjs
// Compiles the probe of every rule whose verdict is not "no" again, for all result files that
// exist, and sets the compiler's answer beside the numbers the result file claims.
// Writes verify.json and prints one line per rule; a line that starts with FLAG needs a look.
// It starts the compiler directly, without a shell.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const root = import.meta.dirname;
const repo = root.slice(0, root.lastIndexOf('/plannings/'));
const compiler = `${repo}/node_modules/typescript/bin/tsc`;
const base = [
  '--ignoreConfig', '--noEmit', '--strict', '--target', 'es2022', '--lib', 'es2022,dom,dom.iterable',
  '--module', 'nodenext', '--pretty', 'false',
];
const node = ['--typeRoots', `${repo}/node_modules/@types`, '--types', 'node'];

// The numbers of the source lines that carry an error, per file name.
function compile(folder, files, withNode) {
  const paths = [`${root}/prelude.d.ts`, ...files.map(file => `${folder}/${file}`)];
  const options = withNode ? [...base, ...node] : base;
  let output = '';
  try {
    execFileSync(process.execPath, [compiler, ...options, ...paths], { cwd: folder, encoding: 'utf8', stdio: 'pipe' });
  } catch (failure) {
    output = `${failure.stdout ?? ''}${failure.stderr ?? ''}`;
  }
  const errors = [];
  for (const line of output.split('\n')) {
    const match = /^(\S+?)\((\d+),\d+\): error (TS\d+)/.exec(line);
    if (match) errors.push({ file: match[1], line: Number(match[2]), code: match[3] });
    else if (/^error TS\d+/.test(line)) errors.push({ file: '', line: 0, code: line.slice(6, 13) });
  }
  return errors;
}

const linesOf = (errors, file) => new Set(errors.filter(error => error.file === file).map(error => error.line)).size;
const has = (folder, file) => existsSync(`${folder}/${file}`);

function check(chunk, row) {
  const folder = `${root}/out/chunk-${chunk}/${row.name}`;
  const flags = [];
  if (has(folder, 'bad.ts') === false) return { name: row.name, chunk, verdict: row.verdict, flags: ['no probe folder'] };

  // Node.js types are used when the probe does not compile clean without them.
  const probes = ['bad.ts', 'bad-used.ts', 'good.ts', 'good-used.ts'].filter(file => has(folder, file));
  const plain = Object.fromEntries(probes.map(file => [file, compile(folder, [file], false)]));
  const withNode = probes.some(file => plain[file].some(error => ['TS2591', 'TS2580', 'TS2307', 'TS2304', 'TS2867'].includes(error.code)));
  const alone = withNode ? Object.fromEntries(probes.map(file => [file, compile(folder, [file], true)])) : plain;

  const result = { name: row.name, chunk, verdict: row.verdict, node: withNode, flags };
  result.without = Object.fromEntries(probes.map(file => [file, linesOf(alone[file], file)]));

  if (row.verdict === 'compiler') {
    if (result.without['bad.ts'] === 0) flags.push('compiler verdict, but bad.ts compiles without base.d.ts');
    if ((result.without['good.ts'] ?? 0) > 0) flags.push(`TypeScript itself refuses ${result.without['good.ts']} line(s) of good.ts`);
    result.codes = [...new Set(alone['bad.ts'].map(error => error.code))];
    return result;
  }

  if (has(folder, 'base.d.ts') === false) return { ...result, flags: [...flags, 'no base.d.ts'] };
  for (const file of probes) if (result.without[file] > 0) flags.push(`${file} has ${result.without[file]} error line(s) without base.d.ts`);
  const declaration = compile(folder, ['base.d.ts'], withNode);
  if (declaration.length > 0) flags.push(`base.d.ts alone gives ${declaration.length} error(s)`);

  result.with = {};
  for (const file of probes) result.with[file] = linesOf(compile(folder, ['base.d.ts', file], withNode), file);
  const claims = { 'bad.ts': row.bad?.caught, 'bad-used.ts': row.badUsed?.caught };
  for (const [file, claimed] of Object.entries(claims)) {
    if (file in result.with === false) continue;
    // Each caught example carries at least one error line.
    if (Number.isInteger(claimed) && result.with[file] < claimed) flags.push(`${file}: ${claimed} claimed, ${result.with[file]} error line(s)`);
  }
  for (const file of ['good.ts', 'good-used.ts']) {
    if ((result.with[file] ?? 0) > result.without[file]) flags.push(`${file}: ${result.with[file]} error line(s) with base.d.ts`);
  }
  if (row.verdict === 'yes' && result.with['bad.ts'] === 0) flags.push('yes, but bad.ts gives no error');
  if (['used', 'partial'].includes(row.verdict) && (result.with['bad-used.ts'] ?? 0) === 0) flags.push(`${row.verdict}, but bad-used.ts gives no error`);
  result.claimed = { bad: row.bad, badUsed: row.badUsed, good: row.good };
  return result;
}

const results = [];
for (const chunk of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const file = `${root}/out/chunk-${chunk}.json`;
  if (existsSync(file) === false) {
    console.log(`chunk ${chunk}: no result file yet`);
    continue;
  }
  for (const row of JSON.parse(readFileSync(file, 'utf8'))) {
    if (row.verdict === 'no') continue;
    const result = check(chunk, row);
    results.push(result);
    const numbers = result.with
      ? `bad ${result.with['bad.ts']}/${row.bad?.total} used ${result.with['bad-used.ts'] ?? '-'}/${row.badUsed?.total} good ${result.with['good.ts']}/${row.good?.total}`
      : `codes ${(result.codes ?? []).join(',')}`;
    console.log(`${result.flags.length > 0 ? 'FLAG' : 'ok  '} ${chunk} ${row.verdict.padEnd(8)} ${row.name.padEnd(46)} ${numbers}`);
    for (const flag of result.flags) console.log(`       ${flag}`);
  }
}
writeFileSync(`${root}/verify.json`, JSON.stringify(results, null, 1));
console.log(`\n${results.length} rules checked, ${results.filter(result => result.flags.length > 0).length} flagged`);

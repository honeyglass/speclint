// Usage: node run.mjs <rule> [--node]; compiles each probe file and counts examples with an error.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const [rule, flag] = process.argv.slice(2);
const root = new URL('../../', import.meta.url).pathname;
const dir = new URL(`./${rule}/`, import.meta.url).pathname;
const tsc = files => execFileSync('bash', ['check.sh', ...(flag ? [flag] : []), ...files.map(f => dir + f)], {cwd: root, encoding: 'utf8'}).trim();
console.log('base alone:', tsc(['base.d.ts']) || 'clean');
for (const file of ['bad.ts', 'bad-used.ts', 'good.ts']) {
  const lines = readFileSync(dir + file, 'utf8').split('\n');
  const marks = lines.flatMap((l, i) => (l.includes('// #') ? [i + 1] : []));
  for (const [label, base] of [['without', []], ['with', ['base.d.ts']]]) {
    const out = tsc([...base, file]);
    const hit = new Set();
    for (const m of out.matchAll(/(bad|bad-used|good)\.ts\((\d+),/g)) hit.add(marks.filter(x => x <= +m[2]).length);
    console.log(`${file} ${label}: ${hit.size}/${marks.length} [${[...hit]}]`);
    if (out) console.log(out);
  }
}

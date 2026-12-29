// Usage: node review.mjs [first] [last]
// For the hand check: reads verify5.json (the measure with practical.d.ts or tight.d.ts) and
// the agents' sorting in out4/group-*.json, and prints per rule what is caught and every
// allowed statement that is refused, each beside the kind its author gave it.
import { existsSync, readFileSync } from 'node:fs';

const root = import.meta.dirname;
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const measured = read(`${root}/verify5.json`);
const sorted = new Map();
const cores = new Map();
for (const group of [1, 2, 3, 4, 5, 6]) {
  for (const [folder, target] of [['out4', sorted], ['out3', cores]]) {
    const file = `${root}/${folder}/group-${group}.json`;
    if (existsSync(file)) for (const row of read(file)) target.set(row.name, row);
  }
}

const squeeze = text => text.replace(/\s+/g, ' ').trim();
const first = Number(process.argv[2] ?? 1);
const last = Number(process.argv[3] ?? measured.length);

measured.slice(first - 1, last).forEach((rule, offset) => {
  const count = (file, a, b) => (rule.files[file] ? `${rule.files[file][a]}/${rule.files[file][b]}` : '-');
  const own = rule.files['bad-used.ts']?.caughtByCompilerAlone ?? 0;
  const entry = sorted.get(rule.name);
  const catches = entry?.practical ? entry.catches : cores.get(rule.name)?.catches;
  console.log(`\n${first + offset}. ${rule.name}  [${rule.declaration}]  bad-used ${count('bad-used.ts', 'caught', 'reported')}${own > 0 ? ` (+${own} tsc alone)` : ''}  bad ${count('bad.ts', 'caught', 'reported')}  advice ${rule.files['bad-used.ts']?.caughtWithAdvice ?? '-'}`);
  if (catches) console.log(`   catches: ${catches.slice(0, 230)}`);
  if (rule.flags.length > 0) console.log(`   FLAGS: ${rule.flags.join(' | ').slice(0, 300)}`);
  for (const file of ['good.ts', 'good-used.ts', 'near.ts', 'near2.ts']) {
    const part = rule.files[file];
    if (part === undefined || part.allowedRefused === 0) continue;
    for (const text of part.refusedTexts) {
      const kind = (entry?.refused ?? []).find(item => squeeze(item.statement) === squeeze(text) || squeeze(text).startsWith(squeeze(item.statement).slice(0, 60)));
      console.log(`   ${(kind?.kind ?? 'UNSORTED').padEnd(8)} ${file.padEnd(12)} ${text.slice(0, 118)}`);
      if (kind) console.log(`            why: ${kind.why.slice(0, 130)}`);
    }
    if (part.allowedRefused > part.refusedTexts.length) console.log(`   … ${part.allowedRefused - part.refusedTexts.length} more in ${file}`);
  }
});

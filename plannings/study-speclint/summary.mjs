// Usage: node summary.mjs
// Merges out/chunk-1.json … chunk-9.json into all.json and prints the counts per verdict and
// per reason, then one line per rule whose verdict is not "no".
import { readFileSync, writeFileSync } from 'node:fs';

const root = import.meta.dirname;
const rows = [];
for (const chunk of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  for (const row of JSON.parse(readFileSync(`${root}/out/chunk-${chunk}.json`, 'utf8'))) rows.push({ chunk, ...row });
}
writeFileSync(`${root}/all.json`, JSON.stringify(rows, null, 1));

function tally(values) {
  const counts = {};
  for (const value of values) counts[value] = (counts[value] ?? 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([key, count]) => `${key} ${count}`).join(', ');
}

console.log(`rules: ${rows.length}`);
console.log(`verdicts: ${tally(rows.map(row => row.verdict))}`);
console.log(`reasons of no: ${tally(rows.filter(row => row.verdict === 'no').map(row => row.reason))}`);
console.log(`techniques: ${tally(rows.filter(row => row.verdict !== 'no').map(row => String(row.technique)))}`);

const count = value => (value ? `${value.caught ?? value.ok}/${value.total}` : '-');
for (const verdict of ['yes', 'used', 'partial', 'compiler']) {
  console.log(`\n== ${verdict}`);
  for (const row of rows.filter(row => row.verdict === verdict)) {
    console.log(`${row.name.padEnd(46)} bad ${count(row.bad).padEnd(6)} used ${count(row.badUsed).padEnd(6)} good ${count(row.good).padEnd(6)} ${(row.limit ?? '').slice(0, 150)}`);
  }
}

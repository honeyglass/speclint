// Usage: node split2.mjs
// Splits the rules whose verdict is yes, used or partial into six groups for the second pass,
// groups/group-1.json … group-6.json, each entry with name, chunk and verdict.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = import.meta.dirname;
const rows = JSON.parse(readFileSync(`${root}/all.json`, 'utf8'))
  .filter(row => ['yes', 'used', 'partial'].includes(row.verdict))
  .map(({ name, chunk, verdict }) => ({ name, chunk, verdict }));

mkdirSync(`${root}/groups`, { recursive: true });
const size = Math.ceil(rows.length / 6);
for (let group = 1; group <= 6; group += 1) {
  const part = rows.slice((group - 1) * size, group * size);
  writeFileSync(`${root}/groups/group-${group}.json`, JSON.stringify(part, null, 1));
  console.log(`group ${group}: ${part.length} rules, ${part[0].name} … ${part.at(-1).name}`);
}

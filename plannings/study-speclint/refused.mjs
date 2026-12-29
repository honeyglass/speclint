// Usage: node refused.mjs [first] [last]
// Prints, for the rules of verify3.json from position first to last, the statements of
// near.ts and good-used.ts that the real rule allows and the declaration file refuses.
import { readFileSync } from 'node:fs';

const root = import.meta.dirname;
const rules = JSON.parse(readFileSync(`${root}/verify3.json`, 'utf8'));
const first = Number(process.argv[2] ?? 1);
const last = Number(process.argv[3] ?? rules.length);

rules.slice(first - 1, last).forEach((rule, offset) => {
  const near = rule.files['near.ts'];
  const good = rule.files['good-used.ts'];
  console.log(`\n${first + offset}. ${rule.name} [${rule.cause}] near ${near?.allowedRefused}/${near?.allowed}`);
  for (const text of [...(good?.refusedTexts ?? []), ...(near?.refusedTexts ?? [])]) console.log(`   ${text.slice(0, 128)}`);
});

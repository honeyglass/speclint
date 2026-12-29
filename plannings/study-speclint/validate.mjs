// Usage: node validate.mjs <chunk number>
// Checks out/chunk-<N>.json against chunks/chunk-<N>.json: every rule present, in order,
// with a known verdict, a known reason and counts that fit the verdict.
import { readFileSync } from 'node:fs';

const root = import.meta.dirname;
const verdicts = ['yes', 'used', 'partial', 'compiler', 'no'];
const reasons = [
  'syntax', 'style', 'module', 'unused-result', 'property', 'value', 'scope', 'non-ts',
  'false-positives', 'other',
];

const chunk = process.argv[2];
if (/^[1-9]$/.test(chunk ?? '') === false) {
  console.error('Usage: node validate.mjs <chunk number 1-9>');
  process.exit(2);
}

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const wanted = read(`${root}/chunks/chunk-${chunk}.json`).map(rule => rule.name);
const rows = read(`${root}/out/chunk-${chunk}.json`);
const problems = [];

const isCount = (value, key) =>
  value !== null && Number.isInteger(value?.total) && Number.isInteger(value?.[key]);

if (Array.isArray(rows) === false) problems.push('the file is not a JSON array');
const names = Array.isArray(rows) ? rows.map(row => row.name) : [];
for (const name of wanted) if (names.includes(name) === false) problems.push(`missing: ${name}`);
for (const name of names) if (wanted.includes(name) === false) problems.push(`not in the chunk: ${name}`);
if (names.join() !== wanted.join() && problems.length === 0) problems.push('the order differs from the chunk');

for (const row of Array.isArray(rows) ? rows : []) {
  const at = row.name;
  if (verdicts.includes(row.verdict) === false) problems.push(`${at}: unknown verdict ${row.verdict}`);
  if (typeof row.reports !== 'string' || row.reports === '') problems.push(`${at}: reports is empty`);
  if (row.verdict === 'no') {
    if (reasons.includes(row.reason) === false) problems.push(`${at}: unknown reason ${row.reason}`);
    if (typeof row.note !== 'string' || row.note === '') problems.push(`${at}: note is empty`);
    continue;
  }
  if (typeof row.sampleError !== 'string' || /error TS\d+/.test(row.sampleError) === false) {
    problems.push(`${at}: sampleError is no compiler line`);
  }
  if (row.verdict === 'compiler') continue;
  if (isCount(row.bad, 'caught') === false) problems.push(`${at}: bad needs total and caught`);
  if (isCount(row.badUsed, 'caught') === false) problems.push(`${at}: badUsed needs total and caught`);
  if (isCount(row.good, 'ok') === false) problems.push(`${at}: good needs total and ok`);
  if (isCount(row.good, 'ok') && row.good.ok !== row.good.total) {
    problems.push(`${at}: verdict ${row.verdict} but a good example gives an error`);
  }
  if (row.verdict === 'yes' && isCount(row.bad, 'caught') && row.bad.caught !== row.bad.total) {
    problems.push(`${at}: verdict yes but bad is ${row.bad.caught} of ${row.bad.total}`);
  }
  if (row.verdict === 'used' && isCount(row.badUsed, 'caught') && row.badUsed.caught !== row.badUsed.total) {
    problems.push(`${at}: verdict used but badUsed is ${row.badUsed.caught} of ${row.badUsed.total}`);
  }
}

const counts = Object.fromEntries(verdicts.map(verdict => [verdict, 0]));
for (const row of Array.isArray(rows) ? rows : []) if (row.verdict in counts) counts[row.verdict] += 1;
console.log(`chunk ${chunk}: ${names.length} of ${wanted.length} rules`, JSON.stringify(counts));
for (const problem of problems) console.log(`PROBLEM ${problem}`);
process.exit(problems.length === 0 ? 0 : 1);

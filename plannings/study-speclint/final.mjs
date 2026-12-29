// Usage: node final.mjs
// The final table over all 386 rules: reads all.json (first pass), verify5.json (the measure
// with practical.d.ts or tight.d.ts), verify4.json (the strict measure, when it exists) and
// the agents' sorting in out3 and out4. Writes final.json and RESULT.md and prints the counts.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const root = import.meta.dirname;
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const all = read(`${root}/all.json`);
const practical = new Map(read(`${root}/verify5.json`).map(row => [row.name, row]));
const strict = existsSync(`${root}/verify4.json`) ? new Map(read(`${root}/verify4.json`).map(row => [row.name, row])) : new Map();
const sorted = new Map();
const cores = new Map();
for (const group of [1, 2, 3, 4, 5, 6]) {
  for (const [folder, target] of [['out4', sorted], ['out3', cores]]) {
    const file = `${root}/${folder}/group-${group}.json`;
    if (existsSync(file)) for (const row of read(file)) target.set(row.name, row);
  }
}

// Rules whose practical.d.ts the hand check ruled out, with the ordinary code it refuses:
// they are measured with their tight.d.ts.
const fallbacks = new Map([
  ['no-unnecessary-fetch-options', 'it refuses a stand-in for fetch in a test, such as `globalThis.fetch = async () => new Response()`'],
]);

// Refused statements no agent sorted, sorted by the controller: an empty subclass of Promise
// and of URL, Date.parse passed as a parameter, and an option object typed {method: 'GET'}.
const handKinds = new Map([
  ['prefer-then-catch', { same: 1, rare: 0 }],
  ['prefer-url-href', { same: 1, rare: 0 }],
  ['prefer-temporal', { same: 1, rare: 0 }],
  ['no-unnecessary-fetch-options', { same: 1, rare: 0 }],
]);

// What a measure says about one rule: of the statements the real rule reports, how many the
// declaration refuses when the result is used, and how many when the code stands as documented.
function numbersOf(measured) {
  const used = measured?.files['bad-used.ts'];
  const plain = measured?.files['bad.ts'];
  // A rule whose examples return nothing has no bad-used.ts: its documented form is the measure.
  const main = used && used.reported > 0 ? used : plain;
  const refused = ['good.ts', 'good-used.ts', 'near.ts', 'near2.ts']
    .reduce((sum, file) => sum + (measured?.files[file]?.allowedRefused ?? 0), 0);
  return {
    reported: main?.reported ?? 0,
    caught: main?.caught ?? 0,
    byCompiler: main?.caughtByCompilerAlone ?? 0,
    asWritten: plain ? `${plain.caught}/${plain.reported}` : '-',
    asWrittenAll: Boolean(plain && plain.reported > 0 && plain.caught === plain.reported),
    refused,
  };
}

const rows = all.map(rule => {
  const row = { name: rule.name, first: rule.verdict, reason: rule.reason ?? null, reports: rule.reports };
  if (rule.verdict === 'no') return { ...row, final: 'no', why: rule.note };
  if (rule.verdict === 'compiler') return { ...row, final: 'compiler', why: rule.limit || rule.note || '' };
  const fallback = fallbacks.get(rule.name);
  const measured = fallback ? strict.get(rule.name) : practical.get(rule.name);
  const now = numbersOf(measured);
  const before = numbersOf(strict.get(rule.name));
  const entry = fallback ? undefined : sorted.get(rule.name);
  const kinds = { same: 0, rare: 0 };
  for (const item of entry?.refused ?? []) if (item.kind in kinds) kinds[item.kind] += 1;
  Object.assign(kinds, handKinds.get(rule.name));
  const final = now.caught === 0 ? 'none' : now.caught === now.reported ? 'all' : 'part';
  return {
    ...row,
    final,
    declaration: measured?.declaration,
    ruledOut: fallback ?? '',
    caught: `${now.caught}/${now.reported}`,
    byCompiler: now.byCompiler,
    asWritten: now.asWritten,
    asWrittenAll: now.asWrittenAll,
    strictCaught: strict.size > 0 ? `${before.caught}/${before.reported}` : '-',
    refusedStatements: now.refused,
    same: kinds.same,
    rare: kinds.rare,
    catches: (entry?.practical ? entry.catches : cores.get(rule.name)?.catches) ?? '',
    gaveUp: cores.get(rule.name)?.gaveUp ?? '',
    note: entry?.note || cores.get(rule.name)?.note || '',
  };
});
writeFileSync(`${root}/final.json`, JSON.stringify(rows, null, 1));

const count = test => rows.filter(test).length;
const tally = values => {
  const counts = {};
  for (const value of values) counts[value] = (counts[value] ?? 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([key, value]) => `${key} ${value}`).join(', ');
};
console.log(`rules ${rows.length}: ${tally(rows.map(row => row.final))}`);
console.log(`reasons of no: ${tally(rows.filter(row => row.final === 'no').map(row => row.reason))}`);
console.log(`all, also with an unused result: ${count(row => row.final === 'all' && row.asWrittenAll)}`);
console.log(`all or part with no refused statement at all: ${count(row => ['all', 'part'].includes(row.final) && row.refusedStatements === 0)}`);

const cell = text => String(text ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const lines = [
  '# Which rules of eslint-plugin-unicorn 81.0.2 a generated declaration file can enforce',
  '',
  'Measured with TypeScript 6.0.3 (`strict`, `es2022`, `dom`) against the real rule, run with type',
  'information. "Caught" counts the statements the real rule reports in the documented examples',
  'whose result is used; "as written" counts them as the docs write them, where a result is often',
  'unused. "Refused" counts allowed statements of the probes that the declaration refuses: each',
  'was sorted by hand as the same fault through a constant (`same`) or an unusual form (`rare`).',
  '',
  `| Answer | Rules |`,
  `| :-- | --: |`,
  `| Everything the rule reports is caught | ${count(row => row.final === 'all')} |`,
  `| A part of it is caught | ${count(row => row.final === 'part')} |`,
  `| Nothing is left once no ordinary code may be refused | ${count(row => row.final === 'none')} |`,
  `| TypeScript reports it already, without a declaration file | ${count(row => row.final === 'compiler')} |`,
  `| Cannot be done with types | ${count(row => row.final === 'no')} |`,
  '',
];
const section = (title, test, head, format) => {
  const part = rows.filter(test);
  lines.push(`## ${title} (${part.length})`, '', head, head.replace(/[^|]+/g, ' :-- '), ...part.map(format), '');
};
const measuredHead = '| Rule | Caught | As written | Strict | Refused (same / rare) | What it catches |';
const measuredRow = row => `| \`${row.name}\` | ${row.caught}${row.byCompiler > 0 ? ` (+${row.byCompiler} tsc)` : ''} | ${row.asWritten} | ${row.strictCaught} | ${row.refusedStatements} (${row.same} / ${row.rare}) | ${cell(row.catches)} |`;
section('Everything the rule reports is caught', row => row.final === 'all', measuredHead, measuredRow);
section('A part is caught', row => row.final === 'part', measuredHead, measuredRow);
section('Nothing is left', row => row.final === 'none', '| Rule | Why |', row => `| \`${row.name}\` | ${cell(row.gaveUp || row.note)} |`);
section('TypeScript reports it already', row => row.final === 'compiler', '| Rule | Limit |', row => `| \`${row.name}\` | ${cell(row.why)} |`);
section('Cannot be done with types', row => row.final === 'no', '| Rule | Reason | What stands in the way |', row => `| \`${row.name}\` | ${row.reason} | ${cell(row.why)} |`);

lines.push('## Ruled out by the hand check', '', 'These rules are measured with their strict declaration, because the wider one refuses ordinary code.', '');
for (const [name, why] of fallbacks) lines.push(`- \`${name}\`: ${why}`);
lines.push('');

// The interplay, measured by together.mjs once final.json exists: run final.mjs again after it.
if (existsSync(`${root}/together.json`)) {
  const differences = read(`${root}/together.json`);
  const of = kind => differences.filter(item => item.kind === kind);
  lines.push(
    '## All declarations at once',
    '',
    'Every number above is measured with one declaration file alone. With all of them in one',
    'program (helper types such as `IsAny` written once), every statement of every probe file',
    `was compiled again. ${differences.length} statements change:`,
    '',
    `- ${of('gained, right').length} are refused in addition, and rightly: another rule of the study reports them.`,
    `- ${of('gained, open').length} are refused in addition although no rule reports them (listed below).`,
    `- ${of('lost catch').length} reported statements are no longer refused: another declaration changes the same method and its signature is taken first (listed below). A generator has to write one signature per method; that is not built.`,
    `- ${of('lost refusal').length} allowed statements are no longer refused.`,
    '',
    '| Rule | File | Statement | Refused by |',
    '| :-- | :-- | :-- | :-- |',
    ...of('gained, open').map(item => `| \`${item.rule}\` | ${item.file} | \`${cell(item.statement)}\` | ${item.by.join(', ')} |`),
    '',
    '| Rule | Lost catch | Displaced by |',
    '| :-- | :-- | :-- |',
    ...of('lost catch').map(item => `| \`${item.rule}\` | \`${cell(item.statement)}\` | ${(item.displacedBy ?? []).join(', ')} |`),
    '',
  );
}
writeFileSync(`${root}/RESULT.md`, `${lines.join('\n')}\n`);

for (const final of ['all', 'part']) {
  console.log(`\n== ${final}`);
  for (const row of rows.filter(item => item.final === final)) {
    console.log(`${row.name.padEnd(42)} caught ${row.caught.padEnd(6)} as written ${row.asWritten.padEnd(6)} strict ${row.strictCaught.padEnd(6)} refused ${row.refusedStatements} (same ${row.same}, rare ${row.rare})`);
  }
}

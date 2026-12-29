// Usage: node note.mjs <absolute path of the note to write>
// Writes the study as one Markdown note: the hand-written parts of note/ (head.md, limits.md,
// tail.md) with the tables from final.json and together.json between them.
import { readFileSync, writeFileSync } from 'node:fs';

const root = import.meta.dirname;
const [target] = process.argv.slice(2);
if (target === undefined || target.startsWith('/') === false) {
  console.error('Usage: node note.mjs <absolute path of the note to write>');
  process.exit(2);
}
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const part = name => readFileSync(`${root}/note/${name}.md`, 'utf8');
const rows = read(`${root}/final.json`);
const differences = read(`${root}/together.json`);

const cell = text => String(text ?? '').replace(/\s*\((bad-used|measured)[^)]*\)/g, '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
// A code span: a statement that holds a backtick needs two as its fence.
const code = text => (text.includes('`') ? `\`\` ${text.replace(/\|/g, '\\|')} \`\`` : `\`${text.replace(/\|/g, '\\|')}\``);
const table = (head, lines) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...lines.map(line => `| ${line.join(' | ')} |`), ''];
const of = final => rows.filter(row => row.final === final);
const tally = values => {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
};

const measured = row => [
  `\`${row.name}\``,
  `${row.caught}${row.byCompiler > 0 ? ` (+${row.byCompiler} tsc)` : ''}`,
  row.asWritten,
  row.strictCaught,
  `${row.refusedStatements} (${row.same} same, ${row.rare} rare)`,
  cell(row.catches),
];
const measuredHead = ['Rule', 'Caught', 'As written', 'Strict', 'Refused', 'What it catches'];

// What each reason of the first pass means.
const reasons = {
  syntax: 'the rule reads how the code is written: an operator, a form, an order',
  scope: 'the rule follows variables: where one is declared, captured or used',
  style: 'the rule reads names, comments, file names or formatting',
  'unused-result': 'the reported call returns nothing that is used, so no place carries a refused type',
  property: 'the rule reports a property read, and a declaration cannot change the type of a property',
  module: 'the rule reads imports and exports',
  'non-ts': 'the rule runs on other files, such as JSON',
  value: 'the deciding value is not in the types',
  'false-positives': 'the types of the reported form and of an allowed form are the same',
  other: 'another reason, named in the row',
};

// The six statements that are refused with all declarations at once although no rule reports
// them, sorted by hand.
const openVerdicts = [
  ['const fake: Pick<Document', '`rare`: a stand-in, see "Stand-ins"'],
  ['const c: number[] = Array.prototype.slice.call(bar)', '`rare`: a borrowed method; the declaration of `prefer-at` alone refuses it too, see "Borrowed methods"'],
  ['Array.prototype.map.call(bytes', '`rare`: a borrowed method, see "Borrowed methods"'],
  ['const copy: Uint8Array = new Uint8Array(parsed)', 'right: `parsed` holds the results of `parseInt(field, 16)` from the line above, which `prefer-number-properties` reports'],
  ["const hex: string = read('hex')", '`same`: `read` is `buffer.toString.bind(buffer)`'],
];
const verdictOf = statement => openVerdicts.find(([start]) => statement.includes(start))?.[1] ?? 'NOT SORTED';
const kind = name => differences.filter(item => item.kind === name);
const fallbacks = rows.filter(row => row.ruledOut);

const lines = [
  part('head'),
  ...table(['Answer', 'Rules'], [
    ['Everything the rule reports is caught', of('all').length],
    ['A part of it is caught', of('part').length],
    ['Nothing is left once no ordinary code may be refused', of('none').length],
    ['TypeScript reports it already, without a declaration file', of('compiler').length],
    ['Types cannot do it', of('no').length],
  ]),
  part('limits'),
  `## Everything the rule reports is caught (${of('all').length})`,
  '',
  ...table(measuredHead, of('all').map(measured)),
  `## A part is caught (${of('part').length})`,
  '',
  ...table(measuredHead, of('part').map(measured)),
  ...fallbacks.map(row => `\`${row.name}\` is measured with its strict declaration: the wider one is ruled out, ${row.ruledOut}.`),
  '',
  `## Nothing is left (${of('none').length})`,
  '',
  'A declaration that refuses nothing the rule allows catches none of the reported statements.',
  '',
  ...table(['Rule', 'Why'], of('none').map(row => [`\`${row.name}\``, cell(row.gaveUp || row.note)])),
  `## TypeScript reports it already (${of('compiler').length})`,
  '',
  ...table(['Rule', 'Limit'], of('compiler').map(row => [`\`${row.name}\``, cell(row.why)])),
  `## Types cannot do it (${of('no').length})`,
  '',
  ...table(['Reason', 'Rules', 'Meaning'], tally(of('no').map(row => row.reason)).map(([reason, count]) => [reason, count, reasons[reason] ?? ''])),
  ...table(['Rule', 'Reason', 'What stands in the way'], of('no').map(row => [`\`${row.name}\``, row.reason, cell(row.why)])),
  '## All declarations at once',
  '',
  'Every number above is measured with one declaration alone; a project holds all of them. The',
  `${of('all').length + of('part').length} declarations compile in one program once helper types such as \`IsAny\` are written once.`,
  'Every statement of every probe file was then compiled against all of them.',
  `${differences.length} statements change:`,
  '',
  ...table(['Change', 'Statements'], [
    ['refused in addition, and rightly: the rule of the refusing declaration reports the statement', kind('gained, right').length],
    ['refused in addition although no rule reports it', kind('gained, open').length],
    ['a reported statement is no longer refused', kind('lost catch').length],
    ['an allowed statement is no longer refused', kind('lost refusal').length],
  ]),
  'The statements refused in addition although no rule reports them:',
  '',
  ...table(['Probe of', 'Statement', 'Rules the error names', 'Sorted as'], kind('gained, open').map(item => [`\`${item.rule}\``, code(item.statement), item.by.map(name => `\`${name}\``).join(', '), verdictOf(item.statement)])),
  `The ${kind('lost catch').length} lost catches, in ${new Set(kind('lost catch').map(item => item.rule)).size} rules: another declaration changes the same method, and its signature is`,
  'taken first. A generator has to write one signature per method. That is neither built nor',
  'measured.',
  '',
  ...table(['Rule', 'Statement no longer refused', 'Displaced by'], kind('lost catch').map(item => [`\`${item.rule}\``, code(item.statement), (item.displacedBy ?? []).map(name => `\`${name}\``).join(', ')])),
  part('tail'),
];
writeFileSync(target, lines.join('\n').replace(/\n{3,}/g, '\n\n'));
console.log(`wrote ${target}: ${lines.join('\n').split('\n').length} lines; unsorted statements: ${kind('gained, open').filter(item => verdictOf(item.statement) === 'NOT SORTED').length}; reasons without a meaning: ${tally(of('no').map(row => row.reason)).filter(([reason]) => reasons[reason] === undefined).length}`);

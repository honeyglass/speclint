import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { it } from 'node:test';
import settings from '../../.claude/settings.json' with { type: 'json' };
import speclint from '../../index.ts';
import manifest from '../../package.json' with { type: 'json' };

const README = `${import.meta.dirname}/../../README.md`;
const BRAND = `${import.meta.dirname}/../../brand`;
const ORDER = [
  'nativetry',
  'tryawait',
  'trycause',
  'promisechain',
  'tryimport',
  'refusalthrow',
  'voidreturn',
  'inlinetype',
  'leadingnot',
  'namedcondition',
  'privatefield',
  'elseblock',
  'commentlines',
  'topcomment',
  'schemafile',
  'jsonparse',
  'errortext',
];
const DIFFERENT = [
  'eqeqeq',
  'no-else-return',
  '@typescript-eslint/ban-ts-comment',
  '@typescript-eslint/consistent-type-assertions',
  '@typescript-eslint/naming-convention',
  '@typescript-eslint/no-floating-promises',
  '@typescript-eslint/no-unnecessary-boolean-literal-compare',
  '@typescript-eslint/no-unnecessary-condition',
  '@typescript-eslint/prefer-nullish-coalescing',
  '@typescript-eslint/restrict-plus-operands',
  '@typescript-eslint/restrict-template-expressions',
  '@typescript-eslint/return-await',
  'unicorn/prefer-switch',
  'jsdoc/no-restricted-syntax',
];

it('links every own rule to its README section', () => {
  const urls = Object.entries(speclint.rules).map(([name, { meta }]) => [name, meta.docs.url]);
  assert.deepEqual(
    urls,
    urls.map(([name]) => [
      name,
      `https://github.com/honeyglass/speclint#honeyglassspeclint${name}`,
    ]),
  );
});

it('names @honeyglass/utils at the commit of the peer', async () => {
  const readme = await readFile(README, 'utf8');
  const lines = readme.matchAll(/"@honeyglass\/utils": "(.+)"/g);
  assert.deepEqual(
    Array.from(lines, ([, source]) => source),
    [manifest.peerDependencies['@honeyglass/utils']],
  );
});

it('shows the Claude Code hook this repository runs', async () => {
  const readme = await readFile(README, 'utf8');
  const shown = /^<summary>Claude Code<\/summary>$.+?^```json$(.+?)^```$/ms
    .exec(readme)?.[1]
    ?.trim();
  assert.equal(shown, JSON.stringify(settings, null, 2));
});

it('folds all code for a coding agent, one entry per tool', async () => {
  const readme = await readFile(README, 'utf8');
  const section = /^##+ Use it with a coding agent$(.+?)^## /ms.exec(readme)?.[1] ?? '';
  assert.deepEqual(section.match(/^<summary>.+$/gm), [
    '<summary>Claude Code</summary>',
    '<summary>Codex</summary>',
    '<summary>Any other agent</summary>',
  ]);
  assert.doesNotMatch(section.replaceAll(/^<details>$.+?^<\/details>$/gms, ''), /^```/m);
});

it('names every rule recommended switches on, in an entry or a list', async () => {
  const readme = await readFile(README, 'utf8');
  const names = readme.matchAll(
    /^(?:<summary>(?:<a name="\w+"><\/a>)?<code>|- \[`)(.+?)(?:`|<\/code>)/gm,
  );
  const named = new Set(Array.from(names, ([, id]) => id));
  const on = speclint.configs.recommended.flatMap(({ rules = {} }) =>
    Object.entries(rules).flatMap(([id, entry]) => (entry === 'off' ? [] : [id])),
  );
  assert.deepEqual(
    on.filter(id => named.has(id) === false),
    [],
  );
});

it('shows every own rule folded under one heading, in a fixed order', async () => {
  const readme = await readFile(README, 'utf8');
  const section = /^### The rules of speclint$(.+?)^#{2,4} /ms.exec(readme)?.[1] ?? '';
  const entries = section.matchAll(
    /^<details(.*)>\n<summary><a name="honeyglassspeclint(\w+)"><\/a><code>@honeyglass\/speclint\/(\w+)<\/code><\/summary>$/gm,
  );
  assert.deepEqual(
    Array.from(entries, ([, open, anchor, name]) => [open, anchor, name]),
    ORDER.map(name => ['', name, name]),
  );
  assert.deepEqual(ORDER.toSorted(), Object.keys(speclint.rules).toSorted());
});

it('says of every rule set differently its default, its setting and the reason', async () => {
  const readme = await readFile(README, 'utf8');
  const section =
    /^### Where `recommended` differs$(.+?)^### The other rules$/ms.exec(readme)?.[1] ?? '';
  // Without an empty line behind the summary GitHub shows the list as plain text.
  const htmlFenceOrItem =
    /^[ \t>]*(?:(?:<|```|~~~).*\n*|(?:[-*+]|\d+[.)])\s(?:\*\*\w+:\*\* (?=\S))?)/gm;
  assert.deepEqual(
    section.split('<details>').map(part => part.match(htmlFenceOrItem) ?? []),
    [
      [],
      ...DIFFERENT.map(id => [
        `<summary><code>${id}</code></summary>\n\n`,
        '- **Default:** ',
        '- **speclint:** ',
        '- **Why:** ',
        '</details>\n\n',
      ]),
    ],
  );
});

it('puts a tile before the title of every section', async () => {
  const readme = await readFile(README, 'utf8');
  const sections = [
    ['file-text', 'What is speclint?'],
    ['terminal', 'Quickstart'],
    ['list-checks', 'The rules'],
    ['plug', 'Compatibility'],
    ['map', 'Roadmap'],
    ['wrench', 'Development'],
    ['scale', 'License'],
  ];
  assert.deepEqual(
    readme.match(/^## .+$/gm),
    sections.map(
      ([tile, title]) =>
        `## <picture><source media="(prefers-color-scheme: dark)" srcset="brand/icons/${tile}-dark.svg"><img src="brand/icons/${tile}.svg" width="24" height="24" alt=""></picture> ${title}`,
    ),
  );
});

it('shows every image of brand/ and no other, with the licence of the icons beside them', async () => {
  const readme = await readFile(README, 'utf8');
  const shown = Array.from(readme.matchAll(/(?:src|srcset)="brand\/(.+?)"/g), ([, path]) => path);
  const files = await readdir(BRAND, { recursive: true });
  assert.deepEqual(
    files.filter(path => /\.svg$|LICENSE$/.test(path)).toSorted(),
    [...shown, 'icons/LICENSE'].toSorted(),
  );
});

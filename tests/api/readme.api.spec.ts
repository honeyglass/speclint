import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { it } from 'node:test';
import settings from '../../.claude/settings.json' with { type: 'json' };
import speclint from '../../index.ts';
import manifest from '../../package.json' with { type: 'json' };

const README = `${import.meta.dirname}/../../README.md`;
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
  const shown = /^### Claude Code$.+?^```json$(.+?)^```$/ms.exec(readme)?.[1]?.trim();
  assert.equal(shown, JSON.stringify(settings, null, 2));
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

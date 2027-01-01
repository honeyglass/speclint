import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { it } from 'node:test';
import settings from '../../.claude/settings.json' with { type: 'json' };
import speclint from '../../index.ts';
import manifest from '../../package.json' with { type: 'json' };

const README = `${import.meta.dirname}/../../README.md`;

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

it('names every rule recommended switches on, in an own section, an entry or a list', async () => {
  const readme = await readFile(README, 'utf8');
  const names = readme.matchAll(
    /^(?:#### `(?=@honeyglass\/speclint\/)|<summary><code>|- \[`)(.+?)(?:`|<\/code>)/gm,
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

it('has a README section for every own rule', async () => {
  const readme = await readFile(README, 'utf8');
  const sections = new Set(Array.from(readme.matchAll(/^#### `(.+)`$/gm), ([, id]) => id));
  const own = Object.keys(speclint.rules).map(name => `${speclint.meta.namespace}/${name}`);
  assert.deepEqual(
    own.filter(id => sections.has(id) === false),
    [],
  );
});

import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { Spec } from '#tester';
import { runSpec } from '#tester';
import { nativetry } from '#try';

const HEAD = `
import { $try, trySync$ } from '@honeyglass/utils/ts';
import { close, isMissing, open, pages, say, work } from './work.ts';`;

const sample = (body: string) => `${HEAD}
export const load = async (paths: string[]) => {
${body}
};`;

const errors = [{ messageId: 'try' }];

const spec = {
  rule: nativetry,
  valid: [
    ...[
      `const { data, error } = await $try(work());\nif (error !== null) throw error;\nreturn data;`,
      `const { data, error } = trySync$(() => open('a'));\nif (error !== null) throw error;\nreturn data;`,
      `return $try(work(), { or: '', expected: isMissing });`,

      `try { await work(); } finally { close(); }`,
      `try { return await work(); } finally { close(); }`,
      `try {\n  const { error } = await $try(work());\n  if (error !== null) throw error;\n} finally {\n  close();\n}`,

      `work.catch(say);\nreturn { try: work, catch: say };`,
    ].map(sample),
    `${HEAD}\nexport function* steps() {\n  try { yield work(); } finally { close(); }\n}`,
  ].map(code => ({ code })),
  invalid: [
    ...[
      `try { await work(); } catch (error) { say(error); }`,
      `try { await work(); } catch (error: unknown) { throw error; }`,
      `try { await work(); } catch ({ message }) { say(message); }`,
      `try { await work(); } catch { say('late'); }`,
      `try { await work(); } catch {}`,
      `try { await work(); } catch (error) { say(error); } finally { close(); }`,
      `try { await work(); } catch {} finally {}`,

      `try { return await work(); } catch { return ''; }`,
      `for (const path of paths) {\n  try { if (open(path)) break; } catch { continue; }\n}`,
      `for (const path of paths) {\n  try { if (path === '') continue; open(path); } catch (error) { say(error); }\n}`,
      `try { for await (const page of pages()) say(page); } catch (error) { say(error); }`,
      `try { using file = open('a');\nsay(file); } catch (error) { say(error); }`,

      `const { data, error } = await $try(async () => {\n  try { return await work(); } catch (failed) { throw failed; }\n});\nif (error !== null) throw error;\nreturn data;`,
      `try { await work(); } catch (error) { try { close(); } finally { say(error); } }`,
      `try { try { await work(); } catch (error) { say(error); } } finally { close(); }`,
    ].map(sample),
    `${HEAD}\ntry { await work(); } catch (error) { say(error); }`,
    `${HEAD}\nexport const load = () => {\n  try { return open('a'); } catch { return undefined; }\n};`,
    `${HEAD}\nexport function* steps() {\n  try { yield work(); } catch (error) { say(error); }\n}`,
    `${HEAD}\nexport async function* steps() {\n  try { yield* pages(); } catch (error) { say(error); }\n}`,
    `${HEAD}\nexport async function* steps() {\n  try { for await (const page of pages()) yield page; } catch (error) { say(error); }\n}`,
  ]
    .map(code => ({ code, errors }))
    .concat({
      code: sample(
        `try { await work(); } catch (error) {\n  try { close(); } catch { say(error); }\n}`,
      ),
      errors: [...errors, ...errors],
    }),
} satisfies Spec;

it('reports a native try block with a catch', () => {
  assert.deepEqual(runSpec('nativetry', spec), []);
});

it('names what to write instead: $try and trySync$ of @honeyglass/utils/ts', () => {
  const failures = runSpec('nativetry', {
    rule: nativetry,
    valid: [],
    invalid: [
      {
        code: sample(`try { await work(); } catch (error) { say(error); }`),
        errors: [
          {
            message: /const { data, error } = await \$try\(.*'@honeyglass\/utils\/ts'.*trySync\$\(/,
          },
        ],
      },
    ],
  });
  assert.deepEqual(failures, []);
});

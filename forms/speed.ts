import type { Linter } from '#core';
import { ESLint } from './eslint.ts';
import { fileUnparsed } from './issues.ts';

type Tree = { cwd: string; files: string[]; config: Linter.Config[] };

export const measureRules = async ({ cwd, files, config }: Tree) => {
  const eslint = new ESLint({
    cwd,
    overrideConfigFile: true,
    overrideConfig: config,
    stats: true,
  });
  const results = await eslint.lintFiles(files);
  const times = new Map<string, number>();
  for (const { filePath, messages, stats } of results) {
    const fatal = messages.find(message => message.fatal);
    if (fatal !== undefined) throw fileUnparsed(filePath, fatal.message);
    for (const { rules = {} } of stats?.times.passes ?? [])
      for (const [rule, { total }] of Object.entries(rules))
        times.set(rule, (times.get(rule) ?? 0) + total);
  }
  return times;
};

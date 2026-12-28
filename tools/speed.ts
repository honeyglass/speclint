import type { Rule, TypedRule } from '#core';
import { measureRules } from '#tester';
import config from '../eslint.config.ts';
import speclint from '../index.ts';

const CEILING_MS = { typed: 1000, untyped: 50 };

const main = async () => {
  const rules: Record<string, Rule.RuleModule | TypedRule> = speclint.rules;
  // Without a rule `recommended` names no file, and ESLint refuses a tree in which it finds none.
  if (Object.keys(rules).length === 0) {
    console.log('No rule to measure.');
    return;
  }
  const times = await measureRules({ cwd: `${import.meta.dirname}/..`, files: ['.'], config });
  for (const [name, rule] of Object.entries(rules)) {
    const ms = times.get(`${speclint.meta.namespace}/${name}`);
    const ceiling = ceilingOf(rule);
    const taken = ms === undefined ? 'did not run' : `${ms.toFixed(1)} ms`;
    console.log(`${name}: ${taken}, ceiling ${ceiling} ms`);
    if (ms === undefined || ms > ceiling) process.exitCode = 1;
  }
};

const ceilingOf = ({ meta }: Rule.RuleModule | TypedRule) => {
  const isTyped = meta?.docs !== undefined && 'requiresTypeChecking' in meta.docs;
  return isTyped ? CEILING_MS.typed : CEILING_MS.untyped;
};

await main();

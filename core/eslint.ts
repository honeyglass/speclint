import type { Rule } from 'eslint';

export type { AST, ESLint, Rule, Scope } from 'eslint';

/** A rule that reads types. ESLint's own type lacks `requiresTypeChecking`, the mark typescript-eslint gives such a rule. */
export type TypedRule = Rule.RuleModule & { meta: { docs: { requiresTypeChecking: true } } };

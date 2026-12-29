import type { Rule, RuleTester } from 'eslint';
export type { AST, ESLint, Linter, Rule, Scope, SourceCode } from 'eslint';
export type ValidTestCase = RuleTester.ValidTestCase;
export type InvalidTestCase = RuleTester.InvalidTestCase;
/** A rule that reads types. ESLint's own type lacks `requiresTypeChecking`, the mark typescript-eslint gives such a rule. */
export type TypedRule = Rule.RuleModule & {
    meta: {
        docs: {
            requiresTypeChecking: true;
        };
    };
};

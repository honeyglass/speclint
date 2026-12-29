import type { InvalidTestCase, RefusalError, Rule, ValidTestCase } from '#core';
export type Spec = {
    rule: Rule.RuleModule;
    typed?: {
        tsconfigRootDir: string;
        filename: string;
    };
    keep?: string[];
    valid: ValidTestCase[];
    invalid: InvalidTestCase[];
};
type Form = 'written' | 'spread' | 'renamed';
export type Failure = {
    form: Form;
    code: string;
    error: RefusalError;
};
export declare const runSpec: (name: string, spec: Spec) => Failure[];
export {};

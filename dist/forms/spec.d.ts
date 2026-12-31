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
export declare class Failure {
    #private;
    readonly form: Form;
    readonly code: string;
    readonly cause: string;
    constructor(form: Form, code: string, error: RefusalError);
    get error(): RefusalError;
}
export declare const runSpec: (name: string, spec: Spec) => Failure[];
export {};

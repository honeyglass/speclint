import type { Linter } from '#core';
type Tree = {
    cwd: string;
    files: string[];
    config: Linter.Config[];
};
export declare const measureRules: ({ cwd, files, config }: Tree) => Promise<Map<string, number>>;
export {};

import { RefusalError } from './utils.ts';

export const typesMissing = (rule: string) =>
  new RefusalError({
    kind: 'fix',
    step: 'read types',
    reason: `the rule ${rule} reads types, and this run has none`,
    next: 'set languageOptions.parserOptions.projectService in the ESLint config',
  });

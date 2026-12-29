import { RefusalError } from "./utils.js";
export const typesMissing = (rule) => new RefusalError({
    kind: 'fix',
    step: 'read types',
    reason: `the rule ${rule} reads types, and this run has none`,
    next: 'set languageOptions.parserOptions.projectService in the ESLint config',
});

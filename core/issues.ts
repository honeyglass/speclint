export const typesMissing = (rule: string) =>
  new Error(
    `The rule ${rule} reads types, and this run has none: set languageOptions.parserOptions.projectService in the ESLint config.`,
  );

export const IMPORTS = new Set(['ImportDeclaration', 'TSImportEqualsDeclaration']);
/**
 * The comments that stand at the top for a tool or as a licence. A project adds its own through
 * the option `allow`; only the person adds one here.
 */
export const ALLOWED = [
    /^#!/,
    // TypeScript reads `@ts-check` from a line comment only, and the pragmas for JSX from a block only.
    // It takes `@ts-expect-error` from both; here only the line comment passes.
    /^\/\/\/?\s*@ts-(check|expect-error)(?=[\s:]|$)/,
    /^\/\/\/\s*<reference\s/,
    /^\/\*[\s*]*@jsx(Frag|ImportSource|Runtime)?\s/,
    /^\/\*!/,
    /@license\b/,
];
export const MAX_TEXT_LINES = 5;

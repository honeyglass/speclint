export const IMPORTS = new Set(['ImportDeclaration', 'TSImportEqualsDeclaration']);
/**
 * The comments that stand at the top for a tool or as a licence. A project adds its own through
 * the option `allow`; only the person adds one here.
 */
export const ALLOWED = [
    /^#!/,
    // TypeScript reads `@ts-check` and `@ts-nocheck` from a line comment only, and the pragmas for JSX
    // from a block only. It takes `@ts-expect-error` from both; here only the line comment passes.
    /^\/\/\/?\s*@ts-(check|nocheck|expect-error)(?=[\s:]|$)/,
    /^\/\/\/\s*<reference\s/,
    /^\/\*[\s*]*@jsx(Frag|ImportSource|Runtime)?\s/,
    /^\/\*!/,
    /@license\b/,
    // ESLint reads these from a block, and only the last one from a line comment too.
    /^\/\*\s*(eslint|eslint-disable|exported|globals?)(\s|\*\/)/,
    /^\/[/*]\s*eslint-disable-next-line(\s|\*\/|$)/,
];
export const MAX_TEXT_LINES = 5;

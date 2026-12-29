/** The nodes a value passes through unchanged. A conditional is not here: it passes its branches, not its test. */
export const PASSING = new Set([
    'AwaitExpression',
    'ChainExpression',
    'LogicalExpression',
    'TSAsExpression',
    'TSNonNullExpression',
    'TSSatisfiesExpression',
    'TSTypeAssertion',
]);
/** The assignments that hand a value on unchanged; `+=` makes a new one. */
export const PASSING_ASSIGNMENTS = new Set(['=', '??=', '||=', '&&=']);
export const TRY_HELPERS = new Set(['$try', 'trySync$']);
export const UTILS_MODULE = '@honeyglass/utils/ts';
export const CODE_ENDING = /\.([cm]?[jt]s|[jt]sx)$/;

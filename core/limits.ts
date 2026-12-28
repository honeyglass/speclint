/** The nodes a value passes through unchanged. A conditional is not here: it passes its branches, not its test. */
export const PASSING = new Set([
  'AwaitExpression',
  'ChainExpression',
  'LogicalExpression',
  'TSAsExpression',
  'TSNonNullExpression',
  'TSSatisfiesExpression',
]);

export const TRY_HELPERS = new Set<unknown>(['$try', 'trySync$']);

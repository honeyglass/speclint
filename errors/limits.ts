/** The classes `refusalthrow` takes where a project sets no option. */
export const CLASSES = ['RefusalError'];

/** The casts that give a value another type; `satisfies` and `!` name none. */
export const CASTS = new Set<string>(['TSAsExpression', 'TSTypeAssertion']);

/** The nodes that hand on one of several values: a conditional, and `??`, `||` and `&&`. */
export const BRANCHES = new Set<string>(['ConditionalExpression', 'LogicalExpression']);

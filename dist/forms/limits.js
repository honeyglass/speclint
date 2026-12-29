// ECMAScript allows no newline after the first six. TypeScript reads the next five as a modifier
// only on the line of what they modify; the modifiers that are no keywords need no entry. Behind a
// dot and a newline it reads `kind instanceof` as a new statement.
export const NO_BREAK_AFTER = new Set([
    'return',
    'throw',
    'break',
    'continue',
    'yield',
    'async',
    'private',
    'protected',
    'public',
    'interface',
    'in',
    '.',
    '?.',
]);
export const NO_BREAK_BEFORE = new Set([
    '=>',
    'as',
    'satisfies',
    '!',
    '?',
    '++',
    '--',
    '<',
    '[',
    '*',
    'is',
]);

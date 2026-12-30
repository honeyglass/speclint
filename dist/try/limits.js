/** The fields of a node where the language takes a name, also one written as a string. */
export const NAME_FIELDS = new Set(['key', 'property', 'imported', 'local', 'exported', 'id']);
/** The fields of a node that hold types and no value, by the syntax tree of typescript-eslint. */
export const TYPE_FIELDS = new Set([
    'typeAnnotation',
    'typeArguments',
    'typeParameters',
    'superTypeArguments',
    'implements',
]);
/**
 * The nodes that hold an expression, by ESTree and typescript-eslint. A name that is read in any other
 * one, as in `import run = $try`, is no use that proves an origin.
 */
export const EXPRESSION_HOLDERS = new Set([
    'AccessorProperty',
    'ArrayExpression',
    'ArrowFunctionExpression',
    'AssignmentExpression',
    'AssignmentPattern',
    'AwaitExpression',
    'BinaryExpression',
    'CallExpression',
    'ClassDeclaration',
    'ClassExpression',
    'ConditionalExpression',
    'DoWhileStatement',
    'ExportDefaultDeclaration',
    'ExpressionStatement',
    'ForInStatement',
    'ForOfStatement',
    'ForStatement',
    'IfStatement',
    'ImportExpression',
    'JSXExpressionContainer',
    'JSXSpreadAttribute',
    'LogicalExpression',
    'MemberExpression',
    'NewExpression',
    'Property',
    'PropertyDefinition',
    'ReturnStatement',
    'SequenceExpression',
    'SpreadElement',
    'SwitchCase',
    'SwitchStatement',
    'TaggedTemplateExpression',
    'TemplateLiteral',
    'ThrowStatement',
    'TSAsExpression',
    'TSInstantiationExpression',
    'TSNonNullExpression',
    'TSSatisfiesExpression',
    'TSTypeAssertion',
    'UnaryExpression',
    'VariableDeclarator',
    'WhileStatement',
    'YieldExpression',
]);

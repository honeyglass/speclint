import type { Ancestor, Rule, ts, TypedRule } from '#core';
import { keyOf, typesOf } from '#core';

type Types = ReturnType<typeof typesOf>;

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Keep an error and its message out of a text.',
      url: 'https://github.com/honeyglass/speclint#honeyglassspeclinterrortext',
      requiresTypeChecking: true,
    },
    messages: {
      text: "'{{value}}' puts an error into a text, which drops its stack and the errors behind it. Say what failed in words of your own, and pass the error on whole as the cause of a new RefusalError from '@honeyglass/utils/ts'.",
    },
    schema: [],
  },
  create: (context): Rule.RuleListener => {
    const types = typesOf(context, 'errortext');
    const reportErrors = (parts: Ancestor[]) => {
      for (const node of parts.flatMap(valuesOf)) {
        if (isErrorText(context, types, node) === false) continue;
        const value = context.sourceCode.getText(node);
        context.report({ node, messageId: 'text', data: { value } });
      }
    };
    return {
      TemplateLiteral: node => {
        // A tag gets each value whole, not as a text.
        if (node.parent.type !== 'TaggedTemplateExpression') reportErrors(node.expressions);
      },
      BinaryExpression: node => {
        if (node.operator === '+') reportErrors([node.left, node.right]);
      },
      AssignmentExpression: node => {
        if (node.operator === '+=') reportErrors([node.right]);
      },
    };
  },
} satisfies TypedRule;

/** The nodes whose value a part of a text can take, such as both sides of `??`. */
const valuesOf = (part: Ancestor): Ancestor[] => {
  if (part.type === 'ChainExpression') return valuesOf(part.expression);
  if (part.type === 'ConditionalExpression')
    return [part.consequent, part.alternate].flatMap(valuesOf);
  if (part.type !== 'LogicalExpression') return [part];
  // The left side of `&&` gets into the text only where it is falsy, which no error is.
  return (part.operator === '&&' ? [part.right] : [part.left, part.right]).flatMap(valuesOf);
};

const isErrorText = (context: Rule.RuleContext, types: Types, node: Ancestor) => {
  const isMessage = node.type === 'MemberExpression' && keyOf(context, node) === 'message';
  const value = isMessage ? node.object : node;
  // An error that renders itself has no other error to pass on.
  return value.type !== 'ThisExpression' && isError(types, types.typeOf(value));
};

const isError = (types: Types, type: ts.Type): boolean => {
  const { checker } = types;
  const known = checker.getBaseConstraintOfType(type) ?? type;
  if (known.isUnionOrIntersection()) return known.types.some(member => isError(types, member));
  // Only the declaration of a generic class names its base, not a use such as `HttpError<string>`.
  const declared = isReference(known) ? known.target : known;
  if (declared.isClassOrInterface() === false) return false;
  return (
    isBuiltinError(types, declared) ||
    checker.getBaseTypes(declared).some(base => isError(types, base))
  );
};

const isReference = (type: ts.Type): type is ts.TypeReference => 'target' in type;

// A project may have a class `Error` of its own, which has no stack to lose.
const isBuiltinError = ({ program }: Types, { symbol }: ts.Type) =>
  symbol.getName() === 'Error' &&
  symbol
    .getDeclarations()
    ?.some(declaration => program.isSourceFileDefaultLibrary(declaration.getSourceFile())) === true;

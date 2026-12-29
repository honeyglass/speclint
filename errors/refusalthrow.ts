import type { Ancestor, Rule, TypedRule, Types } from '#core';
import {
  caughtErrorsOf,
  declaredOf,
  errorsOf,
  initOf,
  isTryCall,
  originalName,
  originalNode,
  ts,
  typesOf,
  variableOf,
} from '#core';
import { CASTS, CLASSES } from './limits.ts';

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Throw only a RefusalError, or throw a caught error again.',
      url: 'https://github.com/honeyglass/speclint#honeyglassspeclintrefusalthrow',
      requiresTypeChecking: true,
    },
    messages: {
      refusal:
        "This 'throw' takes no value typed as a RefusalError and no error the code caught, so it does not say what kind of failure this is and who acts next. Write throw new RefusalError({ kind, step, reason, next }) with RefusalError from '@honeyglass/utils/ts', or throw the caught error again as it is.",
      classes:
        "This 'throw' takes no value typed as a class the option 'classes' of this rule names, and no error the code caught, so its reader cannot tell what kind of failure this is. Throw a new error of one of these classes instead: {{classes}}. Or throw the caught error again as it is.",
    },
    schema: [
      {
        type: 'object',
        properties: {
          classes: {
            type: 'array',
            items: { type: 'string', minLength: 1 },
            minItems: 1,
            description:
              "the names of the classes a 'throw' may take, in place of RefusalError, such as 'HttpError'",
          },
        },
        required: ['classes'],
        additionalProperties: false,
      },
    ],
  },
  create: (context): Rule.RuleListener => {
    const types = typesOf(context, 'refusalthrow');
    const option: unknown = context.options[0];
    const messageId = isOption(option) ? 'classes' : 'refusal';
    const classes = isOption(option) ? option.classes : CLASSES;
    const caught = new Set<Ancestor>();
    const thrown: Ancestor[] = [];
    const isNamed = (callee: Ancestor) => {
      const name = originalName(context, callee);
      return classes.some(allowed => allowed === name);
    };
    const isTyped = (node: Ancestor) => isOneOf(types, classes, types.typeOf(node));
    const isKnown = (node: Ancestor) =>
      caught.has(node) ||
      (node.type === 'NewExpression' && (isNamed(node.callee) || isTyped(node)));
    const isAllowed = (node: Ancestor) =>
      isTyped(node) ||
      isEach(
        valuesOf(context, node, () => false),
        isKnown,
      );
    // A cast or an annotation states the type of the `throw`. Behind it only a `new` still shows its
    // class at the place itself.
    const isLast = (node: Ancestor) => isTyped(node) || statesType(context, node);
    return {
      CallExpression: node => {
        if (isTryCall(context, node) === false) return;
        for (const error of errorsOf(context, node)) caught.add(error);
      },
      CatchClause: node => {
        for (const error of caughtErrorsOf(context, node)) caught.add(error);
      },
      ThrowStatement: ({ argument }) => {
        thrown.push(argument);
      },
      // A `throw` can stand above the `$try` call whose error it takes, such as in a function.
      'Program:exit': () => {
        for (const node of thrown) {
          if (isEach(valuesOf(context, node, isLast), isAllowed)) continue;
          context.report({ node, messageId, data: { classes: classes.join(', ') } });
        }
      },
    };
  },
} satisfies TypedRule;

// The key is enough here: ESLint has checked the option against `schema` before.
const isOption = (option: unknown): option is { classes: string[] } =>
  typeof option === 'object' && option !== null && 'classes' in option;

/** The nodes whose value a `throw` can take, past a cast, a branch and a `const`, up to each `isLast`. */
const valuesOf = (
  context: Rule.RuleContext,
  thrown: Ancestor,
  isLast: (node: Ancestor) => boolean,
) => {
  const nodes = new Set([thrown]);
  const values: Ancestor[] = [];
  for (const node of nodes) {
    const passed = isLast(node) ? [] : passedBy(context, node);
    if (passed.length === 0) values.push(node);
    for (const value of passed) nodes.add(value);
  }
  return values;
};

// A `const` that only leads back to itself has no value.
const isEach = (values: Ancestor[], isAllowed: (node: Ancestor) => boolean) =>
  values.length > 0 && values.every(isAllowed);

const passedBy = (context: Rule.RuleContext, node: Ancestor): Ancestor[] => {
  if (node.type === 'ConditionalExpression') return [node.consequent, node.alternate];
  if (node.type === 'LogicalExpression') return [node.left, node.right];
  if (node.type === 'Identifier') {
    // Without a value, or in a circle such as `const a = b, b = a`, a name is its own original.
    const init = originalNode(context, node) === node ? undefined : initOf(context, node);
    return init === null || init === undefined ? [] : [init];
  }
  // Every kind of cast, and `?.`. The `expression` of an arrow function is a boolean.
  return 'expression' in node && typeof node.expression === 'object' ? [node.expression] : [];
};

const statesType = (context: Rule.RuleContext, node: Ancestor) => {
  if (CASTS.has(node.type)) return true;
  if (node.type !== 'Identifier') return false;
  const name: unknown = variableOf(context, node)?.defs[0]?.name;
  if (typeof name !== 'object' || name === null) return false;
  return 'typeAnnotation' in name && name.typeAnnotation !== undefined;
};

const isOneOf = (types: Types, classes: string[], type: ts.Type): boolean => {
  const known = types.checker.getBaseConstraintOfType(type) ?? type;
  // A function that answers `never` throws by itself. `null!` has that type too, and is believed.
  if ((known.flags & ts.TypeFlags.Never) !== 0) return true;
  if (known.isUnion()) return known.types.every(member => isOneOf(types, classes, member));
  if (known.isIntersection()) return known.types.some(member => isOneOf(types, classes, member));
  const declared = declaredOf(types, known);
  if (declared === undefined) return false;
  return (
    // `getName` answers `default` for the class of an `export default`.
    classes.includes(types.checker.symbolToString(declared.symbol)) ||
    types.checker.getBaseTypes(declared).some(base => isOneOf(types, classes, base))
  );
};

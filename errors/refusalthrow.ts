import type { Ancestor, Rule, TypedRule, Types } from '#core';
import {
  caughtErrorsOf,
  declaredOf,
  errorsOf,
  isTryCall,
  originalName,
  originalNode,
  ts,
  typesOf,
} from '#core';
import { CLASSES } from './limits.ts';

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
        "This 'throw' takes no new RefusalError and no error the code caught, so it does not say what kind of failure this is and who acts next. Write throw new RefusalError({ kind, step, reason, next }) with RefusalError from '@honeyglass/utils/ts', or throw the caught error again as it is.",
      classes:
        "This 'throw' takes no new error of a class the option 'classes' of this rule names, and no error the code caught, so its reader cannot tell what kind of failure this is. Throw a new error of one of these classes instead: {{classes}}. Or throw the caught error again as it is.",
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
    const isAllowed = (node: Ancestor) => {
      if (caught.has(node)) return true;
      if (node.type === 'NewExpression' && isNamed(node.callee)) return true;
      return isMade(context, node) && isOneOf(types, classes, types.typeOf(node));
    };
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
          const values = valuesOf(context, node);
          // A `const` that only leads back to itself has no value.
          if (values.length > 0 && values.every(isAllowed)) continue;
          context.report({ node, messageId, data: { classes: classes.join(', ') } });
        }
      },
    };
  },
} satisfies TypedRule;

// The key is enough here: ESLint has checked the option against `schema` before.
const isOption = (option: unknown): option is { classes: string[] } =>
  typeof option === 'object' && option !== null && 'classes' in option;

/** The nodes whose value a `throw` can take, past a cast, a branch and a `const`. */
const valuesOf = (context: Rule.RuleContext, thrown: Ancestor) => {
  const nodes = new Set([thrown]);
  const values: Ancestor[] = [];
  for (const node of nodes) {
    const passed = passedBy(context, node);
    if (passed.length === 0) values.push(node);
    for (const value of passed) nodes.add(value);
  }
  return values;
};

const passedBy = (context: Rule.RuleContext, node: Ancestor): Ancestor[] => {
  if (node.type === 'ConditionalExpression') return [node.consequent, node.alternate];
  if (node.type === 'LogicalExpression') return [node.left, node.right];
  if (node.type === 'Identifier') {
    const original = originalNode(context, node);
    return original === node ? [] : [original];
  }
  // Every kind of cast, and `?.`. The `expression` of an arrow function is a boolean.
  return 'expression' in node && typeof node.expression === 'object' ? [node.expression] : [];
};

/** Whether a call or a `new` makes the value: only of such a value the type decides. */
const isMade = (context: Rule.RuleContext, node: Ancestor) => {
  const made = node.type === 'AwaitExpression' ? originalNode(context, node.argument) : node;
  return made.type === 'CallExpression' || made.type === 'NewExpression';
};

const isOneOf = (types: Types, classes: string[], type: ts.Type): boolean => {
  const known = types.checker.getBaseConstraintOfType(type) ?? type;
  // A function that answers `never` throws by itself, so this `throw` takes no value.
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

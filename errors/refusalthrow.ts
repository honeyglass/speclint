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
    const isAllowed = ({ node, hasFallback }: Thrown, passed: Thrown[]) => {
      if (caught.has(node)) return true;
      if (node.type === 'NewExpression' && isNamed(node.callee)) return true;
      const own = types.typeOf(node);
      const type = hasFallback ? types.checker.getNonNullableType(own) : own;
      return hasOwnType(types, type, passed) && isOneOf(types, classes, type);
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
          if (isEachAllowed(context, node, isAllowed)) continue;
          context.report({ node, messageId, data: { classes: classes.join(', ') } });
        }
      },
    };
  },
} satisfies TypedRule;

// The key is enough here: ESLint has checked the option against `schema` before.
const isOption = (option: unknown): option is { classes: string[] } =>
  typeof option === 'object' && option !== null && 'classes' in option;

/** A node whose value a `throw` can take, and whether `??` or `||` takes another one for its `null`. */
type Thrown = { node: Ancestor; hasFallback: boolean };

/** Whether a `throw` takes allowed values alone, each looked for past a branch, a cast and a `const`. */
const isEachAllowed = (
  context: Rule.RuleContext,
  thrown: Ancestor,
  isAllowed: (value: Thrown, passed: Thrown[]) => boolean,
) => {
  const values = new Map([[thrown, false]]);
  let hasAllowed = false;
  for (const [node, hasFallback] of values) {
    const passed = passedBy(context, { node, hasFallback });
    if (isAllowed({ node, hasFallback }, passed)) {
      hasAllowed = true;
      continue;
    }
    if (passed.length === 0) return false;
    for (const value of passed) values.set(value.node, value.hasFallback);
  }
  // A `const` that only leads back to itself has no value.
  return hasAllowed;
};

// The type of a branch can hide a side, and a `const` takes that type over: where `HttpError` adds
// no member to `Error`, TypeScript types `isLate ? new HttpError() : new Error()` as an `HttpError`.
const hasOwnType = (types: Types, type: ts.Type, passed: Thrown[]) =>
  passed.length === 0 ||
  (passed.length === 1 && passed.every(({ node }) => types.typeOf(node) !== type));

const passedBy = (context: Rule.RuleContext, { node, hasFallback }: Thrown): Thrown[] => {
  if (node.type === 'ConditionalExpression')
    return [node.consequent, node.alternate].map(side => ({ node: side, hasFallback }));
  if (node.type === 'LogicalExpression')
    return [
      { node: node.left, hasFallback: hasFallback || node.operator !== '&&' },
      { node: node.right, hasFallback },
    ];
  if (node.type === 'Identifier') {
    const original = originalNode(context, node);
    return original === node ? [] : [{ node: original, hasFallback: false }];
  }
  // Every kind of cast, and `?.`. The `expression` of an arrow function is a boolean.
  if ('expression' in node === false || typeof node.expression !== 'object') return [];
  return [{ node: node.expression, hasFallback }];
};

const isOneOf = (types: Types, classes: string[], type: ts.Type): boolean => {
  const known = types.checker.getBaseConstraintOfType(type) ?? type;
  // No value has the type `never`: a function that answers it throws by itself.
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

import type { Ancestor, Rule, TypedRule, Types } from '#core';
import {
  declaredOf,
  errorSourcesOf,
  initOf,
  isTryCall,
  originalName,
  originalNode,
  readsOf,
  ts,
  typesOf,
} from '#core';
import { annotationOf, assignedTo, rethrownOf } from './caught.ts';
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
        "This 'throw' takes no value typed as a RefusalError and no error the code caught, so it does not say what kind of failure this is and who acts next. Write throw new RefusalError({ kind, step, reason, next }) with RefusalError from '@honeyglass/utils/ts', or throw the caught error again as it is, with no cast.",
      classes:
        "This 'throw' takes no value typed as a class the option 'classes' of this rule names, and no error the code caught, so its reader cannot tell what kind of failure this is. Throw a new error of one of these classes instead: {{classes}}. Or throw the caught error again as it is, with no cast.",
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
    const errors: Ancestor[] = [];
    const thrown: Ancestor[] = [];
    return {
      CallExpression: node => {
        if (isTryCall(context, node)) errors.push(...errorSourcesOf(context, node));
      },
      CatchClause: ({ param }) => {
        if (param !== null) errors.push(...readsOf(context, param));
      },
      ThrowStatement: ({ argument }) => {
        thrown.push(argument);
      },
      // A `throw` can stand above the `$try` call whose error it takes, such as in a function.
      'Program:exit': () => {
        const caught = rethrownOf(context, errors);
        const isAllowed = (value: Value) =>
          caught.has(value.node) || isNamed(context, value) || isFit(types, value);
        for (const node of thrown) {
          const values = valuesOf(context, types, { node, part: 'whole', classes });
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

/** What an operator hands on of its left side: `??` no `null` and `undefined`, `||` nothing falsy. */
type Part = 'whole' | 'present' | 'truthy';

/** A value a `throw` can take, and the classes it may have: none where only a caught error may stand. */
type Value = { node: Ancestor; part: Part; classes: string[] };

/** The values a `throw` can take, past each branch and each name that shows what it holds. */
const valuesOf = (context: Rule.RuleContext, types: Types, thrown: Value) => {
  const queue = [thrown];
  const seen = new Map<Ancestor, Set<string>>();
  const values: Value[] = [];
  for (const value of queue) {
    const { node, part, classes } = value;
    const asked = seen.get(node) ?? new Set<string>();
    const question = `${part} ${classes.length}`;
    if (asked.has(question)) continue;
    seen.set(node, asked.add(question));
    const passed = passedBy(context, types, value);
    if (passed.length === 0) values.push(value);
    queue.push(...passed);
  }
  return values;
};

const passedBy = (context: Rule.RuleContext, types: Types, value: Value): Value[] => {
  const { node, part } = value;
  if (CASTS.has(node.type)) return [];
  if (node.type === 'Identifier') return passedByName(context, types, value, node);
  if (node.type === 'LogicalExpression') return passedByLogical(types, value, node);
  if (node.type === 'ConditionalExpression')
    return [node.consequent, node.alternate].map(side => ({ ...value, node: side }));
  // `!`, `satisfies` and `?.`. The `expression` of an arrow function is a boolean.
  if ('expression' in node === false || typeof node.expression !== 'object') return [];
  const kind: string = node.type;
  if (kind !== 'TSNonNullExpression') return [{ ...value, node: node.expression }];
  // `null!` hands on nothing, and its type `never` fits no class.
  if (isNever(types, types.typeOf(node))) return [];
  return [{ ...value, node: node.expression, part: withoutNull(part) }];
};

const withoutNull = (part: Part) => (part === 'truthy' ? 'truthy' : 'present');

type Logical = Extract<Ancestor, { type: 'LogicalExpression' }>;

const passedByLogical = (
  types: Types,
  value: Value,
  { operator, left, right }: Logical,
): Value[] => {
  const last = { ...value, node: right };
  if (operator === '??') return [{ ...value, node: left, part: withoutNull(value.part) }, last];
  if (operator === '||') return [{ ...value, node: left, part: 'truthy' }, last];
  // A left side that is always truthy leaves no trace in the type of an `&&`.
  return isFit(types, value) ? [last] : [{ ...value, node: left }, last];
};

type Name = Extract<Ancestor, { type: 'Identifier' }>;

const passedByName = (
  context: Rule.RuleContext,
  types: Types,
  value: Value,
  name: Name,
): Value[] => {
  const annotation = annotationOf(context, name);
  if (annotation === 'other') return [];
  if (annotation === 'unknown')
    return isFit(types, value)
      ? []
      : assignedTo(context, name).map(node => ({ ...value, node, classes: [] }));
  // Without a value, or in a circle such as `const a = b, b = a`, a name is its own original.
  const init = originalNode(context, name) === name ? undefined : initOf(context, name);
  if (init === null || init === undefined) return [];
  // A check such as `if (failure !== null)` shows as another type than the one of the value.
  const isNarrowed = types.typeOf(name) !== types.typeOf(init);
  return isNarrowed && isFit(types, value) ? [] : [{ ...value, node: init }];
};

const isNamed = (context: Rule.RuleContext, { node, classes }: Value) => {
  if (node.type !== 'NewExpression') return false;
  const name = originalName(context, node.callee);
  return classes.some(allowed => allowed === name);
};

const isFit = (types: Types, { node, part, classes }: Value) =>
  isOneOf(types, classes, types.typeOf(node), part);

const isOneOf = (types: Types, classes: string[], type: ts.Type, part: Part): boolean => {
  const members = membersOf(types, type).filter(member => isNever(types, member) === false);
  return (
    members.length > 0 &&
    members.every(member => isLeftOut(types, member, part) || isInstance(types, classes, member))
  );
};

const membersOf = (types: Types, type: ts.Type): ts.Type[] => {
  const known = types.checker.getBaseConstraintOfType(type) ?? type;
  return known.isUnion() ? known.types.flatMap(member => membersOf(types, member)) : [known];
};

const isInstance = (types: Types, classes: string[], type: ts.Type): boolean => {
  if (type.isIntersection())
    return type.types.some(member => isOneOf(types, classes, member, 'whole'));
  const declared = declaredOf(types, type);
  if (declared === undefined) return false;
  return (
    // `getName` answers `default` for the class of an `export default`.
    classes.includes(types.checker.symbolToString(declared.symbol)) ||
    types.checker.getBaseTypes(declared).some(base => isInstance(types, classes, base))
  );
};

const NULLISH = ts.TypeFlags.Null | ts.TypeFlags.Undefined | ts.TypeFlags.Void;

const isLeftOut = (types: Types, type: ts.Type, part: Part) => {
  if (part === 'whole') return false;
  if ((type.flags & NULLISH) !== 0) return true;
  return part === 'truthy' && isFalsy(types, type);
};

const isFalsy = ({ checker }: Types, type: ts.Type) => {
  if (type.isLiteral() === false) return checker.typeToString(type) === 'false';
  return typeof type.value === 'object' ? type.value.base10Value === '0' : !type.value;
};

// `RefusalError & { tag: 'a' } & { tag: 'b' }` keeps the flag of an intersection, and only its text
// says that TypeScript reduces it to `never`.
const isNever = ({ checker }: Types, type: ts.Type) =>
  (type.flags & ts.TypeFlags.Never) !== 0 ||
  (type.isIntersection() && checker.typeToString(type) === 'never');

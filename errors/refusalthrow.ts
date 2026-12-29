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
  variableOf,
} from '#core';
import { CASTS, CLASSES } from './limits.ts';
import { annotationOf, assignedTo, rethrownOf } from './refusalthrow.caught.ts';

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
        "Nothing shows that this 'throw' takes only a RefusalError or an error the code caught, so it does not say what kind of failure this is and who acts next. Write throw new RefusalError({ kind, step, reason, next }) with RefusalError from '@honeyglass/utils/ts'. Or throw the caught error again as it is, with no cast on it. Keep it for later in a variable with no annotation, or in one annotated 'unknown' that takes nothing else, not even null; a parameter annotated 'unknown' does not pass. Annotate a 'const' that can hold one of several values, as in const failure: Error, and check it with instanceof before the 'throw'.",
      classes:
        "Nothing shows that this 'throw' takes only an error of a class the option 'classes' of this rule names or an error the code caught, so its reader cannot tell what kind of failure this is. Throw a new error of one of these classes instead: {{classes}}. Or throw the caught error again as it is, with no cast on it. Keep it for later in a variable with no annotation, or in one annotated 'unknown' that takes nothing else, not even null; a parameter annotated 'unknown' does not pass. Annotate a 'const' that can hold one of several values, as in const failure: Error, and check it with instanceof before the 'throw'.",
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
        const isAllowed = (value: Value) => {
          if (isNever(types, types.typeOf(value.node))) return false;
          return caught.has(value.node) || isNamed(context, value) || isFit(types, value);
        };
        const known = new Map<Ancestor, Value[]>();
        for (const node of thrown) {
          const value: Value = { node, part: 'whole', classes, check: 'none' };
          const values = valuesOf(context, types, known, value);
          // A name annotated `unknown` that is only assigned itself has no value.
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

/**
 * What a check such as `if (failure !== null)` says of a value behind a `const`.
 * - `whole`: the value is all the `const` can hold, so its type at the `throw` is the one that counts.
 * - `side`: the value is one side of a branch. TypeScript compares objects by their shape, so it can
 *   type a wrong object as the class, or take it for removed. Only `null` and `undefined` are gone.
 */
type Check = 'none' | 'whole' | 'side';

/** What a value of a `throw` has to be: `classes` is empty where only a caught error may stand. */
type Demand = { part: Part; classes: string[]; check: Check };

type Value = Demand & { node: Ancestor };

/** The values a `throw` can take, past each branch and each name that shows what it holds. */
const valuesOf = (
  context: Rule.RuleContext,
  types: Types,
  known: Map<Ancestor, Value[]>,
  thrown: Value,
) => {
  const queue = [thrown];
  const seen = new Map<Ancestor, Set<string>>();
  const values: Value[] = [];
  for (const value of queue) {
    const { node } = value;
    const asked = seen.get(node) ?? new Set<string>();
    if (asked.has(questionOf(value))) continue;
    seen.set(node, asked.add(questionOf(value)));
    const isAsThrown = questionOf(value) === questionOf(thrown);
    const passed = (isAsThrown && known.get(node)) || passedBy(context, types, value);
    if (passed.length === 0) values.push(value);
    queue.push(...passed);
  }
  // The next `throw` of a name in a chain such as `const last = failure` then walks one step.
  if (thrown.node.type !== 'Identifier') return values;
  const [, behind] = queue;
  const isWalked = behind !== undefined && values.includes(behind) === false;
  if (isWalked && questionOf(behind) === questionOf(thrown)) known.set(behind.node, values);
  return values;
};

const questionOf = ({ part, classes, check }: Demand) => `${part} ${classes.length} ${check}`;

const passedBy = (context: Rule.RuleContext, types: Types, value: Value): Value[] => {
  const { node, part } = value;
  if (CASTS.has(node.type)) return [];
  if (node.type === 'Identifier') return passedByName(context, types, { ...value, node });
  if (node.type === 'LogicalExpression') return passedByLogical(types, value, node);
  if (node.type === 'ConditionalExpression')
    return [node.consequent, node.alternate].map(side => ({ ...sideOf(value), node: side }));
  // `!`, `satisfies` and `?.`. The `expression` of an arrow function is a boolean.
  if ('expression' in node === false || typeof node.expression !== 'object') return [];
  const kind: string = node.type;
  if (kind !== 'TSNonNullExpression') return [{ ...value, node: node.expression }];
  // `null!` hands on nothing, and its type `never` fits no class.
  if (isNever(types, types.typeOf(node))) return [];
  return [{ ...value, node: node.expression, part: withoutNull(part) }];
};

const sideOf = (value: Value): Value =>
  value.check === 'whole' ? { ...value, check: 'side' } : value;

const withoutNull = (part: Part) => (part === 'truthy' ? 'truthy' : 'present');

type Logical = Extract<Ancestor, { type: 'LogicalExpression' }>;

const passedByLogical = (
  types: Types,
  value: Value,
  { operator, left, right }: Logical,
): Value[] => {
  const side = sideOf(value);
  const last = { ...side, node: right };
  if (operator === '??') return [{ ...side, node: left, part: withoutNull(value.part) }, last];
  if (operator === '||') return [{ ...side, node: left, part: 'truthy' }, last];
  // The left side hands on what is falsy, and a left side that is always truthy leaves no trace in
  // the type of an `&&`.
  const isRightAlone = value.check !== 'none' || isFit(types, value);
  return isRightAlone ? [last] : [{ ...value, node: left }, last];
};

type Name = Extract<Ancestor, { type: 'Identifier' }>;

const passedByName = (
  context: Rule.RuleContext,
  types: Types,
  value: Value & { node: Name },
): Value[] => {
  const annotation = annotationOf(context, value.node);
  const after = types.typeOf(value.node);
  if (annotation === 'other' || isNever(types, after)) return [];
  if (annotation === 'unknown') {
    if (isFit(types, value)) return [];
    const demand = { part: value.part, classes: [], check: 'none' as const };
    return assignedTo(context, value.node).map(node => ({ ...demand, node }));
  }
  const init = initOf(context, value.node);
  if (init === null || init === undefined) return [];
  if (isCircle(context, value.node, init)) return [];
  const isChecked = types.typeOf(init) !== after && isFit(types, value);
  return [{ ...value, node: init, check: isChecked ? 'whole' : value.check }];
};

// Such as `const a = b, b = a`. Each circle holds a name that is read before its declaration ends,
// so only such a name costs a walk along the whole chain.
const isCircle = (context: Rule.RuleContext, name: Name, init: Ancestor) => {
  if (init.type !== 'Identifier') return false;
  const declaration = variableOf(context, init)?.defs[0]?.node;
  if (declaration === undefined) return false;
  const { sourceCode } = context;
  const isDeclared = sourceCode.getRange(declaration)[1] <= sourceCode.getRange(init)[0];
  return isDeclared === false && originalNode(context, name) === name;
};

const isNamed = (context: Rule.RuleContext, { node, classes }: Value) => {
  if (node.type !== 'NewExpression') return false;
  const name = originalName(context, node.callee);
  return classes.some(allowed => allowed === name);
};

const isFit = (types: Types, value: Value) => isOneOf(types, types.typeOf(value.node), value);

const isOneOf = (types: Types, type: ts.Type, demand: Demand): boolean => {
  const members = membersOf(types, type).filter(member => isNever(types, member) === false);
  if (demand.check === 'whole') return members.length > 0;
  const isRight = (member: ts.Type) =>
    isLeftOut(types, member, demand) || isInstance(types, demand.classes, member);
  return members.length > 0 && members.every(isRight);
};

const membersOf = (types: Types, type: ts.Type): ts.Type[] => {
  const known = types.checker.getBaseConstraintOfType(type) ?? type;
  return known.isUnion() ? known.types.flatMap(member => membersOf(types, member)) : [known];
};

const isInstance = (types: Types, classes: string[], type: ts.Type): boolean => {
  if (type.isIntersection())
    return type.types.some(member =>
      isOneOf(types, member, { part: 'whole', classes, check: 'none' }),
    );
  const declared = declaredOf(types, type);
  if (declared === undefined) return false;
  return (
    // `getName` answers `default` for the class of an `export default`.
    classes.includes(types.checker.symbolToString(declared.symbol)) ||
    types.checker.getBaseTypes(declared).some(base => isInstance(types, classes, base))
  );
};

const NULLISH = ts.TypeFlags.Null | ts.TypeFlags.Undefined;

const isLeftOut = (types: Types, type: ts.Type, { part, check }: Demand) => {
  // A side typed `void` can hold any value: `() => void` takes a function that returns one.
  const nullish = check === 'side' ? NULLISH : NULLISH | ts.TypeFlags.Void;
  if ((type.flags & nullish) !== 0) return check === 'side' || part !== 'whole';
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

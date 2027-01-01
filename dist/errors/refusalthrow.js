import { declaredOf, errorSourcesOf, initOf, isTryCall, originalName, readsOf, ts, typesOf, } from '#core';
import { BRANCHES, CASTS, CLASSES } from "./limits.js";
import { annotationOf, assignedTo, rethrownOf } from "./refusalthrow.caught.js";
export default {
    meta: {
        type: 'problem',
        docs: {
            description: 'Throw only a RefusalError, or throw a caught error again.',
            url: 'https://github.com/honeyglass/speclint#honeyglassspeclintrefusalthrow',
            requiresTypeChecking: true,
        },
        messages: {
            refusal: "Nothing shows that this 'throw' takes only a RefusalError or an error the code caught, so it does not say what kind of failure this is and who acts next. Write throw new RefusalError({ kind, step, reason, next }) with RefusalError from '@honeyglass/utils/ts'. Or throw the caught error again as it is, with no cast on it. Keep it for later in a variable with no annotation, or in one declared without a value and annotated 'unknown' that takes nothing else, not even null; a parameter annotated 'unknown' does not pass.",
            classes: "Nothing shows that this 'throw' takes only an error of a class the option 'classes' of this rule names or an error the code caught, so its reader cannot tell what kind of failure this is. Throw a new error of one of these classes instead: {{classes}}. Or throw the caught error again as it is, with no cast on it. Keep it for later in a variable with no annotation, or in one declared without a value and annotated 'unknown' that takes nothing else, not even null; a parameter annotated 'unknown' does not pass.",
            branch: "This 'throw' takes one of several values, and the rule looks into no conditional, '??', '||' or '&&'. Write an 'if', and let each 'throw' throw one value, as in if (refusal !== null) throw refusal; throw error;",
            const: "This 'throw' takes a 'const' that holds one of several values, and the rule looks into no conditional, '??', '||' or '&&'. Annotate the 'const' with the type it can hold, as in const failure: Error, and check it with instanceof before the 'throw'. Where TypeScript infers that same type without the annotation, write an 'if' instead, and let each 'throw' throw one value.",
        },
        schema: [
            {
                type: 'object',
                properties: {
                    classes: {
                        type: 'array',
                        items: { type: 'string', minLength: 1 },
                        minItems: 1,
                        description: "the names of the classes a 'throw' may take, in place of RefusalError, such as 'HttpError'",
                    },
                },
                required: ['classes'],
                additionalProperties: false,
            },
        ],
    },
    create: (context) => {
        const types = typesOf(context, 'refusalthrow');
        const option = context.options[0];
        const classes = isOption(option) ? option.classes : CLASSES;
        const refused = isOption(option) ? 'classes' : 'refusal';
        const errors = [];
        const thrown = [];
        return {
            CallExpression: node => {
                if (isTryCall(context, node))
                    errors.push(...errorSourcesOf(context, node));
            },
            CatchClause: ({ param }) => {
                if (param !== null)
                    errors.push(...readsOf(context, param));
            },
            ThrowStatement: ({ argument }) => {
                thrown.push(argument);
            },
            // A `throw` can stand above the `$try` call whose error it takes, such as in a function.
            'Program:exit': () => {
                const allowed = { classes, caught: rethrownOf(context, errors) };
                for (const node of thrown) {
                    const path = pathOf(context, types, node);
                    const branch = branchOf(path);
                    if (branch === undefined && isAllowed(context, types, allowed, path))
                        continue;
                    const messageId = branch ?? refused;
                    context.report({ node, messageId, data: { classes: classes.join(', ') } });
                }
            },
        };
    },
};
// The key is enough here: ESLint has checked the option against `schema` before.
const isOption = (option) => typeof option === 'object' && option !== null && 'classes' in option;
const pathOf = (context, types, node) => {
    const steps = new Set([node]);
    let value = node;
    for (const step of steps) {
        value = step;
        const next = nextOf(context, types, step);
        if (next)
            steps.add(next);
    }
    return { steps: [...steps], value };
};
const nextOf = (context, types, node) => {
    if (CASTS.has(node.type) || isNever(types, types.typeOf(node)))
        return undefined;
    if (node.type === 'Identifier')
        return annotationOf(context, node) === 'none' ? initOf(context, node) : undefined;
    // The `expression` of an arrow function is a boolean.
    return 'expression' in node && typeof node.expression === 'object' ? node.expression : undefined;
};
const branchOf = ({ steps, value }) => {
    if (BRANCHES.has(value.type) === false)
        return undefined;
    return steps.some(({ type }) => type === 'Identifier') ? 'const' : 'branch';
};
// `const a = a!` holds no value, so a check on it shows nothing. A circle of names alone, such as
// `const a = b, b = a`, is `any` to TypeScript, and a check counts as it does on every `any`.
const isCircle = (context, types, { steps, value }) => {
    const next = nextOf(context, types, value);
    const circle = next ? steps.slice(steps.indexOf(next)) : [];
    return circle.some(({ type }) => type !== 'Identifier');
};
const isAllowed = (context, types, { classes, caught }, path) => {
    const { steps, value } = path;
    if (isNever(types, types.typeOf(value)) || isCircle(context, types, path))
        return false;
    if (steps.some(step => isFit(types, classes, step)))
        return true;
    return isNamed(context, classes, value) || isCaught(context, types, caught, path);
};
/** Whether a value is a caught error, or a name annotated `unknown` that is assigned nothing else. */
const isCaught = (context, types, caught, thrown) => {
    // Each node, and whether a `!` stands before it, which takes `null` and `undefined` out.
    const nodes = new Map([[thrown.value, isNonNull(thrown)]]);
    // A name that is only assigned itself holds no error.
    let isFound = false;
    for (const [node, isBehind] of nodes) {
        const path = pathOf(context, types, node);
        const isPresent = isBehind || isNonNull(path);
        if (isNever(types, types.typeOf(path.value)))
            return false;
        const assigned = assignedBy(context, path);
        // The rule looks into no branch, so a `!` around one says nothing of its sides.
        const isNext = isPresent && branchOf(path) === undefined;
        for (const value of assigned) {
            if (nodes.get(value) === false || nodes.get(value) === isNext)
                continue;
            // Set anew, the loop meets a node again that it knew only behind a `!`.
            nodes.delete(value);
            nodes.set(value, isNext);
        }
        if (assigned.length > 0)
            continue;
        if (caught.has(path.value))
            isFound = true;
        else if (isPresent === false || isNullish(types, path) === false)
            return false;
    }
    return isFound;
};
const isNonNull = ({ steps }) => steps.map(({ type }) => type).includes('TSNonNullExpression');
const NULLISH = ts.TypeFlags.Null | ts.TypeFlags.Undefined | ts.TypeFlags.Void;
const isNullish = (types, path) => {
    if (branchOf(path) !== undefined)
        return false;
    const members = path.steps.map(step => membersOf(types, types.typeOf(step)));
    return members.some(some => some.every(({ flags }) => (flags & NULLISH) !== 0));
};
/** What a name annotated `unknown` can take: each value it is assigned, and each side of one. */
const assignedBy = (context, path) => {
    const { value } = path;
    if (value.type === 'Identifier' && annotationOf(context, value) === 'unknown')
        return assignedTo(context, value);
    if (branchOf(path) !== 'branch')
        return [];
    if (value.type === 'ConditionalExpression')
        return [value.consequent, value.alternate];
    return value.type === 'LogicalExpression' ? [value.left, value.right] : [];
};
const isNamed = (context, classes, node) => {
    if (node.type !== 'NewExpression')
        return false;
    const name = originalName(context, node.callee);
    return classes.some(allowed => allowed === name);
};
const isFit = (types, classes, node) => isOneOf(types, classes, types.typeOf(node));
const isOneOf = (types, classes, type) => {
    const members = membersOf(types, type).filter(member => isNever(types, member) === false);
    return members.length > 0 && members.every(member => isInstance(types, classes, member));
};
const membersOf = (types, type) => {
    const known = types.checker.getBaseConstraintOfType(type) ?? type;
    return known.isUnion() ? known.types.flatMap(member => membersOf(types, member)) : [known];
};
const isInstance = (types, classes, type) => {
    if (type.isIntersection())
        return type.types.some(member => isOneOf(types, classes, member));
    const declared = declaredOf(types, type);
    if (declared === undefined)
        return false;
    return (
    // `getName` answers `default` for the class of an `export default`.
    classes.includes(types.checker.symbolToString(declared.symbol)) ||
        types.checker.getBaseTypes(declared).some(base => isInstance(types, classes, base)));
};
// `RefusalError & { tag: 'a' } & { tag: 'b' }` keeps the flag of an intersection, and only its text
// says that TypeScript reduces it to `never`.
const isNever = ({ checker }, type) => (type.flags & ts.TypeFlags.Never) !== 0 ||
    (type.isIntersection() && checker.typeToString(type) === 'never');

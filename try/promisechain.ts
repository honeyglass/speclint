import type { Ancestor, Rule, ts, TypedRule, Types } from '#core';
import { keyOf, typesOf } from '#core';

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Await a promise instead of chaining .then or .catch.',
      url: 'https://github.com/honeyglass/speclint#honeyglassspeclintpromisechain',
      requiresTypeChecking: true,
    },
    messages: {
      then: "This '.then' call hands the result of a promise to a callback, so the next step stands inside a call and not on the next line. Await the promise instead, as in const text = await read(), and go on with the value on the line after it. For an error the code expects, write const { data, error } = await $try(read()) with $try from '@honeyglass/utils/ts'.",
      catch:
        "This '.catch' call handles the error of a promise in a callback, where a bug looks like a failure the code expects. Write const { data, error } = await $try(read()) with $try from '@honeyglass/utils/ts' instead, or await $try(read(), { or, expected }) where a failure has a value of its own. Where the caller must not wait, do that in an async function and start it with void.",
    },
    schema: [],
  },
  create: (context): Rule.RuleListener => {
    const types = typesOf(context, 'promisechain');
    return {
      CallExpression: ({ callee }) => {
        // `await super` is no code, so a class that extends a promise has no other way to call it.
        if (callee.type !== 'MemberExpression' || callee.object.type === 'Super') return;
        const method = keyOf(context, callee);
        if (method !== 'then' && method !== 'catch') return;
        const { object } = callee;
        if (isPromise(types, object, types.typeOf(object)) === false) return;
        context.report({ node: callee.property, messageId: method });
      },
    };
  },
} satisfies TypedRule;

/** The test of `no-floating-promises` for a thenable: the second callback takes the error. */
const isPromise = (types: Types, node: Ancestor, type: ts.Type): boolean => {
  const known = types.checker.getApparentType(type);
  if (known.isUnionOrIntersection())
    return known.types.some(member => isPromise(types, node, member));
  const then = known.getProperty('then');
  if (then === undefined) return false;
  return (
    signaturesOf(types, types.typeOfSymbol(then, node)).some(
      ({ parameters: [done, failed] }) =>
        isCallback(types, node, done) && isCallback(types, node, failed),
    ) || basesOf(types, known).some(base => isPromise(types, node, base))
  );
};

const isCallback = (types: Types, node: Ancestor, parameter: ts.Symbol | undefined) =>
  parameter !== undefined && signaturesOf(types, types.typeOfSymbol(parameter, node)).length > 0;

const signaturesOf = (types: Types, type: ts.Type): readonly ts.Signature[] => {
  const known = types.checker.getApparentType(type);
  if (known.isUnion()) return known.types.flatMap(member => signaturesOf(types, member));
  return known.getCallSignatures();
};

// Only the declaration of a generic class names its base, not a use such as `Task<string>`.
const basesOf = ({ checker }: Types, type: ts.Type) => {
  const symbol = type.getSymbol();
  return symbol === undefined ? [] : (checker.getDeclaredTypeOfSymbol(symbol).getBaseTypes() ?? []);
};

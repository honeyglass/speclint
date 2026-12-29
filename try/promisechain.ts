import type { Rule, TypedRule, Types } from '#core';
import { declaredOf, keyOf, ts, typesOf } from '#core';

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
        if (isPromise(types, types.typeOf(callee.object)) === false) return;
        context.report({ node: callee.property, messageId: method });
      },
    };
  },
} satisfies TypedRule;

/**
 * As `no-floating-promises` tests a thenable with `checkThenables`. That rule does not count the
 * callbacks of a rest parameter, the type `Function`, or a class whose base alone is a thenable.
 */
const isPromise = (types: Types, type: ts.Type): boolean => {
  const known = types.checker.getApparentType(type);
  if (known.isUnionOrIntersection()) return known.types.some(member => isPromise(types, member));
  const then = known.getProperty('then');
  if (then === undefined) return false;
  const bases = declaredOf(types, known)?.getBaseTypes() ?? [];
  return takesTwoCallbacks(types, then) || bases.some(base => isPromise(types, base));
};

const takesTwoCallbacks = (types: Types, then: ts.Symbol) =>
  callsOf(types, typeOfSymbol(types, then)).some(({ parameters }) => {
    const [done, failed] = parameters.flatMap(parameter => argumentsOf(types, parameter));
    return isCallback(types, done) && isCallback(types, failed);
  });

/** The types of the arguments that go into one parameter: several for a rest parameter. */
const argumentsOf = (types: Types, parameter: ts.Symbol): readonly ts.Type[] => {
  const type = typeOfSymbol(types, parameter);
  const list = types.checker.getApparentType(type);
  if (isRest(parameter) === false || isReference(list) === false) return [type];
  const items = types.checker.getTypeArguments(list);
  if (types.checker.isTupleType(list)) return items;
  // An array takes any number of arguments, so its first type stands for the second one too. For
  // `Run extends Done[]` TypeScript adds a second type, the one of `this`.
  const [item] = items;
  return [item, item];
};

const isRest = ({ valueDeclaration }: ts.Symbol) =>
  valueDeclaration !== undefined &&
  ts.isParameter(valueDeclaration) &&
  valueDeclaration.dotDotDotToken !== undefined;

const isReference = (type: ts.Type): type is ts.TypeReference => 'target' in type;

const isCallback = (types: Types, type: ts.Type | undefined): boolean => {
  if (type === undefined) return false;
  const known = types.checker.getApparentType(type);
  if (known.isUnionOrIntersection()) return known.types.some(member => isCallback(types, member));
  return known.getCallSignatures().length > 0 || known.getSymbol()?.getName() === 'Function';
};

const typeOfSymbol = (types: Types, symbol: ts.Symbol) => {
  // The place is a file, since a use of the symbol can narrow the type, such as behind a check for
  // null. The symbol's `valueDeclaration` is no place for each: `then` of a `Readonly<…>` has none.
  const [file] = types.program.getSourceFiles();
  return types.checker.getTypeOfSymbolAtLocation(symbol, file);
};

const callsOf = (types: Types, type: ts.Type): readonly ts.Signature[] => {
  const known = types.checker.getApparentType(type);
  if (known.isUnion()) return known.types.flatMap(member => callsOf(types, member));
  return known.getCallSignatures();
};

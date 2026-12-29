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

/** Starts from the test `no-floating-promises` makes with `checkThenables`. */
const isPromise = (types: Types, type: ts.Type): boolean => {
  const known = types.checker.getApparentType(type);
  if (known.isUnionOrIntersection()) return known.types.some(member => isPromise(types, member));
  if (extendsPromise(types, known)) return true;
  const then = known.getProperty('then');
  if (then === undefined) return false;
  const calls = callsOf(types, typeOfSymbol(types, then));
  if (calls.some(call => takesTwoCallbacks(types, call))) return true;
  // A `then` with a rest list is a builder that takes any number of steps, whatever its base takes.
  if (calls.some(({ parameters }) => parameters.some(isRest))) return false;
  return basesOf(types, known).some(base => isPromise(types, base));
};

const extendsPromise = (types: Types, type: ts.Type): boolean =>
  isBuiltin(types, type, 'Promise') ||
  basesOf(types, type).some(base => extendsPromise(types, base));

const basesOf = (types: Types, type: ts.Type) => declaredOf(types, type)?.getBaseTypes() ?? [];

const takesTwoCallbacks = (types: Types, { parameters: [done, failed] }: ts.Signature) =>
  [done, failed].every(
    parameter => parameter !== undefined && isCallback(types, typeOfSymbol(types, parameter)),
  );

const isRest = ({ valueDeclaration }: ts.Symbol) =>
  valueDeclaration !== undefined &&
  ts.isParameter(valueDeclaration) &&
  valueDeclaration.dotDotDotToken !== undefined;

const isCallback = (types: Types, type: ts.Type): boolean => {
  const known = types.checker.getApparentType(type);
  if (known.isUnionOrIntersection()) return known.types.some(member => isCallback(types, member));
  return known.getCallSignatures().length > 0 || isBuiltin(types, known, 'Function');
};

// A project may have a type of its own with the name of a builtin one.
const isBuiltin = ({ program }: Types, type: ts.Type, name: string) =>
  type.getSymbol()?.getName() === name &&
  type
    .getSymbol()
    ?.getDeclarations()
    ?.some(declaration => program.isSourceFileDefaultLibrary(declaration.getSourceFile())) === true;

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

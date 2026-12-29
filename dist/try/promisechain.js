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
            catch: "This '.catch' call handles the error of a promise in a callback, where a bug looks like a failure the code expects. Write const { data, error } = await $try(read()) with $try from '@honeyglass/utils/ts' instead, or await $try(read(), { or, expected }) where a failure has a value of its own. Where the caller must not wait, do that in an async function and start it with void.",
        },
        schema: [],
    },
    create: (context) => {
        const types = typesOf(context, 'promisechain');
        return {
            CallExpression: ({ callee }) => {
                // `await super` is no code, so a class that extends a promise has no other way to call it.
                if (callee.type !== 'MemberExpression' || callee.object.type === 'Super')
                    return;
                const method = keyOf(context, callee);
                if (method !== 'then' && method !== 'catch')
                    return;
                if (isPromise(types, types.typeOf(callee.object)) === false)
                    return;
                context.report({ node: callee.property, messageId: method });
            },
        };
    },
};
/** Starts from the test `no-floating-promises` makes with `checkThenables`. */
const isPromise = (types, type) => {
    const known = types.checker.getApparentType(type);
    if (known.isUnionOrIntersection())
        return known.types.some(member => isPromise(types, member));
    const then = known.getProperty('then');
    if (then === undefined)
        return false;
    const calls = callsOf(types, typeOfSymbol(types, then));
    if (calls.some(call => takesTwoCallbacks(types, call)))
        return true;
    // A `then` with a rest list is a builder that takes any number of steps, but for a real promise.
    if (calls.some(({ parameters }) => parameters.some(isRest)))
        return extendsPromise(types, known);
    const bases = declaredOf(types, known)?.getBaseTypes() ?? [];
    return bases.some(base => isPromise(types, base));
};
/** As `no-floating-promises` asks it, which takes a class for what its instances are. */
const extendsPromise = (types, type) => {
    const known = types.checker.getApparentType(type);
    // The base of a class on a mixin is an intersection.
    if (known.isIntersection())
        return known.types.some(member => extendsPromise(types, member));
    if (isBuiltin(types, known, 'Promise'))
        return true;
    const symbol = known.getSymbol();
    if (symbol === undefined)
        return false;
    const bases = types.checker.getDeclaredTypeOfSymbol(symbol).getBaseTypes() ?? [];
    return bases.some(base => extendsPromise(types, base));
};
const takesTwoCallbacks = (types, { parameters: [done, failed] }) => [done, failed].every(parameter => parameter !== undefined && isCallback(types, typeOfSymbol(types, parameter)));
const isRest = ({ valueDeclaration }) => valueDeclaration !== undefined &&
    ts.isParameter(valueDeclaration) &&
    valueDeclaration.dotDotDotToken !== undefined;
const isCallback = (types, type) => {
    const known = types.checker.getApparentType(type);
    if (known.isUnionOrIntersection())
        return known.types.some(member => isCallback(types, member));
    return known.getCallSignatures().length > 0 || isBuiltin(types, known, 'Function');
};
// A project may have a type of its own with the name of a builtin one.
const isBuiltin = ({ program }, type, name) => type.getSymbol()?.getName() === name &&
    type
        .getSymbol()
        ?.getDeclarations()
        ?.some(declaration => program.isSourceFileDefaultLibrary(declaration.getSourceFile())) === true;
const typeOfSymbol = (types, symbol) => {
    // The place is a file, since a use of the symbol can narrow the type, such as behind a check for
    // null. The symbol's `valueDeclaration` is no place for each: `then` of a `Readonly<…>` has none.
    const [file] = types.program.getSourceFiles();
    return types.checker.getTypeOfSymbolAtLocation(symbol, file);
};
const callsOf = (types, type) => {
    const known = types.checker.getApparentType(type);
    if (known.isUnion())
        return known.types.flatMap(member => callsOf(types, member));
    return known.getCallSignatures();
};

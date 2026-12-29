import { declaredOf, keyOf, typesOf } from '#core';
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
/** As `no-floating-promises` tests a thenable, but the second callback also has to take the error. */
const isPromise = (types, type) => {
    const known = types.checker.getApparentType(type);
    if (known.isUnionOrIntersection())
        return known.types.some(member => isPromise(types, member));
    const then = known.getProperty('then');
    if (then === undefined)
        return false;
    const bases = declaredOf(types, known)?.getBaseTypes() ?? [];
    return takesError(types, then) || bases.some(base => isPromise(types, base));
};
const takesError = (types, then) => signaturesOf(types, then).some(({ parameters: [done, failed] }) => signaturesOf(types, done).length > 0 &&
    signaturesOf(types, failed).some(({ parameters }) => parameters.length > 0));
const signaturesOf = (types, symbol) => {
    if (symbol === undefined)
        return [];
    // The place is a file, since a use of the symbol can narrow the type, such as behind a check for
    // null. The symbol's `valueDeclaration` is no place for each: `then` of a `Readonly<…>` has none.
    const [file] = types.program.getSourceFiles();
    return callsOf(types, types.checker.getTypeOfSymbolAtLocation(symbol, file));
};
const callsOf = (types, type) => {
    const known = types.checker.getApparentType(type);
    if (known.isUnion())
        return known.types.flatMap(member => callsOf(types, member));
    return known.getCallSignatures();
};

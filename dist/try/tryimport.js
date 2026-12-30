import { isTypeAt, keyOf, originalName, originAt, originOf, originOfMember, TRY_NAMES, typesIn, variableOf, } from '#core';
import { NOT_VARIABLES } from "./limits.js";
export default {
    meta: {
        type: 'problem',
        docs: {
            description: 'Use $try, trySync$ and anyError only for the helpers of @honeyglass/utils/ts.',
            url: 'https://github.com/honeyglass/speclint#honeyglassspeclinttryimport',
        },
        messages: {
            origin: "No import or export of an ES module and no awaited import() proves that '{{name}}' is the helper '{{name}}' of '@honeyglass/utils/ts' here: {{origin}}. A copy misses the fixes of the package, and another value of that name misleads the reader. Import '{{name}}' from '@honeyglass/utils/ts' or from a file that hands it on, or give a value that is no copy another name.",
            unresolved: "'{{name}}' is not the helper '{{name}}' of '@honeyglass/utils/ts' here: {{origin}}. An import of this name from '@honeyglass/utils/ts' gives no helper of the installed package in this file either. Change the project so that this import leads to an installed '@honeyglass/utils' that has the helper, then lint again. For a copy or another value of your own, another name is enough.",
            untyped: "Where '{{name}}' comes from is unknown: this file is linted without types, and only the TypeScript compiler can prove that it is the helper of '@honeyglass/utils/ts'. Lint the file with types: set 'projectService' in the parserOptions of the ESLint config, and include the file in a tsconfig.json.",
        },
        schema: [],
    },
    create: (context) => {
        const types = typesIn(context);
        const report = (node, name, originIn) => {
            const origin = types && originIn(types);
            if (origin?.helper === name)
                return;
            const messageId = origin === undefined ? 'untyped' : messageOf(origin, name);
            context.report({ node, messageId, data: { name, origin: textOf(origin) } });
        };
        const reportMember = (node, holder) => {
            const name = keyOf(context, node);
            if (isReserved(name) === false)
                return;
            report(node, name, types => originOfMember(context, types, { node, holder }));
        };
        return {
            Program: () => {
                const { scopes } = context.sourceCode.scopeManager;
                const defs = scopes.flatMap(scope => scope.variables).flatMap(variable => variable.defs);
                // A class and an enum define their name in two scopes, with one node.
                for (const def of new Map(defs.map(def => [def.name, def])).values()) {
                    const name = namesOf(context, def).find(isReserved);
                    if (name === undefined || isType(types, [def], def.name))
                        continue;
                    report(def.name, name, types => originOf(context, types, def));
                }
                for (const { identifier: node, resolved } of scopes.flatMap(scope => scope.references)) {
                    const isDeclared = resolved !== null && resolved.defs.length > 0;
                    if (isDeclared || node.type !== 'Identifier')
                        continue;
                    if (isReserved(node.name) === false || isType(types, [], node))
                        continue;
                    report(node, node.name, types => originAt(context, types, node));
                }
            },
            MemberExpression: node => {
                reportMember(node, node.object);
            },
            ObjectPattern: node => {
                for (const property of node.properties) {
                    // In `{ $try }` the name is judged where the file declares it.
                    if (property.type === 'Property' && property.shorthand === false)
                        reportMember(property, node);
                }
            },
            ExportNamedDeclaration: ({ source, specifiers }) => {
                for (const node of specifiers) {
                    const { name, def } = handedOn(context, types, node, source != null);
                    if (name === undefined)
                        continue;
                    report(node, name, types => def === undefined
                        ? originAt(context, types, node.exported)
                        : originOf(context, types, def));
                }
            },
            ExportAllDeclaration: node => {
                const { exported } = node;
                const name = exported == null ? undefined : nameOf(exported);
                if (exported == null || isReserved(name) === false)
                    return;
                report(node, name, types => originAt(context, types, exported));
            },
        };
    },
};
const isReserved = (name) => TRY_NAMES.some(helper => helper === name);
/** A type is no value, so it may have any name: one that this file declares, or a global one. */
const isType = (types, defs, node) => {
    if (defs.length > 0)
        return defs.every(({ type }) => NOT_VARIABLES.has(type));
    return types !== undefined && isTypeAt(types, node);
};
/** The name a definition has here, and for an import the one it has in the module. */
const namesOf = (context, { name, type }) => [
    name.name,
    type === 'ImportBinding' ? originalName(context, name) : undefined,
];
/** The helper's name an export uses, and the value of this file that it hands on. */
const handedOn = (context, types, { local, exported }, isFrom) => {
    const [name, localName] = [nameOf(exported), nameOf(local)];
    if (isFrom)
        return { name: [name, localName].find(isReserved) };
    // A name that stays is judged where the file declares it.
    if (name === localName || isReserved(name) === false)
        return {};
    const variable = local.type === 'Identifier' ? variableOf(context, local) : undefined;
    const defs = variable?.defs ?? [];
    if (isType(types, defs, exported))
        return {};
    return { name, def: defs.find(({ type }) => NOT_VARIABLES.has(type) === false) };
};
const messageOf = ({ importable }, name) => importable?.includes(name) === false ? 'unresolved' : 'origin';
const textOf = ({ helper, place } = {}) => {
    if (helper !== undefined)
        return `it is the helper '${helper}' of that package`;
    if (place !== undefined)
        return `it is declared at ${place}`;
    return 'the compiler finds no declaration of it';
};
const nameOf = (node) => node.type === 'Identifier' ? node.name : node.value;

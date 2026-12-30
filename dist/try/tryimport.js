import { isTypeAt, originalName, originAt, originOf, takenName, TRY_NAMES, typesIn, variableOf, } from '#core';
import { NOT_VARIABLES } from "./limits.js";
export default {
    meta: {
        type: 'problem',
        docs: {
            description: 'Use $try, trySync$ and anyError only for the helpers of @honeyglass/utils/ts.',
            url: 'https://github.com/honeyglass/speclint#honeyglassspeclinttryimport',
        },
        messages: {
            origin: "'{{name}}' is not the helper '{{name}}' of '@honeyglass/utils/ts' here: {{origin}}. A copy misses the fixes of the package, and another value of that name misleads the reader. Import '{{name}}' from '@honeyglass/utils/ts' or from a file that hands it on, or give a value that is no copy another name.",
            unresolved: "'{{name}}' does not count as a helper of '@honeyglass/utils/ts' here, since in this file an import from that module gives no '{{name}}' of the installed package: {{origin}}. Either '@honeyglass/utils' is not installed, its version has no '{{name}}', or the package.json of the package this file belongs to does not list it: list and install a version that has it. Or something else takes the module name, such as 'paths' or 'baseUrl' in the tsconfig.json or a 'declare module': remove it. Then lint again.",
            untyped: "'{{name}}' is no direct import from '@honeyglass/utils/ts' here, and this file is linted without types, so the rule cannot see where the value comes from. A copy misses the fixes of the package, and another value of that name misleads the reader. Import '{{name}}' from '@honeyglass/utils/ts' itself in each file that uses it, or give a value that is no copy another name.",
        },
        schema: [],
    },
    create: (context) => {
        const types = typesIn(context);
        const report = (node, name, origin) => {
            if (origin.helper === name)
                return;
            const resolvedId = origin.importable?.includes(name) === false ? 'unresolved' : 'origin';
            const messageId = types === undefined ? 'untyped' : resolvedId;
            context.report({ node, messageId, data: { name, origin: textOf(origin) } });
        };
        return {
            Program: () => {
                const { scopes } = context.sourceCode.scopeManager;
                const defs = scopes.flatMap(scope => scope.variables).flatMap(variable => variable.defs);
                // A class and an enum define their name in two scopes, with one node.
                for (const def of new Map(defs.map(def => [def.name, def])).values()) {
                    const name = [def.name.name, takenName(context, def)].find(isReserved);
                    if (name === undefined || NOT_VARIABLES.has(def.type))
                        continue;
                    report(def.name, name, originOf(context, types, def));
                }
                for (const { identifier: node, resolved } of scopes.flatMap(scope => scope.references)) {
                    const isDeclared = resolved !== null && resolved.defs.length > 0;
                    if (isDeclared || node.type !== 'Identifier')
                        continue;
                    if (isReserved(node.name) === false || isTypeAt(types, node))
                        continue;
                    report(node, node.name, originAt(context, types, node));
                }
            },
            ExportNamedDeclaration: ({ source, specifiers }) => {
                for (const node of specifiers) {
                    const { name, def } = handedOn(context, types, node, source != null);
                    if (name === undefined)
                        continue;
                    const origin = def && originOf(context, types, def);
                    report(node, name, origin ?? originAt(context, types, node.exported));
                }
            },
            ExportAllDeclaration: node => {
                const name = node.exported == null ? undefined : nameOf(node.exported);
                if (node.exported == null || isReserved(name) === false)
                    return;
                report(node, name, originAt(context, types, node.exported));
            },
        };
    },
};
const isReserved = (name) => TRY_NAMES.some(helper => helper === name);
/** The helper's name an export uses, and the definition in this file that it hands on. */
const handedOn = (context, types, { local, exported }, isFrom) => {
    const [name, localName] = [nameOf(exported), nameOf(local)];
    if (isFrom)
        return { name: [name, localName].find(isReserved) };
    const def = local.type === 'Identifier' ? variableOf(context, local)?.defs[0] : undefined;
    // Without types only the direct import passes, so an import that is handed on has no origin.
    if (types === undefined && def?.type === 'ImportBinding')
        return { name: [name, originalName(context, local)].find(isReserved) };
    // A name that stays is judged where the file declares it.
    return { name: name !== localName && isReserved(name) ? name : undefined, def };
};
const textOf = ({ helper, place }) => {
    if (helper !== undefined)
        return `it is the helper '${helper}' of that package`;
    if (place !== undefined)
        return `it is declared at ${place}`;
    return 'the compiler finds no declaration of it';
};
const nameOf = (node) => node.type === 'Identifier' ? node.name : node.value;

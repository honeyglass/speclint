import { endsWithPath, isInFunction, keyOf, originalNode, variableOf } from '#core';
import { PARSE_JSON } from "./limits.js";
export default {
    meta: {
        type: 'problem',
        docs: {
            description: 'Call JSON.parse only in the one helper that checks its value.',
            url: 'https://github.com/honeyglass/speclint#honeyglassspeclintjsonparse',
        },
        messages: {
            parse: "This takes JSON.parse outside the one helper for it: nothing checks the value it answers, so wrong data passes as the type the code expects. Call {{helper}} from '{{file}}' instead, which checks the value against a schema.",
        },
        schema: [
            {
                type: 'object',
                properties: {
                    file: {
                        type: 'string',
                        description: "the helper's path, matched as a suffix of the linted file's path, such as 'core/json.ts'",
                    },
                    helper: { type: 'string', description: "the helper's name, such as 'parseJson'" },
                },
                required: ['file', 'helper'],
                additionalProperties: false,
            },
        ],
    },
    create: (context) => {
        const option = context.options[0];
        const helper = isHelper(option) ? option : undefined;
        const report = (node) => {
            if (helper !== undefined && isInHelper(context, node, helper))
                return;
            context.report({ node, messageId: 'parse', data: helper ?? PARSE_JSON });
        };
        return {
            MemberExpression: node => {
                if (keyOf(context, node) === 'parse' && isJson(context, node.object))
                    report(node);
            },
            VariableDeclarator: ({ id, init }) => {
                const isJsonDestructured = id.type === 'ObjectPattern' && init != null && isJson(context, init);
                if (isJsonDestructured === false)
                    return;
                if (id.properties.some(property => keyOf(context, property) === 'parse'))
                    report(id);
            },
        };
    },
};
// The keys are enough here: ESLint has checked the option against `schema` before.
const isHelper = (option) => typeof option === 'object' && option !== null && 'file' in option && 'helper' in option;
const isInHelper = (context, node, { file, helper }) => endsWithPath(context.filename, file) && isInFunction(context, node, helper);
const isJson = (context, node) => {
    const original = originalNode(context, node);
    if (original.type !== 'Identifier' || original.name !== 'JSON')
        return false;
    // ESLint's types do not know the definition of a type, which leaves the value `JSON` the global.
    const kinds = variableOf(context, original)?.defs.map(def => def.type) ?? [];
    return kinds.every(kind => kind === 'Type');
};

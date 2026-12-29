import { variableOf } from '#core';
import { SCHEMA_FILE, ZOD_MODULE } from "./limits.js";
export default {
    meta: {
        type: 'problem',
        docs: {
            description: "Call Zod only in a '<name>.schema.ts' file.",
            url: 'https://github.com/honeyglass/speclint#honeyglassspeclintschemafile',
        },
        messages: {
            call: "'{{call}}' is a call on Zod outside a schema file: Zod stands only in schema files, so that each schema is found there and written once. A schema file is TypeScript, also beside JavaScript. Move the call into a '<name>.schema.ts' beside this module ('<name>.schema.tsx', '<name>.schema.mts' and '<name>.schema.cts' count too), export the schema or a function that makes the call, and import that here.",
        },
        schema: [],
    },
    create: (context) => ({
        CallExpression: node => {
            if (SCHEMA_FILE.test(context.filename) || isZodCall(context, node) === false)
                return;
            const ancestors = context.sourceCode.getAncestors(node);
            if (ancestors.some(ancestor => isZodCall(context, ancestor)))
                return;
            // The tokens alone, since a chain is often written over several lines.
            const callee = context.sourceCode.getTokens(node.callee).map(({ value }) => value);
            context.report({ node, messageId: 'call', data: { call: callee.join('') } });
        },
    }),
};
const isZodCall = (context, node) => {
    if (node.type !== 'CallExpression')
        return false;
    let callee = node.callee;
    while (callee.type === 'MemberExpression')
        callee = callee.object;
    if (callee.type !== 'Identifier')
        return false;
    const def = variableOf(context, callee)?.defs[0];
    // ESLint's types do not know `import path = require('node:path')`, whose parent has no source.
    if (def?.type !== 'ImportBinding' || def.parent.type !== 'ImportDeclaration')
        return false;
    const { value } = def.parent.source;
    return typeof value === 'string' && ZOD_MODULE.test(value);
};

const PARAMETER = 'TSParameterProperty[accessibility="private"]';
export default {
    meta: {
        type: 'suggestion',
        docs: {
            description: "Write a private field with '#', not with the keyword 'private'.",
            url: 'https://github.com/honeyglass/speclint#honeyglassspeclintprivatefield',
        },
        messages: {
            field: "This field is marked 'private', which only the type checker holds to: in the running program any code can read and write it. Name it {{name}} instead, with no 'private' and no 'declare' before it, and use that name wherever the class reads or writes the field.",
            parameter: "The parameter '{{name}}' declares a field marked 'private', which only the type checker holds to: in the running program any code can read and write it. A name with '#' cannot stand in a parameter list, so declare the field '#{{name}}' in the class, with 'readonly' if the parameter has it. Take 'private' and 'readonly' off the parameter, assign it in the constructor with this.#{{name}} = {{name}}, and use '#{{name}}' wherever the class reads or writes the field.",
        },
        schema: [],
    },
    create: (context) => ({
        PropertyDefinition: node => {
            const { key, computed } = node;
            // The type checker refuses 'private #name' itself.
            if (isPrivate(node) === false || key.type === 'PrivateIdentifier')
                return;
            const isPlain = key.type === 'Identifier' && computed === false;
            const name = isPlain ? `'#${key.name}'` : "with a word that starts with '#'";
            context.report({ node: key, messageId: 'field', data: { name } });
        },
        // The name of a parameter with a default stands one level deeper.
        [`${PARAMETER} > Identifier, ${PARAMETER} > AssignmentPattern > Identifier.left`]: (node) => {
            if (node.type !== 'Identifier')
                return;
            context.report({ node, messageId: 'parameter', data: { name: node.name } });
        },
    }),
};
// ESLint's types do not know `accessibility`, which the TypeScript parser adds.
const isPrivate = (node) => 'accessibility' in node && node.accessibility === 'private';

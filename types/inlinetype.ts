import type { Ancestor, Rule } from '#core';

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description: "Import a type with 'import type', not marked inside the braces.",
      url: 'https://github.com/honeyglass/speclint#honeyglassspeclintinlinetype',
    },
    messages: {
      inline:
        "This import marks '{{name}}' as a type inside its braces, so a reader has to go through the names to see which of them the program loads. Take it out of this import, and import the types of the module on a line of their own: import type { {{types}} } from {{module}}.",
    },
    schema: [],
  },
  create: (context): Rule.RuleListener => ({
    ImportDeclaration: ({ specifiers, source }) => {
      const inline = specifiers.filter(isInlineType);
      const types = inline.map(node => nameOf(context, node)).join(', ');
      const module = context.sourceCode.getText(source);
      for (const node of inline) {
        const name = nameOf(context, node);
        context.report({ node, messageId: 'inline', data: { name, types, module } });
      }
    },
  }),
} satisfies Rule.RuleModule;

// ESLint's types do not know `importKind`, which the TypeScript parser adds.
const isInlineType = (specifier: Ancestor) =>
  'importKind' in specifier && specifier.importKind === 'type';

const nameOf = (context: Rule.RuleContext, specifier: Ancestor) =>
  context.sourceCode
    .getTokens(specifier)
    .slice(1)
    .map(({ value }) => value)
    .join(' ');

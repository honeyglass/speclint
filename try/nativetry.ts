import type { Ancestor, Rule } from '#core';
import { endsWithPath, isInFunction } from '#core';

type Helpers = { file: string; helpers: string[] };

export default {
  meta: {
    type: 'problem',
    docs: {
      description: "Catch an error with $try or trySync$, not with a native 'try' block.",
      url: 'https://github.com/honeyglass/speclint#honeyglassspeclintnativetry',
    },
    messages: {
      try: "This 'try' block handles its error in a 'catch' block, where a bug looks like a failure the code expects. Write const { data, error } = await $try(() => work()) with $try from '@honeyglass/utils/ts' instead and check error on the next line, or await $try(() => work(), { or, expected }) where a failure has a value of its own. In a function that must stay synchronous, write const { data, error } = trySync$(() => work()) with trySync$ from the same module. Return from the function you pass what data holds, and put a return, break, continue or yield of the block after the check.",
    },
    schema: [
      {
        type: 'object',
        properties: {
          file: {
            type: 'string',
            description:
              "the helpers' path, matched as a suffix of the linted file's path, such as 'core/run.ts'",
          },
          helpers: {
            type: 'array',
            items: { type: 'string', minLength: 1 },
            minItems: 1,
            description: "the names of the helpers in that file, such as 'run'",
          },
        },
        required: ['file', 'helpers'],
        additionalProperties: false,
      },
    ],
  },
  create: (context): Rule.RuleListener => {
    const option: unknown = context.options[0];
    return {
      TryStatement: node => {
        if (node.handler == null) return;
        if (isHelpers(option) && isInHelper(context, node, option)) return;
        context.report({ node, messageId: 'try' });
      },
    };
  },
} satisfies Rule.RuleModule;

// The keys are enough here: ESLint has checked the option against `schema` before.
const isHelpers = (option: unknown): option is Helpers =>
  typeof option === 'object' && option !== null && 'file' in option && 'helpers' in option;

const isInHelper = (context: Rule.RuleContext, node: Ancestor, { file, helpers }: Helpers) =>
  endsWithPath(context.filename, file) &&
  helpers.some(helper => isInFunction(context, node, helper));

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
        schema: [],
    },
    create: (context) => ({
        TryStatement: node => {
            if (node.handler == null)
                return;
            context.report({ node, messageId: 'try' });
        },
    }),
};

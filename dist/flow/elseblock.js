export default {
    meta: {
        type: 'suggestion',
        docs: {
            description: "End no 'if' with an 'else' block.",
            url: 'https://github.com/honeyglass/speclint#honeyglassspeclintelseblock',
        },
        messages: {
            else: "This 'if' ends with an 'else' block, which nests code that can stand flat and leaves its condition further up. End every branch above it early, with 'return' or in a loop with 'continue', and write this code below the 'if'. From 3 'else if' on, write a 'switch' instead. Where the branches go on to the same code, move the 'if' into a function of its own that returns.",
        },
        schema: [],
    },
    create: (context) => ({
        IfStatement: ({ alternate }) => {
            if (alternate == null || alternate.type === 'IfStatement')
                return;
            context.report({ node: alternate, messageId: 'else' });
        },
    }),
};

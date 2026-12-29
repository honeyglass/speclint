import { PARTS_TO_NAME } from "./limits.js";
export default {
    meta: {
        type: 'suggestion',
        docs: {
            description: "Name a condition with three or more parts joined by '&&' or '||'.",
            url: 'https://github.com/honeyglass/speclint#honeyglassspeclintnamedcondition',
        },
        messages: {
            unnamed: "This condition joins {{count}} parts with '&&' or '||', so a reader has to work out what they check together. Give it a name that says so: a 'const' above the statement, such as 'const isReady = …', and test that name. Where the condition has to run later or again, as in an 'else if' or a loop, write a function that returns it, and call that here.",
        },
        schema: [],
    },
    create: (context) => {
        const reportUnnamed = ({ test }) => {
            if (test == null)
                return;
            const count = partsOf(test).length;
            if (count < PARTS_TO_NAME)
                return;
            context.report({ node: test, messageId: 'unnamed', data: { count: `${count}` } });
        };
        return {
            IfStatement: reportUnnamed,
            WhileStatement: reportUnnamed,
            DoWhileStatement: reportUnnamed,
            ForStatement: reportUnnamed,
            ConditionalExpression: reportUnnamed,
        };
    },
};
const partsOf = (condition) => {
    if (condition.type === 'UnaryExpression' && condition.operator === '!')
        return partsOf(condition.argument);
    if (condition.type !== 'LogicalExpression' || condition.operator === '??')
        return [condition];
    return [condition.left, condition.right].flatMap(partsOf);
};

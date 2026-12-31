import { causeText, trySync$ } from '@honeyglass/utils/ts';
import { ts } from '#core';
import { Linter, parser, RuleTester } from "./eslint.js";
import { caseFailed } from "./issues.js";
import { renamed } from "./renamed.js";
import { spread } from "./spread.js";
export class Failure {
    form;
    code;
    cause;
    #error;
    constructor(form, code, error) {
        const [cause = ''] = causeText(error.cause).split('\n', 1);
        this.form = form;
        this.code = code;
        this.cause = cause;
        this.#error = error;
    }
    get error() {
        return this.#error;
    }
}
const callDirectly = (_text, method) => {
    method();
};
// Without these, RuleTester hands each case to the `describe` and `it` of the test runner.
class DirectTester extends RuleTester {
    static describe = callDirectly;
    static it = callDirectly;
    static itOnly = callDirectly;
}
export const runSpec = (name, spec) => {
    const tester = new DirectTester({ languageOptions: languageOf(spec) });
    const runs = [
        ...formsOf(spec, spec.valid).map(({ form, test }) => ({
            form,
            test,
            tests: { valid: [test], invalid: [] },
        })),
        ...formsOf(spec, spec.invalid).map(({ form, test }) => ({
            form,
            test,
            tests: { valid: [], invalid: [test] },
        })),
    ];
    return runs.flatMap(({ form, test, tests }) => {
        const { error: cause } = trySync$(() => {
            tester.run(name, spec.rule, tests);
        });
        restoreFile(spec, test.filename);
        return cause === null ? [] : [new Failure(form, test.code, caseFailed({ cause }))];
    });
};
// The project of typescript-eslint keeps the text it parsed last at a path, and every later case
// that reads that file would see the code of this one.
const restoreFile = (spec, filename) => {
    if (spec.typed === undefined || filename === undefined)
        return;
    const text = ts.sys.readFile(filename);
    if (text === undefined)
        return;
    const linter = new Linter({ configType: 'flat', cwd: spec.typed.tsconfigRootDir });
    linter.verify(text, { files: ['**'], languageOptions: languageOf(spec) }, { filename });
};
const languageOf = ({ typed }) => {
    if (typed === undefined)
        return { parser };
    const { tsconfigRootDir, filename } = typed;
    const projectService = { allowDefaultProject: [filename], defaultProject: 'tsconfig.json' };
    return { parser, parserOptions: { projectService, tsconfigRootDir } };
};
const formsOf = ({ typed, keep = [] }, tests) => tests.flatMap(test => {
    const file = typed === undefined
        ? {}
        : { filename: `${typed.tsconfigRootDir}/${test.filename ?? typed.filename}` };
    return codesOf(test.code, keep).map(({ form, code }) => ({
        form,
        test: { ...test, ...file, code },
    }));
});
// A form with the same text as one before it adds no run.
const codesOf = (written, keep) => {
    const codes = [
        { form: 'written', code: written },
        { form: 'spread', code: spread(written) },
        { form: 'renamed', code: renamed(written, keep) },
    ];
    return codes.filter(({ code }, i) => codes.findIndex(other => other.code === code) === i);
};

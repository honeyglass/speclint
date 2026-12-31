import { causeText, trySync$ } from '@honeyglass/utils/ts';
import type { InvalidTestCase, RefusalError, Rule, ValidTestCase } from '#core';
import { ts } from '#core';
import { Linter, parser, RuleTester } from './eslint.ts';
import { caseFailed } from './issues.ts';
import { renamed } from './renamed.ts';
import { spread } from './spread.ts';

export type Spec = {
  rule: Rule.RuleModule;
  typed?: { tsconfigRootDir: string; filename: string };
  keep?: string[];
  valid: ValidTestCase[];
  invalid: InvalidTestCase[];
};

type Form = 'written' | 'spread' | 'renamed';

export class Failure {
  readonly form: Form;
  readonly code: string;
  readonly cause: string;
  readonly #error: RefusalError;

  constructor(form: Form, code: string, error: RefusalError) {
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

const callDirectly = (_text: string, method: () => void) => {
  method();
};

// Without these, RuleTester hands each case to the `describe` and `it` of the test runner.
class DirectTester extends RuleTester {
  static override describe = callDirectly;
  static override it = callDirectly;
  static override itOnly = callDirectly;
}

export const runSpec = (name: string, spec: Spec): Failure[] => {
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
const restoreFile = (spec: Spec, filename: string | undefined) => {
  if (spec.typed === undefined || filename === undefined) return;
  const text = ts.sys.readFile(filename);
  if (text === undefined) return;
  const linter = new Linter({ configType: 'flat', cwd: spec.typed.tsconfigRootDir });
  linter.verify(text, { files: ['**'], languageOptions: languageOf(spec) }, { filename });
};

const languageOf = ({ typed }: Spec) => {
  if (typed === undefined) return { parser };
  const { tsconfigRootDir, filename } = typed;
  const projectService = { allowDefaultProject: [filename], defaultProject: 'tsconfig.json' };
  return { parser, parserOptions: { projectService, tsconfigRootDir } };
};

const formsOf = <Test extends ValidTestCase>({ typed, keep = [] }: Spec, tests: Test[]) =>
  tests.flatMap(test => {
    const file =
      typed === undefined
        ? {}
        : { filename: `${typed.tsconfigRootDir}/${test.filename ?? typed.filename}` };
    return codesOf(test.code, keep).map(({ form, code }) => ({
      form,
      test: { ...test, ...file, code },
    }));
  });

// A form with the same text as one before it adds no run.
const codesOf = (written: string, keep: string[]) => {
  const codes: { form: Form; code: string }[] = [
    { form: 'written', code: written },
    { form: 'spread', code: spread(written) },
    { form: 'renamed', code: renamed(written, keep) },
  ];
  return codes.filter(({ code }, i) => codes.findIndex(other => other.code === code) === i);
};

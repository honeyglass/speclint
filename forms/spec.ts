import type { Rule } from '#core';
import { parser, RuleTester } from './eslint.ts';
import { renamed } from './renamed.ts';
import { spread } from './spread.ts';

export type Spec = {
  rule: Rule.RuleModule;
  typed?: { tsconfigRootDir: string; filename: string };
  keep?: string[];
  valid: RuleTester.ValidTestCase[];
  invalid: RuleTester.InvalidTestCase[];
};

type Form = 'written' | 'spread' | 'renamed';

export type Failure = { form: Form; code: string; error: unknown };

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
      code: test.code,
      tests: { valid: [test], invalid: [] },
    })),
    ...formsOf(spec, spec.invalid).map(({ form, test }) => ({
      form,
      code: test.code,
      tests: { valid: [], invalid: [test] },
    })),
  ];
  return runs.flatMap(({ form, code, tests }) => {
    const { error } = attempt(() => {
      tester.run(name, spec.rule, tests);
    });
    return error === null ? [] : [{ form, code, error }];
  });
};

const languageOf = ({ typed }: Spec) => {
  if (typed === undefined) return { parser };
  const { tsconfigRootDir, filename } = typed;
  const projectService = { allowDefaultProject: [filename], defaultProject: 'tsconfig.json' };
  return { parser, parserOptions: { projectService, tsconfigRootDir } };
};

const formsOf = <Test extends RuleTester.ValidTestCase>(
  { typed, keep = [] }: Spec,
  tests: Test[],
) =>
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

const attempt = (work: () => void) => {
  try {
    work();
    return { data: true, error: null };
  } catch (error) {
    return { data: null, error };
  }
};

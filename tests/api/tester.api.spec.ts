import assert from 'node:assert/strict';
import { it } from 'node:test';
import { RefusalError } from '@honeyglass/utils/ts';
import tseslint from 'typescript-eslint';
import type { Ancestor, Rule, TypedRule } from '#core';
import { originalName, typesOf } from '#resolver';
import type { Spec } from '#tester';
import { measureRules, runSpec } from '#tester';

const ROOT = `${import.meta.dirname}/../..`;

type Matcher = (context: Rule.RuleContext, node: Ancestor) => boolean;

function callsOf(matches: Matcher) {
  return {
    meta: { type: 'problem', messages: { call: 'A call of open.' }, schema: [] },
    create: context => ({
      CallExpression: node => {
        if (matches(context, node.callee)) context.report({ node, messageId: 'call' });
      },
    }),
  } satisfies Rule.RuleModule;
}

function specOf(matches: Matcher, keep: string[] = []) {
  return {
    rule: callsOf(matches),
    keep,
    valid: [{ code: "import { read } from './files.ts';\nread();" }],
    invalid: [
      { code: "import { open } from './files.ts';\nopen();", errors: [{ messageId: 'call' }] },
    ],
  } satisfies Spec;
}

const bySpelling: Matcher = (context, callee) => context.sourceCode.getText(callee) === 'open';

it('answers no failure for a rule that holds in all three forms', () => {
  const spec = specOf((context, callee) => originalName(context, callee) === 'open');
  assert.deepEqual(runSpec('open', spec), []);
});

it('answers the renamed form of a rule that reads the spelling of a name', () => {
  const failures = runSpec('open', specOf(bySpelling));
  assert.deepEqual(
    failures.map(({ form, code }) => ({ form, code })),
    [
      {
        form: 'renamed',
        code: "import { open as openRenamed } from './files.ts';\nopenRenamed();",
      },
    ],
  );
});

it('leaves a name of keep as written', () => {
  assert.deepEqual(runSpec('open', specOf(bySpelling, ['open'])), []);
});

it('answers the spread form of a rule that reads the text between two tokens', () => {
  const failures = runSpec(
    'open',
    specOf((context, callee) => {
      const [call] = context.sourceCode.getAncestors(callee).slice(-1);
      return originalName(context, callee) === 'open' && /\(\)$/.test(textOf(context, call));
    }),
  );
  assert.deepEqual(
    failures.map(({ form }) => form),
    ['spread'],
  );
});

function textOf(context: Rule.RuleContext, node: Ancestor | undefined) {
  return node === undefined ? '' : context.sourceCode.getText(node);
}

it('answers a case that is reported although it is valid, and one that is not although it is invalid', () => {
  const { rule, valid, invalid } = specOf(bySpelling);
  const swapped = {
    rule,
    valid: invalid.map(({ code }) => ({ code })),
    invalid: valid.map(({ code }) => ({ code, errors: [{ messageId: 'call' }] })),
  };
  assert.deepEqual(
    runSpec('open', swapped).map(({ form }) => form),
    ['written', 'spread', 'written', 'spread', 'renamed'],
  );
});

const everything = {
  meta: { type: 'problem', messages: { file: 'A file.' }, schema: [] },
  create: context => ({
    Program: node => {
      context.report({ node, messageId: 'file' });
    },
  }),
} satisfies Rule.RuleModule;

function formsOf(code: string, keep: string[]) {
  const failures = runSpec('everything', {
    rule: everything,
    keep,
    valid: [{ code }],
    invalid: [],
  });
  return Object.fromEntries(failures.map(failure => [failure.form, failure.code]));
}

const RENAMED = [
  {
    name: 'the key of a shorthand property',
    code: 'const kind = 1;\nuse({ kind });',
    renamed: 'const kindRenamed = 1;\nuse({ kind: kindRenamed });',
  },
  {
    name: 'the key of a shorthand property with a default',
    code: 'const { kind = 1 } = given;\nuse(kind);',
    renamed: 'const { kind: kindRenamed = 1 } = given;\nuse(kindRenamed);',
  },
  {
    name: 'the name of an exported declaration',
    code: 'export const open = 1;',
    renamed: 'const openRenamed = 1;\nexport { openRenamed as open };',
  },
  {
    name: 'the name in an export list',
    code: 'const open = 1;\nexport { open };',
    renamed: 'const openRenamed = 1;\nexport { openRenamed as open };',
  },
  {
    name: 'a kept name beside a renamed one in one exported declaration',
    code: 'export const open = 1, read = 2;',
    keep: ['open'],
    renamed: 'const open = 1, readRenamed = 2;\nexport { open, readRenamed as read };',
  },
  {
    name: 'a kept name of an exported declaration',
    code: 'export const open = (path) => path;',
    keep: ['open'],
    renamed: 'export const open = (pathRenamed) => pathRenamed;',
  },
  {
    name: 'a declaration that extends another module',
    code: "declare module 'files' {\n  interface File {}\n}\nconst open = 1;",
    renamed: "declare module 'files' {\n  interface File {}\n}\nconst openRenamed = 1;",
  },
  {
    name: 'the name in an inline type import',
    code: "import { type File } from './files.ts';\nlet file: File;",
    renamed:
      "import { type File as FileRenamed } from './files.ts';\nlet fileRenamed: FileRenamed;",
  },
  {
    name: 'the name in an inline type export',
    code: 'type File = string;\nexport { type File };',
    renamed: 'type FileRenamed = string;\nexport { type FileRenamed as File };',
  },
  {
    name: 'the this parameter',
    code: 'function open(this: Files) {}',
    renamed: 'function openRenamed(this: Files) {}',
  },
  {
    name: 'the members of an enum',
    code: 'enum Kind { Open, Wide = Open }\nuse(Kind.Open);',
    renamed: 'enum KindRenamed { Open, Wide = Open }\nuse(KindRenamed.Open);',
  },
  {
    name: 'a parameter that declares a property',
    code: 'class File { constructor(private path = "", size = 1) { use(path, this.path, size); } }',
    renamed:
      'class FileRenamed { constructor(private path = "", sizeRenamed = 1) { use(path, this.path, sizeRenamed); } }',
  },
  {
    name: 'the members of a namespace',
    code: 'namespace Files { export const open = 1; }\nuse(Files.open);',
    renamed: 'namespace FilesRenamed { export const open = 1; }\nuse(FilesRenamed.open);',
  },
];

for (const { name, code, keep = [], renamed } of RENAMED) {
  it(`keeps in the renamed form ${name}`, () => {
    assert.equal(formsOf(code, keep).renamed, renamed);
  });
}

const SPREAD = [
  {
    name: 'puts a comment on a line of its own between two tokens',
    code: 'open(1)',
    spread: 'open\n/* between */\n(\n/* between */\n1\n/* between */\n)',
  },
  {
    name: 'stays on the line where a newline would end the statement',
    code: 'throw error',
    spread: 'throw /* between */ error',
  },
  {
    name: 'keeps the # of a private name',
    code: 'class File { #path }',
    spread: 'class\n/* between */\nFile\n/* between */\n{\n/* between */\n#path\n/* between */\n}',
  },
  {
    name: 'keeps the comments of the case where they stand',
    code: '#!/usr/bin/env node\n// first\n\nopen // second\n() // last',
    spread: '#!/usr/bin/env node\n// first\n\nopen // second\n(\n/* between */\n) // last',
  },
];

for (const { name, code, spread } of SPREAD) {
  it(`${name} in the spread form`, () => {
    assert.equal(formsOf(code, []).spread, spread);
  });
}

function treesOf(code: string) {
  const trees: string[][] = [];
  const recording = {
    ...everything,
    create: () => {
      const tree: string[] = [];
      trees.push(tree);
      return {
        '*': (node: Ancestor) => {
          tree.push(node.type);
        },
      };
    },
  };
  assert.deepEqual(runSpec('tree', { rule: recording, valid: [{ code }], invalid: [] }), []);
  return trees;
}

const BREAKABLE = [
  'class File { constructor(private readonly path: string) {} }',
  'class File { private path?: string; protected size!: number; public name = "" }',
  'class File extends Base { override open() {} accessor size = 1; override #path = ""; }',
  'class File extends Base { override *open() {} private *read() {} override ["a"]() {} }',
  'class File extends Base { override readonly "a" = 1; static async open() {} get b() {} }',
  'abstract class File { abstract open(): string[] }',
  'type Item<List> = List extends (infer Each)[] ? Each : never;',
  'type Box<in Given, out Made> = { make: (given: Given) => Made };',
  'type Make = abstract new () => File;',
  'function isText(value: unknown): value is string { return typeof value === "string" }',
  'function assertText(value: unknown): asserts value is string {}',
  'declare namespace Files { interface File { path: string } }',
  'declare global { interface File { path: string } }',
  'for (let i = 0; i < 3; i++) { if (i === 1) continue; else break; }',
  'function open() { return path }',
  'function* open() { yield path }',
  'const first = async <Item>(items: Item[]) => items[0]! as Item satisfies Item;',
  '{ using file = open(); }',
  'function open<const Path extends string>(path: Path) {}',
  'const isFile = this.kind instanceof File || this?.kind instanceof File;',
  'const a = open\nread()',
  'const a = open\n!a',
  'let a = open\n++a',
];

for (const code of BREAKABLE) {
  it(`spreads into the same program: ${code}`, () => {
    const [written, spread] = treesOf(code);
    assert.ok(written !== undefined && written.length > 0);
    assert.deepEqual(spread, written);
  });
}

const numbers = {
  meta: {
    type: 'problem',
    docs: { description: 'Reports a number.', requiresTypeChecking: true },
    messages: { number: 'A number.' },
    schema: [],
  },
  create: context => {
    const { checker, typeOf } = typesOf(context, 'numbers');
    return {
      CallExpression: node => {
        for (const argument of node.arguments)
          if (checker.typeToString(typeOf(argument)) === 'number')
            context.report({ node: argument, messageId: 'number' });
      },
    };
  },
} satisfies TypedRule;

const typedCases = {
  valid: [{ code: 'declare const size: string;\nuse(size);' }],
  invalid: [{ code: 'declare const size: number;\nuse(size);', errors: [{ messageId: 'number' }] }],
};

it('gives a typed rule the types of the project the caller names', () => {
  const covered = {
    filename: 'tests/api/tester.api.spec.ts',
    code: 'use(process.pid);',
    errors: [{ messageId: 'number' }],
  };
  const failures = runSpec('numbers', {
    rule: numbers,
    typed: { tsconfigRootDir: ROOT, filename: 'tests/api/sample.ts' },
    valid: typedCases.valid,
    invalid: [...typedCases.invalid, covered],
  });
  assert.deepEqual(failures, []);
});

const LEAKS = [
  {
    name: 'an export of the file it stands in for',
    code: 'export let PASSING = 1;',
    next: "import { PASSING } from '../../core/limits.ts';\nuse(PASSING);",
  },
  {
    name: 'a global name',
    code: 'declare global { var size: number }\nexport {};',
    next: 'use(size);',
  },
];

for (const { name, code, next } of LEAKS) {
  it(`hides from the next typed case ${name}`, () => {
    const failures = runSpec('numbers', {
      rule: numbers,
      typed: { tsconfigRootDir: ROOT, filename: 'tests/api/sample.ts' },
      valid: [
        { filename: 'core/limits.ts', code },
        { filename: 'tests/api/tester.api.spec.ts', code: next },
      ],
      invalid: [],
    });
    assert.deepEqual(failures, []);
  });
}

it('answers a failure that names the rule when a typed rule runs without a project', () => {
  const failures = runSpec('numbers', { rule: numbers, ...typedCases });
  assert.equal(failures.length, 6);
  for (const { error } of failures) assert.match(String(error), /numbers/);
});

it('keeps what the rule tester of ESLint threw as the cause of the error', () => {
  const failures = runSpec('open', specOf(bySpelling));
  assert.equal(failures.length, 1);
  for (const { error } of failures) {
    assert.ok(error instanceof RefusalError);
    assert.deepEqual([error.kind, error.step], ['fix', 'run case']);
    assert.ok(error.cause instanceof assert.AssertionError);
  }
});

it('shows of a failure its form, its code and the first line of the cause, and never the error', () => {
  const thrown = new RefusalError({
    kind: 'bug',
    step: 'run rule',
    reason: 'the rule broke',
    next: 'tell the person',
  });
  const breaking = {
    meta: { type: 'problem', messages: {}, schema: [] },
    create: () => ({
      Program: () => {
        throw thrown;
      },
    }),
  } satisfies Rule.RuleModule;
  const [failure] = runSpec('breaking', {
    rule: breaking,
    valid: [{ code: 'use();' }],
    invalid: [],
  });
  assert.deepEqual(Object.entries(failure ?? {}), [
    ['form', 'written'],
    ['code', 'use();'],
    ['cause', 'RefusalError: Refused (bug) at run rule: the rule broke.'],
  ]);
  assert.equal(failure?.error.cause, thrown);
});

const TREE = { cwd: ROOT, files: ['index.ts', 'plugin/index.ts'] };
const PER_FILE_MS = 5;

const slow = {
  ...everything,
  create: () => ({
    Program: () => {
      const end = performance.now() + PER_FILE_MS;
      while (performance.now() < end) continue;
    },
  }),
};
const plugins = { sample: { rules: { slow, unused: everything } } };

it('measures the milliseconds a rule takes on all files of a tree', async () => {
  const times = await measureRules({
    ...TREE,
    config: [
      {
        files: ['**/*.ts'],
        languageOptions: { parser: tseslint.parser },
        plugins,
        rules: { 'sample/slow': 'error' },
      },
    ],
  });
  assert.deepEqual([...times.keys()], ['sample/slow']);
  assert.ok((times.get('sample/slow') ?? 0) >= 2 * PER_FILE_MS);
});

it('refuses to measure a tree with a file that does not parse', async () => {
  const config = [{ files: ['**/*.ts'], plugins, rules: { 'sample/slow': 'error' as const } }];
  await assert.rejects(
    measureRules({ ...TREE, files: ['tests/api/*.ts'], config }),
    /tests\/api\//,
  );
});

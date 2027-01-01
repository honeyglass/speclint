# The config `layout`

What it will hold: the rules of `~/.claude/rules/ecmascript/layout.md`, with each project's lists
as options.

- Import rules: a feature imports from `#core` and itself; code outside a folder enters through
  its `index.ts`; a platform module and a platform name only in the adapter; a third-party library
  through one file; constants in `limits.ts`, errors in `issues.ts`.
- The door rule (code outside a folder imports only its `index.ts`) was asked for three times, in
  lean-code, lean-code-next and adx; the person called it a general rule on 2026-10-12. It carries
  a message that names the rule and the fix.
- The library rule needs a list per project: each library with the kind of part and the folder it
  enters through, and only the person adds to it. A fixed list of two libraries (Zod, RxJS) lets
  any other library enter through a file of any name.
- The rule `schemafile` of `recommended` (`schema/schemafile.ts`) is the Zod case of the library
  rule today: outside tests and mocks, it lets a call on Zod through only in a schema file, a
  `<name>.schema.ts`, `.schema.tsx` or `.schema.mts`. When this config is built, decide whether
  `schemafile` moves here or the library rule takes its place, so that two rules do not hold the
  same thing. `jsonparse`, the other rule of `schema/`, is about `JSON.parse` and no library: it
  lets it through only in the one helper its option names (without the option, as in `recommended`,
  nowhere), and is no layout rule.
- Two checks need the whole repository, not one file: a folder has its `index.ts`, and a folder
  holds at most 15 jobs. ESLint rules see one file at a time, so these become a command of the
  package or stay a test.
- File rules that wait here:
  - File name of one lowercase word: `check-file/filename-naming-convention` with `'+([a-z0-9])'`
    and `ignoreMiddleExtensions: true` (eslint-plugin-check-file 3.3.2). It also reports
    `List.tsx` and `user-list.component.ts`, so React and Angular need their own setting.
  - The `.ts` ending in a relative import: the selector `:matches(ImportDeclaration,
    ExportNamedDeclaration, ExportAllDeclaration) > Literal.source[value=/^\.{1,2}\u002F(?!.*\.[a-z]+$)/]`,
    or `n/file-extension-in-import` with `'always'`. It holds only where Node resolves the
    imports, not under a bundler or Angular.
- Code that exists and moves in when this is built: a layout test in adx (17 checks on the real
  code, 13 on broken sample trees), an import rule in hairsis whose lists (`MAY_IMPORT`) become
  options, and a check in hairsis that every code file is covered by `tsconfig.json` and by the
  ESLint config.
- Its first target is this repository.

# The config for tests

What it will hold: the rules of `~/.claude/rules/testing.md` a linter can check.

- The kind in the file name: `check-file/filename-naming-convention` with
  `{'**/*.{spec,test}.{ts,mts,tsx}': '+([a-zA-Z0-9.-]).@(api|internals|e2e|throwaway).@(spec|test)'}`.
- The folder of a kind: `check-file/folder-match-with-fex` with `{'*.api.spec.ts': '**/tests/api/**/'}`
  and its siblings.
- No committed throwaway test: `check-file/filename-blocklist`, in CI only, since the file is
  legal during a task.
- An error assertion names a type or a code: the selector
  `CallExpression[callee.property.name=/^(throws|rejects)$/][arguments.length=1]`.
- No ticket id in a test name: a pattern per project, default `#\d+`. A general pattern was right
  in 1 of 11 hits.
- The test runner matters: most repositories use `node:test`, which has no `.each`. The vitest
  plugin's rules stay silent there until `settings.vitest.vitestImports: ['node:test']` is set.
  Never switch on `prefer-each` for `node:test`.
- Candidates from an earlier item: the rules of `eslint-plugin-testing-library` and
  `eslint-plugin-playwright`, for each line of the test rules a lint can decide. Give test folders
  their rules by path, not by file ending.
- It is its own config because four repositories name their tests differently today.

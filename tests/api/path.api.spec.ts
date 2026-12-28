import assert from 'node:assert/strict';
import { it } from 'node:test';
import { endsWithPath } from '#core';

const CASES = [
  { path: 'core/json.ts', suffix: 'core/json.ts', expected: true },
  { path: '/repo/core/json.ts', suffix: 'core/json.ts', expected: true },
  { path: '/repo/core/json.ts', suffix: '/repo/core/json.ts', expected: true },
  { path: 'C:\\repo\\core\\json.ts', suffix: 'core/json.ts', expected: true },
  { path: 'C:/repo/core/json.ts', suffix: 'core/json.ts', expected: true },

  { path: '/repo/xcore/json.ts', suffix: 'core/json.ts', expected: false },
  { path: 'C:\\repo\\xcore\\json.ts', suffix: 'core/json.ts', expected: false },
  { path: '/repo/x\\core/json.ts', suffix: 'core/json.ts', expected: false },
  { path: '/repo/core/json.ts.bak', suffix: 'core/json.ts', expected: false },
  { path: 'json.ts', suffix: 'core/json.ts', expected: false },
  { path: '/repo/core/json.ts', suffix: '', expected: false },
];

for (const { path, suffix, expected } of CASES) {
  it(`answers ${expected ? 'true' : 'false'} for '${path}' and the suffix '${suffix}'`, () => {
    assert.equal(endsWithPath(path, suffix), expected);
  });
}

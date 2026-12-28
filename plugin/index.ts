import type { ESLint, Linter } from '#core';
import { recommendedOf } from './recommended.ts';

const speclint = {
  meta: { name: '@honeyglass/speclint', namespace: '@honeyglass/speclint' },
  rules: {},
  configs: {
    // A getter, since the config registers the plugin that holds it.
    get recommended(): Linter.Config[] {
      return recommendedOf(speclint);
    },
  },
} satisfies ESLint.Plugin;

export default speclint;

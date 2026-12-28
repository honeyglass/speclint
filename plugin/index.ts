import * as comments from '#comments';
import type { ESLint, Linter } from '#core';
import * as errors from '#errors';
import * as flow from '#flow';
import * as schema from '#schema';
import * as tryRules from '#try';
import * as types from '#types';
import { recommendedOf } from './recommended.ts';

const speclint = {
  meta: { name: '@honeyglass/speclint', namespace: '@honeyglass/speclint' },
  rules: { ...comments, ...errors, ...flow, ...schema, ...tryRules, ...types },
  configs: {
    // A getter, since the config registers the plugin that holds it.
    get recommended(): Linter.Config[] {
      return recommendedOf(speclint);
    },
  },
} satisfies ESLint.Plugin;

export default speclint;

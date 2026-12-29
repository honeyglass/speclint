import { defineConfig, globalIgnores, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import speclint from './index.ts';

export default defineConfig([
  includeIgnoreFile(`${import.meta.dirname}/.gitignore`),
  // The study's probe files hold reported code on purpose.
  globalIgnores(['plannings/study-speclint/']),
  speclint.configs.recommended,
  { languageOptions: { globals: globals.node } },
]);

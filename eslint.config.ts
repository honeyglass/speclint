import { defineConfig, globalIgnores, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import speclint from './index.ts';

export default defineConfig([
  includeIgnoreFile(`${import.meta.dirname}/.gitignore`),
  globalIgnores(['dist/']),
  speclint.configs.recommended,
  { languageOptions: { globals: globals.node } },
]);

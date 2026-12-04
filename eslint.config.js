// ESLint for the lab: the recommended rules of ESLint and typescript-eslint everywhere, Playwright's recommended rules
// on the step definitions and the setup project, and Prettier's rules off (Prettier owns the formatting).
import pluginJs from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import { defineConfig } from 'eslint/config';
import pluginPlaywright from 'eslint-plugin-playwright';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    ignores: ['.auth/', '.features-gen/', 'node_modules/', 'playwright-report/', 'test-results/'],
  },
  pluginJs.configs.recommended,
  tseslint.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.node },
    },
    rules: {
      // Playwright fixtures that need no other fixture take an empty object pattern: async ({}, use) => ...
      'no-empty-pattern': ['error', { allowObjectPatternsAsParameters: true }],
    },
  },
  {
    files: ['tests/steps/**/*.ts', 'tests/setup/**/*.ts'],
    extends: [pluginPlaywright.configs['flat/recommended']],
    settings: {
      playwright: {
        globalAliases: { test: ['setup'] },
      },
    },
    rules: {
      // Step definitions call expect() outside a test() block; Playwright-BDD runs them inside one.
      'playwright/no-standalone-expect': 'off',
    },
  },
  eslintConfigPrettier,
);

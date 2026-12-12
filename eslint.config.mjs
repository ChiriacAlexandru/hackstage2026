import tseslint from 'typescript-eslint';
export default tseslint.config(
  { ignores: ['**/node_modules/**', '**/dist/**', '.npm-cache/**', '.local-postgres/**'] },
  {
    files: [
      'backend/src/**/*.ts',
      'backend/test/**/*.ts',
      'backend/scripts/**/*.ts',
      'frontend/src/features/brand/ai-studio/**/*.{ts,tsx}',
      'frontend/tests/**/*.ts',
    ],
    extends: [...tseslint.configs.recommended],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
  {
    files: ['backend/test/**/*.ts', 'backend/scripts/**/*.ts'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
);

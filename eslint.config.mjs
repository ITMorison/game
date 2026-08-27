export default [
  {
    files: ['**/*.{ts,tsx}'],
    ignores: ['node_modules', 'dist'],
    rules: {
      'react/jsx-key': 'off',
      'react/react-in-jsx-scope': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      'no-unused-vars': 'off',
    },
  },
];

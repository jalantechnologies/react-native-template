module.exports = {
  env: {
    'jest/globals': true,
  },
  root: true,
  ignorePatterns: ['vendor/'],
  extends: '@react-native',
  plugins: ['import'],
  rules: {
    'react-hooks/exhaustive-deps': 'off',
    quotes: ['error', 'single'],
    'object-curly-spacing': ['error', 'always'],
    'array-bracket-spacing': ['error', 'never'],
    'react/require-default-props': ['error', { ignoreFunctionalComponents: true }],
    'react/default-props-match-prop-types': ['error'],
    'react/sort-prop-types': ['error'],
    'import/order': [
      'error',
      {
        'newlines-between': 'always',
        alphabetize: {
          order: 'asc',
          caseInsensitive: true,
        },
      },
    ],
  },
  settings: {
    'import/resolver': {
      'babel-module': {},
    },
  },
};

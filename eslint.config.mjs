import { FlatCompat } from '@eslint/eslintrc'

const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
})

const eslintConfig = [
  ...compat.extends('next', 'next/core-web-vitals'),
  {
    rules: {
      'react/react-in-jsx-scope': 'off',
      'react/no-unescaped-entities': 'off',
      'react/prop-types': 'off',
    },
  },
  {
    ignores: ['node_modules/', '.next/', '.contentlayer/', 'contentlayer.config.ts'],
  },
]

export default eslintConfig

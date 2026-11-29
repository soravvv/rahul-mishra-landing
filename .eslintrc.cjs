/**
 * Airbnb JavaScript + React + Hooks rules (eslint-config-airbnb 19.0.4).
 *
 * Compatibility exceptions, each one justified for this React 19 / Vite project
 * (also listed in README.md → "Airbnb React/JSX review"):
 *  - react/react-in-jsx-scope, react/jsx-uses-react: the automatic JSX runtime
 *    (React 17+) no longer needs `import React` in every file.
 *  - react/prop-types: React 19 removed runtime propTypes checking, so the
 *    prop-types package would be dead code. Props are documented with JSDoc
 *    and enforced by the component tests instead.
 *  - react/require-default-props: React 19 ignores defaultProps on function
 *    components; default values are written as default parameters.
 *  - import/extensions: Vite resolves .jsx imports; we keep explicit
 *    extensions only for .json and .css (asset-like imports).
 */
module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true } },
  extends: ['airbnb', 'airbnb/hooks'],
  settings: {
    react: { version: '19.2' },
    'import/resolver': { node: { extensions: ['.js', '.jsx', '.json'] } },
  },
  // scripts/ holds the job's supplied measurement/inspection helpers, kept
  // byte-identical to the originals so their results stay comparable.
  ignorePatterns: ['dist/', 'node_modules/', 'measurement-output/', 'scripts/'],
  rules: {
    'react/react-in-jsx-scope': 'off',
    'react/jsx-uses-react': 'off',
    'react/prop-types': 'off',
    'react/require-default-props': 'off',
    'import/extensions': ['error', 'ignorePackages', { js: 'never', jsx: 'never' }],
    'jsx-a11y/label-has-associated-control': ['error', { assert: 'htmlFor' }],
  },
  overrides: [
    {
      // Node tooling configs.
      files: ['vite.config.js', '.eslintrc.cjs'],
      env: { node: true, browser: false },
      rules: {
        'import/no-extraneous-dependencies': ['error', { devDependencies: true }],
        // @vitejs/plugin-react 5 is ESM-only ("exports" map), which
        // eslint-import-resolver-node cannot read; Vite resolves it fine.
        'import/no-unresolved': ['error', { ignore: ['^@vitejs/plugin-react$'] }],
      },
    },
    {
      files: ['src/**/*.test.{js,jsx}', 'src/test/**'],
      rules: { 'import/no-extraneous-dependencies': ['error', { devDependencies: true }] },
    },
  ],
};

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Production output goes to dist/ (deployed as a static site).
// Vitest shares this config so tests compile JSX exactly like the app.
export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    cssCodeSplit: false,
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.js'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
});

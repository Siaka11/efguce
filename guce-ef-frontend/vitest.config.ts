import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import tsconfigPaths from 'vite-tsconfig-paths';

// Vitest config for the Next.js project. Vitest runs in jsdom so
// React components can render in tests. The `tsconfigPaths` plugin
// resolves the `@/*` alias from `tsconfig.json` so test imports match
// runtime imports verbatim.
export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    css: false,
    include: ['{app,components,hooks,lib,theme}/**/*.test.{ts,tsx}'],
    // next-intl pulls in `next/navigation` which doesn't load in jsdom
    // by default; the setup file polyfills the bits we exercise.
    server: {
      deps: {
        inline: [/next-intl/],
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname),
    },
  },
});

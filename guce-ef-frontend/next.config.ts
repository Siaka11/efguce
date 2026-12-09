import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

// next-intl plugin reads our request config from lib/i18n/request.ts.
// We expose a single locale ('fr') today; routing isn't locale-prefixed
// because the GUCE platform is monolingual at this stage.
const withNextIntl = createNextIntlPlugin('./lib/i18n/request.ts');

const nextConfig: NextConfig = {
  // Standalone output bundles only what's needed at runtime into
  // `.next/standalone/`. The Docker image copies that one folder + the public
  // and static assets and runs `node server.js`. Cuts image size by ~60%
  // versus shipping node_modules.
  output: 'standalone',

  // MUI v7 uses Emotion under the hood. transpilePackages keeps the dev
  // build from tripping on MUI ESM-only modules in some edge cases.
  transpilePackages: ['@mui/material', '@mui/icons-material', '@mui/x-data-grid', '@mui/x-date-pickers'],

  reactStrictMode: true,

  // The Spring Boot context path is `/guce-ef` — same as before.
  // Next.js sits at the root and proxies `/api/*` to the backend through
  // a rewrite (see below). In prod, an Nginx reverse-proxy in front of the
  // Next.js standalone container handles TLS and serves the same rewrite
  // for `/api/v1/**` and `/swagger-ui/**`.
  async rewrites() {
    const backend = process.env.BACKEND_URL || 'http://localhost:8080';
    return [
      {
        source: '/api/:path*',
        destination: `${backend}/guce-ef/api/:path*`,
      },
      {
        source: '/swagger-ui/:path*',
        destination: `${backend}/guce-ef/swagger-ui/:path*`,
      },
    ];
  },

  // React Compiler — opt-in. Auto-memoizes components and removes most
  // useMemo/useCallback boilerplate. Disabled by default because it
  // requires the `babel-plugin-react-compiler` package to be added to
  // devDependencies, and its version range tracks React releases very
  // tightly (beta/rc versions). To turn it on:
  //   1. `pnpm add -D babel-plugin-react-compiler@<version-matching-react>`
  //   2. Set the flag below to `true`.
  // reactCompiler: true,

  // Strip `console.log` from prod builds; keep `error`/`warn`.
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production'
      ? { exclude: ['error', 'warn'] }
      : false,
  },
};

export default withNextIntl(nextConfig);

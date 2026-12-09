# ============================================
# Dockerfile - Frontend Next.js 16 (App Router, standalone output)
# Multi-stage build with pnpm workspace support.
# This file lives in guce-ef-frontend/, but the build context is
# the repo root (see docker-compose: `context: .` + `dockerfile:
# guce-ef-frontend/Dockerfile`) so the root package.json +
# pnpm-lock.yaml + pnpm-workspace.yaml are available to pnpm. All COPY paths
# below are therefore relative to the repo root, NOT to this file.
# ============================================

# ── Stage 1: deps ──
# Cached layer for `pnpm install`. Only invalidated when the lockfile or the
# workspace package manifests change.
FROM node:22-alpine AS deps
# libc6-compat: glibc shim recommended by the official Next.js Docker example
# so musl/glibc-sensitive native deps + the SWC binary link cleanly on Alpine.
RUN apk add --no-cache libc6-compat
WORKDIR /repo
# pnpm is pinned via package.json "packageManager". Refresh Corepack first so
# it carries the signing key for recent pnpm releases — the version bundled in
# node:22-alpine can lag and reject a newer pnpm with "Cannot find matching keyid".
RUN npm install -g corepack@latest && corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY guce-ef-frontend/package.json ./guce-ef-frontend/
RUN pnpm install --frozen-lockfile --filter guce-ef-frontend...

# ── Stage 2: build ──
FROM node:22-alpine AS build
# Same glibc shim — `next build` runs SWC here.
RUN apk add --no-cache libc6-compat
WORKDIR /repo
# pnpm is pinned via package.json "packageManager". Refresh Corepack first so
# it carries the signing key for recent pnpm releases — the version bundled in
# node:22-alpine can lag and reject a newer pnpm with "Cannot find matching keyid".
RUN npm install -g corepack@latest && corepack enable
COPY --from=deps /repo /repo
COPY guce-ef-frontend ./guce-ef-frontend
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm --filter guce-ef-frontend build

# ── Stage 3: runtime ──
# `output: 'standalone'` in next.config.ts produces a self-contained
# .next/standalone/ that bundles only the deps actually used at runtime.
# Image stays around ~150 MB (vs ~600 MB for a full node_modules copy).
FROM node:22-alpine AS runtime
LABEL maintainer="GUCE CI - Direction des Etudes et du Developpement"
LABEL app.name="guce-ef-frontend"
LABEL app.version="1.0.0"

WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Non-root user — Next.js standalone runs perfectly fine without any
# capabilities beyond a single TCP listener.
RUN addgroup -S nextjs && adduser -S nextjs -G nextjs

# Standalone server bundle. The trailing /. matters: it copies the contents
# rather than the wrapper directory.
COPY --from=build --chown=nextjs:nextjs /repo/guce-ef-frontend/.next/standalone/ ./
COPY --from=build --chown=nextjs:nextjs /repo/guce-ef-frontend/.next/static       ./guce-ef-frontend/.next/static
COPY --from=build --chown=nextjs:nextjs /repo/guce-ef-frontend/public             ./guce-ef-frontend/public

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

# The standalone server lives at <workspace>/server.js
CMD ["node", "guce-ef-frontend/server.js"]

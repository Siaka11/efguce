#!/usr/bin/env node
// Cross-platform Docker image publisher for a Nexus-hosted Docker registry.
//
// Builds and pushes the project's Docker image(s) — guce-ef-backend
// and guce-ef-frontend
// — using the same Dockerfiles + build contexts as docker-compose.yml.
//
// Driven entirely by environment variables so no registry host or credentials
// are baked into the repo:
//
//   NEXUS_DOCKER_REGISTRY  (required to push)  Docker registry host[:port],
//                          e.g. nexus.guce.gouv.ci:8083
//   NEXUS_DOCKER_NAMESPACE (optional)          path segment after the host,
//                          e.g. "guce" -> <registry>/guce/<name>-backend
//   IMAGE_TAG              (optional)           tag to push (default: the
//                          version in package.json). `latest` is also pushed
//                          unless --no-latest is passed.
//   NEXUS_USERNAME / NEXUS_PASSWORD (optional)  when BOTH are set, a
//                          non-interactive `docker login` runs first (CI).
//                          Otherwise a prior `docker login` is assumed.
//
// Flags: --backend-only | --frontend-only, --no-build, --no-push,
//        --tag <t>, --no-latest, --dry-run.
//
// Why a Node helper (not a shell one-liner): same rationale as gradle.mjs —
// identical behaviour on bash / cmd.exe / PowerShell / CI, with correct stdio
// streaming and exit-code propagation.

import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const PROJECT_NAME = 'guce-ef';
const IS_RIMM = false;

// ── parse flags ──
const argv = process.argv.slice(2);
const has = (f) => argv.includes(f);
const flagVal = (f) => {
  const i = argv.indexOf(f);
  return i >= 0 ? argv[i + 1] : undefined;
};

const dryRun = has('--dry-run');
const doBuild = !has('--no-build');
const doPush = !has('--no-push');
const pushLatest = !has('--no-latest');
const backendOnly = has('--backend-only');
const frontendOnly = has('--frontend-only');

if (frontendOnly && IS_RIMM) {
  console.error("[docker-publish] --frontend-only est invalide pour un rimm-service (pas de frontend).");
  process.exit(2);
}

// ── resolve config ──
function pkgVersion() {
  try {
    const pkg = JSON.parse(readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
    return pkg.version || 'latest';
  } catch {
    return 'latest';
  }
}

const registry = (process.env.NEXUS_DOCKER_REGISTRY || '').replace(/\/+$/, '');
const namespace = (process.env.NEXUS_DOCKER_NAMESPACE || '').replace(/^\/+|\/+$/g, '');
const tag = flagVal('--tag') || process.env.IMAGE_TAG || pkgVersion();

if (doPush && !registry) {
  console.error("[docker-publish] NEXUS_DOCKER_REGISTRY est requis pour pousser (ex. nexus.guce.gouv.ci:8083).");
  console.error("                 Utilisez --no-push pour seulement construire les images en local.");
  process.exit(2);
}

// <registry>/<namespace>/<name>:<tag>, segments vides ignorés.
const prefix = [registry, namespace].filter(Boolean).join('/');
const ref = (name, t) => (prefix ? `${prefix}/` : '') + `${name}:${t}`;

// ── targets ──
// backend: context = <name>-backend (or repo root for rimm-service);
// frontend: context = repo root, Dockerfile under <name>-frontend/ — matches
// docker-compose.yml exactly.
const targets = [];
if (!frontendOnly) {
  targets.push({
    name: `${PROJECT_NAME}-backend`,
    dockerfile: IS_RIMM ? 'Dockerfile' : `${PROJECT_NAME}-backend/Dockerfile`,
    context: IS_RIMM ? '.' : `${PROJECT_NAME}-backend`,
  });
}
if (!backendOnly && !IS_RIMM) {
  targets.push({
    name: `${PROJECT_NAME}-frontend`,
    dockerfile: `${PROJECT_NAME}-frontend/Dockerfile`,
    context: '.',
  });
}

function docker(args, opts = {}) {
  console.log('  $ docker ' + args.join(' '));
  if (dryRun) return;
  const r = spawnSync('docker', args, { cwd: repoRoot, stdio: 'inherit', ...opts });
  if (r.error) {
    console.error('[docker-publish] docker introuvable ou échec :', r.error.message);
    process.exit(1);
  }
  if ((r.status ?? 1) !== 0) process.exit(r.status ?? 1);
}

// ── optional non-interactive login (CI) ──
if (doPush && process.env.NEXUS_USERNAME && process.env.NEXUS_PASSWORD) {
  console.log(`\n🔐 docker login ${registry}`);
  if (dryRun) {
    console.log(`  $ docker login ${registry} -u *** --password-stdin`);
  } else {
    const r = spawnSync(
      'docker',
      ['login', registry, '-u', process.env.NEXUS_USERNAME, '--password-stdin'],
      { cwd: repoRoot, input: process.env.NEXUS_PASSWORD, stdio: ['pipe', 'inherit', 'inherit'] },
    );
    if ((r.status ?? 1) !== 0) {
      console.error('[docker-publish] docker login a échoué.');
      process.exit(r.status ?? 1);
    }
  }
}

// ── build / tag / push ──
console.log(
  `\n🐳 Images → ${prefix || '(local, aucun registre)'}  tag=${tag}` +
    (pushLatest && tag !== 'latest' ? ' (+latest)' : ''),
);
for (const t of targets) {
  const primary = ref(t.name, tag);
  console.log(`\n── ${t.name} ──`);
  if (doBuild) {
    docker(['build', '-f', t.dockerfile, '-t', primary, t.context]);
    if (pushLatest && tag !== 'latest') docker(['tag', primary, ref(t.name, 'latest')]);
  }
  if (doPush) {
    docker(['push', primary]);
    if (pushLatest && tag !== 'latest') docker(['push', ref(t.name, 'latest')]);
  }
}

console.log(`\n✅ Terminé${dryRun ? ' (dry-run, aucune action réelle)' : ''}.`);

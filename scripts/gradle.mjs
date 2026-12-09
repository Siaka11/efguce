#!/usr/bin/env node
// Cross-platform Gradle wrapper invoker.
//
// Why this exists: the older `cd <name>-backend && ./gradlew ...` pattern in
// npm scripts works in bash / Git Bash but breaks elsewhere:
//   - cmd.exe doesn't resolve `./gradlew` (no leading dot for current dir),
//   - PowerShell < 7 doesn't have the `&&` pipeline-chain operator,
//   - mixing `cd` and shell tokenisation makes argument quoting brittle.
//
// This helper normalises the call site so `pnpm backend:run`,
// `pnpm backend:test`, etc. behave identically on bash, zsh, cmd.exe,
// PowerShell, and any CI runner that pins a specific shell.
//
// Implementation: pick `cmd /c .\gradlew.bat` on Windows, `sh gradlew`
// elsewhere, then spawn with stdio inheritance so log streaming, ANSI colours,
// and Ctrl+C all forward correctly.
//
// Why the explicit `.\` prefix on Windows: hardened machines set the
// `NoDefaultCurrentDirectoryInExePath` environment variable, which tells
// cmd.exe NOT to implicitly search the current directory when resolving a
// command. A bare `gradlew.bat` then fails with "'gradlew.bat' is not
// recognized" even though it sits in the cwd. An explicit relative path
// (`.\gradlew.bat`) is not a PATH lookup, so it always resolves regardless of
// that setting.
//
// Why `sh gradlew` and not `./gradlew`: the wrapper ships inside the generator's
// npm package. If that package is published from a Windows/NTFS filesystem the
// executable bit on `gradlew` is lost, so a bare `./gradlew` would fail with
// EACCES on Linux/macOS. Invoking the POSIX script through `sh` ignores the file
// mode and works regardless of how the package was packed.

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

// Resolve the backend directory by probing for build.gradle. `application`
// projects keep the backend under `<name>-backend/`; `rimm-service` projects
// have the backend directly at the repo root. The probe order matches the
// project layout produced by `guce app`.
const candidates = [
  'guce-ef-backend',
  '.',
];
const backendDir = candidates
  .map((c) => path.resolve(repoRoot, c))
  .find((c) => existsSync(path.join(c, 'build.gradle')));

if (!backendDir) {
  console.error('[gradle.mjs] No build.gradle found in:', candidates.join(', '));
  process.exit(2);
}

const isWin = process.platform === 'win32';
const cmd = isWin ? 'cmd' : 'sh';
const args = isWin
  ? ['/c', '.\\gradlew.bat', ...process.argv.slice(2)]
  : ['gradlew', ...process.argv.slice(2)];

const result = spawnSync(cmd, args, {
  cwd: backendDir,
  stdio: 'inherit',
});

if (result.error) {
  console.error('[gradle.mjs] Failed to invoke gradlew:', result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 1);

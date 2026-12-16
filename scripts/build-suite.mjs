import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function runStep(label, command, args) {
  const started = Date.now();
  process.stdout.write(`\n[SWI-NODE-SUITE] ${label}...\n`);
  const result = spawnSync(command, args, {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  const elapsedMs = Date.now() - started;
  if (result.status !== 0) {
    throw new Error(`Step failed (${label}) with exit code ${result.status ?? 1}`);
  }
  return { label, elapsedMs };
}

function assertMinimumNodeVersion(minMajor = 20) {
  const [major] = process.versions.node.split('.').map(Number);
  if (!Number.isFinite(major) || major < minMajor) {
    throw new Error(`Node.js >= v${minMajor} required; detected ${process.version}`);
  }
  return { label: `Node.js runtime check (${process.version})`, elapsedMs: 0 };
}

async function main() {
  const suiteStart = Date.now();
  const summary = [];
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

  summary.push(assertMinimumNodeVersion(20));
  summary.push(runStep('TypeScript strict check (tsc --noEmit)', npmCmd, ['run', 'lint']));
  summary.push(runStep('Node.js unit & API test suite', npmCmd, ['test']));
  summary.push(runStep('Client production bundle (Vite)', npmCmd, ['run', 'build:client']));
  summary.push(runStep('Node.js server & engine bundle (esbuild)', npmCmd, ['run', 'build:server']));

  const verifyStart = Date.now();
  const distIndex = path.join(ROOT_DIR, 'dist', 'index.html');
  const distServer = path.join(ROOT_DIR, 'dist-server', 'server.mjs');
  const manifestPath = path.join(ROOT_DIR, 'dist-server', 'build-manifest.json');

  if (!fs.existsSync(distIndex)) {
    throw new Error('Missing dist/index.html after client build.');
  }
  if (!fs.existsSync(distServer)) {
    throw new Error('Missing dist-server/server.mjs after server build.');
  }
  if (!fs.existsSync(manifestPath)) {
    throw new Error('Missing dist-server/build-manifest.json.');
  }

  execFileSync(process.execPath, ['--check', distServer], { cwd: ROOT_DIR });
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  summary.push({
    label: `Artifact & syntax verification (${Object.keys(manifest.artifacts).length} artifacts)`,
    elapsedMs: Date.now() - verifyStart,
  });

  const totalMs = Date.now() - suiteStart;
  console.log('\n============================================================');
  console.log(' SWI Cancer Research — Node.js Build Suite PASSED');
  console.log('============================================================');
  for (const item of summary) {
    console.log(` ✓ ${item.label} (${item.elapsedMs} ms)`);
  }
  console.log(` Total elapsed: ${totalMs} ms`);
  console.log(` Production start: npm run start:prod`);
}

main().catch((err) => {
  console.error('\n[SWI-NODE-SUITE] Build suite failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});

import { build } from 'esbuild';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_SERVER_DIR = path.join(ROOT_DIR, 'dist-server');
const DIST_CLIENT_DIR = path.join(ROOT_DIR, 'dist');

function sha256File(filePath) {
  const data = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(data).digest('hex');
}

export async function buildNodeServer() {
  fs.mkdirSync(DIST_SERVER_DIR, { recursive: true });
  const engineOutDir = path.join(DIST_SERVER_DIR, 'engine');
  fs.mkdirSync(engineOutDir, { recursive: true });

  // 1. Bundle Express server entry point for standalone Node.js production execution
  await build({
    entryPoints: [path.join(ROOT_DIR, 'server.ts')],
    outfile: path.join(DIST_SERVER_DIR, 'server.mjs'),
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'esm',
    packages: 'external',
    sourcemap: true,
    banner: {
      js: '#!/usr/bin/env node',
    },
  });

  // 2. Compile standalone Node.js ESM governance/schema/audit engine modules
  const engineDir = path.join(ROOT_DIR, 'src', 'engine');
  const engineEntries = fs
    .readdirSync(engineDir)
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
    .map((f) => path.join(engineDir, f));

  if (engineEntries.length > 0) {
    await build({
      entryPoints: engineEntries,
      outdir: engineOutDir,
      outExtension: { '.js': '.mjs' },
      bundle: false,
      platform: 'node',
      target: 'node20',
      format: 'esm',
      sourcemap: true,
    });
  }

  const serverBundlePath = path.join(DIST_SERVER_DIR, 'server.mjs');
  const clientIndexPath = path.join(DIST_CLIENT_DIR, 'index.html');

  const artifacts = {
    'dist-server/server.mjs': {
      bytes: fs.statSync(serverBundlePath).size,
      sha256: sha256File(serverBundlePath),
    },
  };

  if (fs.existsSync(clientIndexPath)) {
    artifacts['dist/index.html'] = {
      bytes: fs.statSync(clientIndexPath).size,
      sha256: sha256File(clientIndexPath),
    };
  }

  for (const file of fs.readdirSync(engineOutDir)) {
    if (file.endsWith('.mjs')) {
      const fullPath = path.join(engineOutDir, file);
      artifacts[`dist-server/engine/${file}`] = {
        bytes: fs.statSync(fullPath).size,
        sha256: sha256File(fullPath),
      };
    }
  }

  const manifest = {
    programme: 'SWI Cancer Research — Global Cancer Intelligence & Discovery Programme',
    architecture: 'Structured Workflow Intelligence (SWI)',
    nodeVersion: process.version,
    platform: process.platform,
    builtAt: new Date().toISOString(),
    artifacts,
  };

  const manifestPath = path.join(DIST_SERVER_DIR, 'build-manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  return { manifestPath, manifest };
}

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectExecution) {
  buildNodeServer()
    .then(({ manifestPath, manifest }) => {
      const count = Object.keys(manifest.artifacts).length;
      console.log(`Built Node.js server & ${count} verified artifacts -> ${path.relative(ROOT_DIR, manifestPath)}`);
    })
    .catch((err) => {
      console.error('Node.js server build failed:', err);
      process.exit(1);
    });
}

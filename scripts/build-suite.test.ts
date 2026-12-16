import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { fileURLToPath } from 'node:url';

process.env.SWI_SERVER_LIB = '1';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

import type { Server } from 'node:http';

async function listenEphemeral(app: Awaited<ReturnType<typeof import('../server.ts').createApp>>) {
  return await new Promise<{ server: Server; port: number }>((resolve, reject) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo | null;
      if (!addr) {
        reject(new Error('Failed to obtain ephemeral port'));
        return;
      }
      resolve({ server, port: addr.port });
    });
    server.once('error', reject);
  });
}

async function closeServer(server: Server | undefined) {
  if (!server || !server.listening) return;
  await new Promise<void>((resolve, reject) =>
    server.close((err) => (err ? reject(err) : resolve()))
  );
}

test('Node.js server exposes /api/health with Node runtime metadata', async () => {
  const { createApp } = await import('../server.ts');
  const app = await createApp({ isProduction: true, enableVite: false });
  const { server, port } = await listenEphemeral(app);

  try {
    const resp = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(resp.status, 200);
    const body = (await resp.json()) as {
      status: string;
      programme: string;
      runtime: string;
      nodeVersion: string;
      mode: string;
    };
    assert.equal(body.status, 'ok');
    assert.equal(body.programme, 'SWI-CANCER-RESEARCH');
    assert.equal(body.runtime, 'node');
    assert.equal(body.mode, 'production');
    assert.ok(body.nodeVersion.startsWith('v'));
  } finally {
    await closeServer(server);
  }
});

test('Node.js server rejects blank PubMed query parameter q with HTTP 400', async () => {
  const { createApp } = await import('../server.ts');
  const app = await createApp({ isProduction: true, enableVite: false });
  const { server, port } = await listenEphemeral(app);

  try {
    const resp = await fetch(`http://127.0.0.1:${port}/api/research/pubmed?q=%20%20`);
    assert.equal(resp.status, 400);
    const body = (await resp.json()) as { error?: string };
    assert.ok(body.error && body.error.includes('q is required'));
  } finally {
    await closeServer(server);
  }
});

test('Node.js server build produces dist-server/server.mjs and SHA-256 build manifest', async () => {
  const { buildNodeServer } = await import('./build-server.mjs');
  const { manifestPath, manifest } = await buildNodeServer();

  assert.equal(fs.existsSync(manifestPath), true);
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'dist-server', 'server.mjs')), true);
  assert.ok(manifest.artifacts['dist-server/server.mjs']);
  assert.equal(manifest.artifacts['dist-server/server.mjs'].sha256.length, 64);
  assert.ok(manifest.artifacts['dist-server/engine/gates.mjs']);
  assert.ok(manifest.artifacts['dist-server/engine/audit.mjs']);
  assert.ok(manifest.artifacts['dist-server/engine/schema.mjs']);
});

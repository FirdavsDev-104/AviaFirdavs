import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnvFile } from './env.mjs';

loadEnvFile();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const apiPort = Number(process.env.API_PORT || 3001);

async function isApiServerRunning() {
  try {
    const res = await fetch(`http://127.0.0.1:${apiPort}/api/health`, {
      signal: AbortSignal.timeout(800),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const children = [];

function shutdown(code = 0) {
  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  }
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

const alreadyRunning = await isApiServerRunning();
if (!alreadyRunning) {
  const apiChild = spawn(process.execPath, [path.join(__dirname, 'index.mjs')], {
    cwd: rootDir,
    stdio: 'inherit',
  });
  children.push(apiChild);
  apiChild.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[dev] API server exited with code ${code}`);
    }
  });
}

const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
const viteChild = spawn(process.execPath, [viteBin, ...process.argv.slice(2)], {
  cwd: rootDir,
  stdio: 'inherit',
});
children.push(viteChild);

viteChild.on('exit', (code) => {
  shutdown(code ?? 0);
});

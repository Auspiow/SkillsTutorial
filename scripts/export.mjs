import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, utimesSync } from 'node:fs';
import path from 'node:path';

const [mode, source, target] = process.argv.slice(2);
if (!['print', 'static'].includes(mode) || !source || !target) {
  console.error('Usage: node scripts/export.mjs <print|static> <source.md> <output>');
  process.exit(1);
}

const MAX_PRINT_ATTEMPTS = 3;
const PRINT_TIMEOUT_MS = 60_000;

function runRevealMd(args, env, { timeoutMs = 0, abortOnStderr = null } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, {
      stdio: ['ignore', 'inherit', abortOnStderr ? 'pipe' : 'inherit'],
      env
    });

    let settled = false;
    let abortedReason = null;
    const finish = (err, status) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      if (err) reject(err);
      else resolve(status);
    };

    const killChild = reason => {
      if (abortedReason) return;
      abortedReason = reason;
      child.kill('SIGTERM');
      setTimeout(() => {
        if (!settled) child.kill('SIGKILL');
      }, 2000).unref();
    };

    const timer = timeoutMs
      ? setTimeout(() => killChild(`Timed out after ${timeoutMs / 1000}s`), timeoutMs)
      : null;

    if (child.stderr) {
      child.stderr.on('data', chunk => {
        process.stderr.write(chunk);
        if (abortOnStderr && chunk.toString().includes(abortOnStderr)) {
          // reveal-md leaks the Puppeteer browser on print errors and hangs forever.
          killChild(`Detected "${abortOnStderr}"`);
        }
      });
    }

    child.on('error', err => finish(err));
    child.on('close', (code, signal) => {
      if (abortedReason) finish(new Error(abortedReason));
      else if (code !== 0) finish(new Error(`reveal-md failed (${signal || code})`));
      else finish(null, 0);
    });
  });
}

// Detect reveal-md's swallowed errors without replacing the last good PDF.
const output = mode === 'print' ? `${target}.${process.pid}.tmp.pdf` : target;

try {
  mkdirSync(path.dirname(target), { recursive: true });

  if (mode === 'print') {
    const args = ['node_modules/reveal-md/bin/reveal-md.js', source, '--print', output];
    const launchArgs =
      process.env.PUPPETEER_LAUNCH_ARGS ??
      (process.env.CI ? '--no-sandbox --disable-setuid-sandbox --disable-dev-shm-usage' : '');
    if (launchArgs) args.push(`--puppeteer-launch-args=${launchArgs}`);
    if (process.env.PUPPETEER_EXECUTABLE_PATH) {
      args.push(`--puppeteer-chromium-executable=${process.env.PUPPETEER_EXECUTABLE_PATH}`);
    }
    const env = { ...process.env, DEBUG: [process.env.DEBUG, 'reveal-md'].filter(Boolean).join(',') };

    let lastError;
    for (let attempt = 1; attempt <= MAX_PRINT_ATTEMPTS; attempt++) {
      rmSync(output, { force: true });
      try {
        await runRevealMd(args, env, {
          timeoutMs: PRINT_TIMEOUT_MS,
          abortOnStderr: 'Error while generating PDF'
        });
        if (!existsSync(output) || readFileSync(output).subarray(0, 5).toString() !== '%PDF-') {
          throw new Error(`No valid PDF generated for ${source}`);
        }
        renameSync(output, target);
        lastError = null;
        break;
      } catch (err) {
        lastError = err;
        if (attempt < MAX_PRINT_ATTEMPTS) {
          console.warn(`Print attempt ${attempt} failed for ${source} (${err.message}); retrying...`);
          await new Promise(r => setTimeout(r, 1000));
        }
      }
    }
    if (lastError) throw lastError;
  } else {
    rmSync(target, { recursive: true, force: true });
    await runRevealMd(['node_modules/reveal-md/bin/reveal-md.js', source, '--static', output], process.env);
    const index = path.join(target, 'index.html');
    if (!existsSync(index)) throw new Error(`No index.html generated for ${source}`);
    cpSync('assets/fonts', path.join(target, '_assets/assets/fonts'), { recursive: true });
    const now = new Date();
    utimesSync(index, now, now);
  }
} catch (error) {
  console.error(error.stack || error);
  process.exitCode = 1;
} finally {
  if (mode === 'print') rmSync(output, { force: true });
}

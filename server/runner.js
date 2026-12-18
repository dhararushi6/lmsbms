import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

// Limit concurrent code-execution subprocesses so 10+ simultaneous users do not exhaust container RAM/CPU.
const MAX_CONCURRENT_RUNS = 4;
let activeRuns = 0;
const waitQueue = [];

async function withRunnerSlot(task) {
  if (activeRuns >= MAX_CONCURRENT_RUNS) {
    await new Promise((resolve) => waitQueue.push(resolve));
  }
  activeRuns += 1;
  try {
    return await task();
  } finally {
    activeRuns -= 1;
    const next = waitQueue.shift();
    if (next) next();
  }
}

function runChild({ cmd, args, stdin, timeoutMs }) {
  return new Promise((resolve) => {
    const start = Date.now();
    const child = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'] });

    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      if (stdout.length < 65536) stdout += chunk.toString('utf8');
    });

    child.stderr.on('data', (chunk) => {
      if (stderr.length < 65536) stderr += chunk.toString('utf8');
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({
        ok: false,
        stdout: '',
        stderr: err.message,
        runtimeMs: Date.now() - start,
        timedOut: false,
      });
    });

    child.on('close', (exitCode) => {
      clearTimeout(timer);
      resolve({
        ok: !timedOut && exitCode === 0,
        stdout: stdout.replace(/\r\n/g, '\n').trim(),
        stderr: timedOut ? `Time Limit Exceeded (${timeoutMs}ms)` : stderr.replace(/\r\n/g, '\n').trim(),
        runtimeMs: Date.now() - start,
        timedOut,
      });
    });

    child.stdin.on('error', () => {});
    child.stdin.write(stdin);
    child.stdin.end();
  });
}

/**
 * Executes Python, JavaScript, or C++ source code against a single stdin string with a strict timeout.
 */
export async function executeCode({ language, code, stdin = '', timeoutMs = 2500 }) {
  return withRunnerSlot(async () => {
    if (language === 'Python') {
      const primary = process.platform === 'win32' ? 'python' : 'python3';
      const fallback = primary === 'python' ? 'python3' : 'python';
      const first = await runChild({ cmd: primary, args: ['-c', code], stdin, timeoutMs });
      if (!first.ok && /ENOENT/i.test(first.stderr)) {
        return runChild({ cmd: fallback, args: ['-c', code], stdin, timeoutMs });
      }
      return first;
    }
    if (language === 'JavaScript') {
      return runChild({ cmd: process.execPath, args: ['-e', code], stdin, timeoutMs });
    }
    if (language === 'C++') {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bmsce-cpp-'));
      const srcPath = path.join(tmpDir, 'main.cpp');
      const binPath = path.join(tmpDir, 'main');
      try {
        fs.writeFileSync(srcPath, code, 'utf8');
        await execFileAsync('g++', ['-std=c++17', '-O2', srcPath, '-o', binPath], { timeout: 6000 });
        return await runChild({ cmd: binPath, args: [], stdin, timeoutMs });
      } catch (err) {
        return {
          ok: false,
          stdout: '',
          stderr: (err.stderr || err.message || 'C++ compilation failed').trim(),
          runtimeMs: 0,
          timedOut: false,
        };
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    }

    return {
      ok: false,
      stdout: '',
      stderr: `${language} is not supported in this runner. Use Python, JavaScript, or C++.`,
      runtimeMs: 0,
      timedOut: false,
    };
  });
}

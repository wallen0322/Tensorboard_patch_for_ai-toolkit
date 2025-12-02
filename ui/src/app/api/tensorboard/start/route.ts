import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { spawn } from 'child_process';
import { TOOLKIT_ROOT, defaultTrainFolder } from '@/paths';

const PRESET_PORTABLE_DIRS = [
  'python',
  'Python',
  'py',
  'portable-python',
  'python310',
  'python311',
  'python312',
];

const unique = (items: string[]) => {
  return Array.from(new Set(items.filter(Boolean)));
};

const collectPortableTensorboardPaths = (tbExecutable: string, portableRootFromEnv: string) => {
  const hintsEnv =
    typeof process.env.PORTABLE_PYTHON_HINTS === 'string'
      ? process.env.PORTABLE_PYTHON_HINTS
      : '';
  const hintList = hintsEnv
    .split(path.delimiter)
    .map((hint) => hint.trim())
    .filter(Boolean);

  const portableDirs = unique([
    portableRootFromEnv,
    ...hintList,
    ...PRESET_PORTABLE_DIRS.map((dirName) => path.join(TOOLKIT_ROOT, dirName)),
  ]);

  const suffixes = ['Scripts', 'bin', ''];
  const executables: string[] = [];
  for (const candidateDir of portableDirs) {
    if (!candidateDir) continue;
    const resolvedDir = path.isAbsolute(candidateDir)
      ? candidateDir
      : path.join(TOOLKIT_ROOT, candidateDir);
    suffixes.forEach((suffix) => {
      const execPath = suffix
        ? path.join(resolvedDir, suffix, tbExecutable)
        : path.join(resolvedDir, tbExecutable);
      executables.push(execPath);
    });
  }
  return executables;
};

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const logdir = (body && body.logdir) || defaultTrainFolder || path.join(TOOLKIT_ROOT, 'output');

    const isWin = process.platform === 'win32';
    const tbExecutable = isWin ? 'tensorboard.exe' : 'tensorboard';
    const requestedPath =
      typeof body?.tensorboardPath === 'string' ? body.tensorboardPath.trim() : '';
    const envOverride =
      typeof process.env.TENSORBOARD_PATH === 'string' ? process.env.TENSORBOARD_PATH.trim() : '';
    const portableRoot =
      typeof process.env.PORTABLE_PYTHON_DIR === 'string'
        ? process.env.PORTABLE_PYTHON_DIR.trim()
        : '';

    const tbCandidates = unique([
      requestedPath,
      envOverride,
      ...collectPortableTensorboardPaths(tbExecutable, portableRoot),
      path.join(TOOLKIT_ROOT, 'venv', isWin ? 'Scripts' : 'bin', tbExecutable),
      tbExecutable,
    ]);

    const tbPath =
      tbCandidates.find((candidate) => {
        try {
          fs.accessSync(candidate, fs.constants.F_OK);
          return true;
        } catch {
          return false;
        }
      }) || tbExecutable;

    const child = spawn(
      tbPath,
      ['--logdir', logdir, '--port', '6006', '--host', '127.0.0.1'],
      {
        cwd: TOOLKIT_ROOT,
        detached: true,
        stdio: 'ignore',
      },
    );

    // 濡傛灉鍚姩澶辫触锛宻pawn 浼氭姏寮傚父锛涜繖閲?child 濡傛灉瀛樺湪灏辨斁鍒板悗鍙?    if (child && typeof child.unref === 'function') {
      child.unref();
    }

    return NextResponse.json({ ok: true, logdir }, { status: 200 });
  } catch (e: any) {
    console.error('Failed to start TensorBoard', e);
    return NextResponse.json(
      { ok: false, error: e?.message || String(e) },
      { status: 500 },
    );
  }
}



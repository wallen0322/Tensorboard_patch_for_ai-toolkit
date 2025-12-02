import { NextResponse } from 'next/server';
import path from 'path';
import { spawn } from 'child_process';
import { TOOLKIT_ROOT, defaultTrainFolder } from '@/paths';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const logdir = (body && body.logdir) || defaultTrainFolder || path.join(TOOLKIT_ROOT, 'output');

    const isWin = process.platform === 'win32';
    const tbExecutable = isWin ? 'tensorboard.exe' : 'tensorboard';
    const tbPath = path.join(TOOLKIT_ROOT, 'venv', 'Scripts', tbExecutable);

    const child = spawn(
      tbPath,
      ['--logdir', logdir, '--port', '6006', '--host', '127.0.0.1'],
      {
        cwd: TOOLKIT_ROOT,
        detached: true,
        stdio: 'ignore',
      },
    );

    // 如果启动失败，spawn 会抛异常；这里 child 如果存在就放到后台
    if (child && typeof child.unref === 'function') {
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




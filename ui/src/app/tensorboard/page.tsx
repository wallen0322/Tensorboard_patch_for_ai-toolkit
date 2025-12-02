'use client';

import React, { useState } from 'react';

const TensorboardPage = () => {
  const [starting, setStarting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleStart = async () => {
    try {
      setStarting(true);
      setMessage(null);
      const res = await fetch('/api/tensorboard/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data?.error || '启动失败');
      }
      setMessage(`TensorBoard 已启动，日志目录：${data.logdir}`);
    } catch (e: any) {
      setMessage(`启动失败：${e?.message || String(e)}`);
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full p-4 space-y-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">TensorBoard Loss 曲线</h1>
          <button
            onClick={handleStart}
            disabled={starting}
            className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 text-sm font-medium"
          >
            {starting ? '正在启动…' : '一键启动 TensorBoard'}
          </button>
        </div>
        <p className="text-sm text-gray-400">
          点击「一键启动 TensorBoard」后，下面的区域会自动加载本机的 TensorBoard 页面（默认端口 6006）。
        </p>
        {message && <p className="text-xs text-gray-300">{message}</p>}
      </div>

      <div className="flex-1 min-h-0 border border-gray-800 rounded-lg overflow-hidden bg-black">
        {/* 当本机 6006 端口没有 TensorBoard 时，这里会显示无法连接提示 */}
        <iframe
          src="http://localhost:6006"
          className="w-full h-full border-0"
          title="TensorBoard"
        />
      </div>
    </div>
  );
};

export default TensorboardPage;



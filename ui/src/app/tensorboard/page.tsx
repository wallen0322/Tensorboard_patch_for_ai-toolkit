'use client';

import React, { useEffect, useState } from 'react';

const STORAGE_KEY = 'tensorboard.customPath';

const TensorboardPage = () => {
  const [starting, setStarting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [tensorboardPath, setTensorboardPath] = useState('');
  const [rememberPath, setRememberPath] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const cached = window.localStorage.getItem(STORAGE_KEY);
    if (cached) {
      setTensorboardPath(cached);
    }
  }, []);

  const handleStart = async () => {
    try {
      setStarting(true);
      setMessage(null);
      const payload: Record<string, string> = {};
      const trimmedPath = tensorboardPath.trim();
      if (trimmedPath) {
        payload.tensorboardPath = trimmedPath;
      }
      const res = await fetch('/api/tensorboard/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data?.error || '鍚姩澶辫触');
      }
      if (typeof window !== 'undefined') {
        if (trimmedPath && rememberPath) {
          window.localStorage.setItem(STORAGE_KEY, trimmedPath);
        } else if (!rememberPath) {
          window.localStorage.removeItem(STORAGE_KEY);
        }
      }
      setMessage(TensorBoard 宸插惎鍔紝鏃ュ織鐩綍锛?{data.logdir});
    } catch (e: any) {
      setMessage(鍚姩澶辫触锛?{e?.message || String(e)});
    } finally {
      setStarting(false);
    }
  };

  const handleClearPath = () => {
    setTensorboardPath('');
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  };

  return (
    <div className= flex flex-col h-full w-full p-4 space-y-4>
      <div className=space-y-3>
        <div className=flex items-center justify-between flex-wrap gap-3>
          <h1 className=text-2xl font-bold>TensorBoard Loss 鏇茬嚎</h1>
          <button
            onClick={handleStart}
            disabled={starting}
            className=px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 text-sm font-medium
          >
            {starting ? '姝ｅ湪鍚姩鈥? : '涓€閿惎鍔?TensorBoard'}
          </button>
        </div>
        <p className=text-sm text-gray-400>
          鑻ユ湭璁剧疆铏氭嫙鐜锛屼究鎼?Python 鐢ㄦ埛鍙互鍦ㄤ笅鏂瑰～鍐欒嚜瀹氫箟鐨?TensorBoard 鍙墽琛屾枃浠惰矾寰勶紙渚嬪
          D:\ai-toolkit\python\Scripts\tensorboard.exe锛夈€?        </p>
        <div className=space-y-2 rounded-md border border-gray-800 p-3 bg-gray-900/40>
          <label className=text-xs font-semibold text-gray-300 htmlFor=tensorboard-path>
            鑷畾涔?TensorBoard 璺緞
          </label>
          <input
            id=tensorboard-path
            type=text
            value={tensorboardPath}
            onChange={(e) => setTensorboardPath(e.target.value)}
            placeholder=渚嬪 D:\\ai-toolkit\\python\\Scripts\\tensorboard.exe
            className=w-full rounded-md border border-gray-700 bg-black px-3 py-2 text-sm text-gray-100 focus:border-blue-500 focus:outline-none
          />
          <div className=flex items-center justify-between text-xs text-gray-400 flex-wrap gap-2>
            <label className=inline-flex items-center gap-2 cursor-pointer>
              <input
                type=checkbox
                checked={rememberPath}
                onChange={(e) => setRememberPath(e.target.checked)}
              />
              璁颁綇涓婃濉啓鐨勮矾寰?            </label>
            <button
              className=text-blue-400 hover:text-blue-200
              type=button
              onClick={handleClearPath}
            >
              娓呯┖璺緞
            </button>
          </div>
        </div>
        {message && <p className=text-xs text-gray-300>{message}</p>}
      </div>

      <div className=flex-1 min-h-0 border border-gray-800 rounded-lg overflow-hidden bg-black>
        {/* 褰撴湰鏈?6006 绔彛娌℃湁 TensorBoard 鏃讹紝杩欓噷浼氭樉绀烘棤娉曡繛鎺ユ彁绀?*/}
        <iframe
          src=http://localhost:6006
          className=w-full h-full border-0
          title=TensorBoard
        />
      </div>
    </div>
  );
};

export default TensorboardPage;



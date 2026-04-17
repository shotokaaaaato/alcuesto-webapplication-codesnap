'use client';

import { useState, useEffect, useCallback } from 'react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ApiKeyModal = ({ isOpen, onClose }: ApiKeyModalProps) => {
  const [apiKey, setApiKey] = useState('');
  const [maskedKey, setMaskedKey] = useState<string | null>(null);
  const [hasKey, setHasKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      setHasKey(data.hasKey);
      setMaskedKey(data.maskedKey);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchStatus();
      setApiKey('');
      setError(null);
      setSuccess(false);
    }
  }, [isOpen, fetchStatus]);

  const handleSave = async () => {
    if (!apiKey.trim()) return;

    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: apiKey.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        return;
      }

      setHasKey(true);
      setMaskedKey(data.maskedKey);
      setApiKey('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('保存に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-md rounded-2xl border border-card-border bg-white p-6 shadow-xl mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-foreground">API設定</h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-gray-100 hover:text-foreground transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* Current status */}
        <div className="rounded-xl border border-card-border bg-gray-50 p-4 mb-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Claude API Key</span>
            {hasKey ? (
              <span className="flex items-center gap-1.5 text-xs text-success font-medium">
                <div className="h-1.5 w-1.5 rounded-full bg-success" />
                設定済み
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs text-error font-medium">
                <div className="h-1.5 w-1.5 rounded-full bg-error" />
                未設定
              </span>
            )}
          </div>
          {maskedKey && (
            <p className="mt-2 font-mono text-xs text-muted">{maskedKey}</p>
          )}
        </div>

        {/* Input */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-foreground">
            {hasKey ? 'APIキーを変更' : 'APIキーを入力'}
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-ant-api03-..."
            className="w-full rounded-xl border border-card-border bg-white px-4 py-3 text-sm font-mono text-foreground placeholder:text-muted/40 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/50"
            disabled={saving}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          />
          <p className="text-[11px] text-muted">
            Anthropic ConsoleからAPIキーを取得できます。キーはこのサーバーの .env.local に保存されます。
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-3 rounded-lg bg-error/5 border border-error/20 p-3 text-xs text-error">
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div className="mt-3 rounded-lg bg-success/5 border border-success/20 p-3 text-xs text-success">
            APIキーを保存しました。コード生成に使用されます。
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-card-border px-4 py-2.5 text-sm font-medium text-muted hover:bg-gray-50 transition-colors"
          >
            閉じる
          </button>
          <button
            onClick={handleSave}
            disabled={!apiKey.trim() || saving}
            className="flex-1 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <svg className="spinner h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                検証中...
              </>
            ) : '保存'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;

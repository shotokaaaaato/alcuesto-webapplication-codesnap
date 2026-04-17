'use client';

import { useState, useEffect, useCallback } from 'react';

const FigmaStatus = () => {
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tools, setTools] = useState<string[]>([]);

  const checkConnection = useCallback(async () => {
    try {
      const res = await fetch('/api/figma');
      const data = await res.json();
      setConnected(data.connected);
      setTools(data.availableTools || []);
    } catch {
      setConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkConnection();
    const interval = setInterval(checkConnection, 60000);
    return () => clearInterval(interval);
  }, [checkConnection]);

  return (
    <div className="flex items-center justify-between rounded-xl border border-card-border bg-card-bg px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-foreground">Figma MCP</span>
        {loading ? (
          <span className="text-xs text-muted">確認中...</span>
        ) : connected ? (
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-success pulse-dot" />
            <span className="text-xs text-success font-medium">接続中</span>
            <span className="text-[10px] text-muted">({tools.length} tools)</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-error" />
            <span className="text-xs text-error font-medium">未接続</span>
          </div>
        )}
      </div>

      {!connected && !loading && (
        <button
          onClick={checkConnection}
          className="text-xs text-accent hover:text-accent-hover transition-colors"
        >
          再確認
        </button>
      )}

      {!connected && !loading && (
        <span className="text-[10px] text-muted hidden sm:inline">
          Figmaデスクトップ → Dev Mode → MCP ON
        </span>
      )}
    </div>
  );
};

export default FigmaStatus;

'use client';

import { useState } from 'react';

interface InputPanelProps {
  onGenerate: (params: {
    additionalInstructions: string;
    referenceUrl: string;
    useExamples: boolean;
  }) => void;
  isGenerating: boolean;
  progress?: number;
}

const InputPanel = ({ onGenerate, isGenerating, progress = 0 }: InputPanelProps) => {
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [useExamples, setUseExamples] = useState(true);

  const handleSubmit = () => {
    onGenerate({ additionalInstructions, referenceUrl, useExamples });
  };

  return (
    <div className="space-y-5">
      {/* Additional instructions */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          追加指示（任意）
        </label>
        <textarea
          value={additionalInstructions}
          onChange={(e) => setAdditionalInstructions(e.target.value)}
          placeholder="例: Swiperでスライダーを実装してください / SP: 1カラム / PC: 3カラムグリッド"
          className="w-full rounded-xl border border-card-border bg-white px-4 py-3 text-sm text-foreground placeholder:text-muted/50 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/50 resize-none"
          rows={3}
          disabled={isGenerating}
        />
      </div>

      {/* Reference URL */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          参考URL（任意）
        </label>
        <input
          type="url"
          value={referenceUrl}
          onChange={(e) => setReferenceUrl(e.target.value)}
          placeholder="https://..."
          className="w-full rounded-xl border border-card-border bg-white px-4 py-3 text-sm text-foreground placeholder:text-muted/50 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/50"
          disabled={isGenerating}
        />
      </div>

      {/* Use examples toggle */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          過去案件を参考にする
        </label>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              checked={useExamples}
              onChange={() => setUseExamples(true)}
              className="accent-accent"
              disabled={isGenerating}
            />
            <span className="text-sm text-foreground">自社標準</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              checked={!useExamples}
              onChange={() => setUseExamples(false)}
              className="accent-accent"
              disabled={isGenerating}
            />
            <span className="text-sm text-foreground">なし</span>
          </label>
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={handleSubmit}
        disabled={isGenerating}
        className="w-full rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-accent-hover disabled:cursor-not-allowed flex items-center justify-center gap-2 relative overflow-hidden"
      >
        {isGenerating && (
          <div
            className="absolute inset-0 bg-accent-hover/30 transition-all duration-300"
            style={{ width: progress > 0 ? `${Math.min((progress / 8000) * 100, 95)}%` : '0%' }}
          />
        )}
        <span className="relative flex items-center gap-2">
          {isGenerating ? (
            <>
              <svg className="spinner h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
              {progress > 0 ? `生成中... (${Math.round(progress / 1000)}k文字)` : '生成中...'}
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="6 3 20 12 6 21 6 3" />
              </svg>
              コード生成
            </>
          )}
        </span>
      </button>
    </div>
  );
};

export default InputPanel;

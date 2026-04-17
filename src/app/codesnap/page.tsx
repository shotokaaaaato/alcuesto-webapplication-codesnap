'use client';

import { useState } from 'react';
import Link from 'next/link';
import FigmaStatus from '@/components/codesnap/FigmaStatus';
import SectionManager from '@/components/codesnap/SectionManager';
import ApiKeyModal from '@/components/codesnap/ApiKeyModal';

const CodeSnapPage = () => {
  const [showSettings, setShowSettings] = useState(false);
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [useExamples, setUseExamples] = useState(true);

  return (
    <main className="flex-1 flex flex-col">
      {/* Header */}
      <header className="border-b border-card-border/50 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-5xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m12 19-7-7 7-7" />
                  <path d="M19 12H5" />
                </svg>
                エールクエストドック
              </Link>
              <div className="h-4 w-px bg-card-border" />
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-accent/10">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-accent">
                    <polyline points="16 18 22 12 16 6" />
                    <polyline points="8 6 2 12 8 18" />
                  </svg>
                </div>
                <span className="text-sm font-semibold text-foreground">CodeSnap</span>
                <span className="hidden sm:inline text-xs text-muted">- セクション別コーディング</span>
              </div>
            </div>
            <button
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-1.5 rounded-lg border border-card-border px-3 py-1.5 text-xs text-muted hover:text-foreground hover:border-accent/50 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              設定
            </button>
          </div>
        </div>
      </header>

      <ApiKeyModal isOpen={showSettings} onClose={() => setShowSettings(false)} />

      {/* Content */}
      <div className="flex-1 mx-auto w-full max-w-5xl px-6 py-8 space-y-6">
        {/* Figma connection */}
        <FigmaStatus />

        {/* Global settings (collapsible) */}
        <details className="rounded-xl border border-card-border bg-card-bg">
          <summary className="px-4 py-3 text-sm font-medium text-foreground cursor-pointer hover:bg-gray-50 rounded-xl transition-colors">
            共通設定（追加指示・参考URL・過去案件）
          </summary>
          <div className="px-4 pb-4 space-y-4 border-t border-card-border/50 pt-4">
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">
                追加指示（全セクション共通）
              </label>
              <textarea
                value={additionalInstructions}
                onChange={(e) => setAdditionalInstructions(e.target.value)}
                placeholder="例: Swiperでスライダーを実装 / レスポンシブ対応必須"
                className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-sm text-foreground placeholder:text-muted/40 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/50 resize-none"
                rows={2}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">
                参考URL
              </label>
              <input
                type="url"
                value={referenceUrl}
                onChange={(e) => setReferenceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-sm text-foreground placeholder:text-muted/40 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">
                過去案件を参考にする
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={useExamples} onChange={() => setUseExamples(true)} className="accent-accent" />
                  <span className="text-sm text-foreground">自社標準</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={!useExamples} onChange={() => setUseExamples(false)} className="accent-accent" />
                  <span className="text-sm text-foreground">なし</span>
                </label>
              </div>
            </div>
          </div>
        </details>

        {/* Section manager */}
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent">
              <rect width="18" height="18" x="3" y="3" rx="2"/>
              <path d="M3 9h18"/>
              <path d="M3 15h18"/>
            </svg>
            セクション管理
          </h2>
          <SectionManager
            additionalInstructions={additionalInstructions}
            referenceUrl={referenceUrl}
            useExamples={useExamples}
          />
        </div>
      </div>
    </main>
  );
};

export default CodeSnapPage;

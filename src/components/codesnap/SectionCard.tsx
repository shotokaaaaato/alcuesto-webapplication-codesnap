'use client';

import { useState } from 'react';
import type { Section, SectionFigma } from '@/lib/sections';

interface SectionCardProps {
  section: Section;
  index: number;
  onUpdate: (id: string, updates: Partial<Section>) => void;
  onDelete: (id: string) => void;
  onGenerate: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  isFirst: boolean;
  isLast: boolean;
}

const NODE_TYPE_LABELS: Record<string, string> = {
  FRAME: 'フレーム', COMPONENT: 'コンポーネント', INSTANCE: 'インスタンス',
  GROUP: 'グループ', SECTION: 'セクション', TEXT: 'テキスト',
};

const SectionCard = ({
  section, index, onUpdate, onDelete, onGenerate, onMoveUp, onMoveDown, isFirst, isLast,
}: SectionCardProps) => {
  const [showCode, setShowCode] = useState(false);
  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js'>('html');
  const [capturing, setCapturing] = useState(false);

  const statusConfig = {
    idle: { label: '未生成', color: 'text-muted', bg: 'bg-gray-100' },
    generating: { label: '生成中...', color: 'text-accent', bg: 'bg-accent/10' },
    done: { label: '生成済み', color: 'text-success', bg: 'bg-success/10' },
    error: { label: 'エラー', color: 'text-error', bg: 'bg-error/10' },
  };

  const st = statusConfig[section.status];
  const currentCode = section.code ? section.code[activeTab] || '' : '';
  const figma = section.figma;

  const handleCaptureFigma = async () => {
    setCapturing(true);
    try {
      const res = await fetch('/api/figma-capture');
      const data = await res.json();

      if (!res.ok) {
        onUpdate(section.id, { error: data.error });
        return;
      }

      const figmaData: SectionFigma = {
        frameName: data.frameName,
        fileName: data.fileName,
        pageName: data.pageName,
        nodeType: data.nodeType,
        nodeSize: data.nodeSize,
        designData: data.designData,
        variables: data.variables,
        screenshot: data.screenshot || null,
      };

      // Auto-fill section name if empty
      const updates: Partial<Section> = { figma: figmaData, error: null };
      if (!section.name && data.frameName) {
        updates.name = data.frameName;
      }

      onUpdate(section.id, updates);
    } catch {
      onUpdate(section.id, { error: 'Figmaデータの取得に失敗しました' });
    } finally {
      setCapturing(false);
    }
  };

  return (
    <div className="rounded-xl border border-card-border bg-card-bg overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-card-border/50">
        <div className="flex flex-col gap-0.5">
          <button onClick={() => onMoveUp(section.id)} disabled={isFirst} className="text-muted hover:text-foreground disabled:opacity-20 transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m18 15-6-6-6 6"/></svg>
          </button>
          <button onClick={() => onMoveDown(section.id)} disabled={isLast} className="text-muted hover:text-foreground disabled:opacity-20 transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>

        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-xs font-bold text-accent">
          {index + 1}
        </span>

        <input
          type="text"
          value={section.name}
          onChange={(e) => onUpdate(section.id, { name: e.target.value })}
          placeholder="セクション名（例: KV, About, FAQ）"
          className="flex-1 bg-transparent text-sm font-semibold text-foreground placeholder:text-muted/40 focus:outline-none"
        />

        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium ${st.color} ${st.bg}`}>
          {st.label}
        </span>

        <button onClick={() => onDelete(section.id)} className="shrink-0 text-muted hover:text-error transition-colors">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>

      {/* Figma capture area */}
      <div className="px-4 py-3 border-b border-card-border/50 bg-gray-50/50">
        <div className="flex items-center gap-3">
          <button
            onClick={handleCaptureFigma}
            disabled={capturing}
            className="flex items-center gap-1.5 rounded-lg border border-card-border bg-white px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent/50 hover:text-accent transition-colors disabled:opacity-50 shrink-0"
          >
            {capturing ? (
              <>
                <svg className="spinner h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                取得中...
              </>
            ) : (
              <>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                  <path d="M21 3v5h-5" />
                </svg>
                Figmaフレームを取得
              </>
            )}
          </button>

          {figma ? (
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div className="h-2 w-2 rounded-full bg-success shrink-0" />
              <div className="flex items-center gap-1.5 min-w-0 text-xs text-muted truncate">
                {figma.fileName && <span className="truncate">{figma.fileName}</span>}
                {figma.fileName && figma.frameName && <span>/</span>}
                <span className="font-semibold text-accent truncate">{figma.frameName}</span>
                {figma.nodeType && (
                  <span className="shrink-0 rounded bg-accent/10 px-1.5 py-0.5 text-[10px] font-medium text-accent">
                    {NODE_TYPE_LABELS[figma.nodeType] || figma.nodeType}
                  </span>
                )}
                {figma.nodeSize && (
                  <span className="shrink-0 rounded bg-gray-200 px-1.5 py-0.5 text-[10px] text-muted">
                    {figma.nodeSize.width}x{figma.nodeSize.height}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <span className="text-xs text-muted">Figmaでフレームを選択して「取得」を押してください</span>
          )}
        </div>
      </div>

      {/* Memo */}
      <div className="px-4 py-3 border-b border-card-border/50">
        <textarea
          value={section.memo}
          onChange={(e) => onUpdate(section.id, { memo: e.target.value })}
          placeholder="メモ（例: 高さ約800px, Swiper使用, SP:1カラム / PC:2カラム）"
          className="w-full bg-transparent text-xs text-muted placeholder:text-muted/40 focus:outline-none resize-none"
          rows={1}
          onInput={(e) => {
            const target = e.target as HTMLTextAreaElement;
            target.style.height = 'auto';
            target.style.height = target.scrollHeight + 'px';
          }}
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 px-4 py-3">
        <button
          onClick={() => onGenerate(section.id)}
          disabled={section.status === 'generating' || !section.figma}
          className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          title={!section.figma ? 'まずFigmaフレームを取得してください' : ''}
        >
          {section.status === 'generating' ? (
            <>
              <svg className="spinner h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
              {section.progress > 0 ? `${Math.round(section.progress / 1000)}k文字` : '生成中...'}
            </>
          ) : section.status === 'done' ? (
            <>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
              再生成
            </>
          ) : (
            <>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="6 3 20 12 6 21 6 3"/></svg>
              コード生成
            </>
          )}
        </button>

        {section.code && (
          <button
            onClick={() => setShowCode(!showCode)}
            className="flex items-center gap-1.5 rounded-lg border border-card-border px-3 py-1.5 text-xs text-muted hover:text-foreground hover:border-accent/50 transition-colors"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
            {showCode ? 'コードを隠す' : 'コードを見る'}
          </button>
        )}
      </div>

      {/* Error */}
      {section.error && (
        <div className="mx-4 mb-3 rounded-lg bg-error/5 border border-error/20 p-3 text-xs text-error">
          {section.error}
        </div>
      )}

      {/* Code display */}
      {showCode && section.code && (
        <div className="border-t border-card-border/50 p-4 space-y-3">
          <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
            {(['html', 'css', 'js'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  activeTab === tab ? 'tab-active' : 'text-muted hover:text-foreground'
                }`}
              >
                {tab.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="code-output max-h-[300px] overflow-auto p-3">
            <pre className="whitespace-pre-wrap break-words text-foreground text-xs leading-5">
              {currentCode || '(空)'}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default SectionCard;

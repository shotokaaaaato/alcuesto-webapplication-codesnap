'use client';

import { useState, useCallback } from 'react';
import SectionCard from './SectionCard';
import { createSection, combineSections } from '@/lib/sections';
import type { Section, SectionCode } from '@/lib/sections';

interface SectionManagerProps {
  additionalInstructions: string;
  referenceUrl: string;
  useExamples: boolean;
}

const SectionManager = ({ additionalInstructions, referenceUrl, useExamples }: SectionManagerProps) => {
  const [sections, setSections] = useState<Section[]>([
    createSection('KV', ''),
  ]);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);

  const updateSection = useCallback((id: string, updates: Partial<Section>) => {
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }, []);

  const deleteSection = useCallback((id: string) => {
    setSections((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addSection = useCallback(() => {
    setSections((prev) => [...prev, createSection('', '')]);
  }, []);

  const moveUp = useCallback((id: string) => {
    setSections((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx <= 0) return prev;
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
  }, []);

  const moveDown = useCallback((id: string) => {
    setSections((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx === -1 || idx >= prev.length - 1) return prev;
      const next = [...prev];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next;
    });
  }, []);

  const generateSection = useCallback(async (id: string) => {
    const section = sections.find((s) => s.id === id);
    if (!section) return;

    if (!section.figma) {
      updateSection(id, { status: 'error', error: 'まずFigmaフレームを取得してください' });
      return;
    }

    updateSection(id, { status: 'generating', error: null, progress: 0 });

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionName: section.name,
          sectionMemo: section.memo,
          additionalInstructions,
          referenceUrl,
          useExamples,
          figmaScreenshot: section.figma.screenshot,
          figmaDesignData: section.figma.designData,
          figmaVariables: section.figma.variables,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        updateSection(id, { status: 'error', error: data.error || '生成に失敗しました' });
        return;
      }

      const contentType = res.headers.get('content-type') || '';

      if (contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const json = line.slice(6).trim();
            if (!json) continue;

            try {
              const event = JSON.parse(json);
              if (event.type === 'progress') {
                updateSection(id, { progress: event.chars });
              } else if (event.type === 'done') {
                const code: SectionCode = {
                  html: event.code.html || '',
                  css: event.code.css || '',
                  js: event.code.js || '',
                };
                updateSection(id, { status: 'done', code, progress: 0 });
              } else if (event.type === 'error') {
                updateSection(id, { status: 'error', error: event.message, progress: 0 });
              }
            } catch {
              // ignore
            }
          }
        }
      } else {
        const data = await res.json();
        if (data.error) {
          updateSection(id, { status: 'error', error: data.error });
        } else {
          updateSection(id, {
            status: 'done',
            code: { html: data.html || '', css: data.css || '', js: data.js || '' },
          });
        }
      }
    } catch {
      updateSection(id, { status: 'error', error: 'ネットワークエラーが発生しました', progress: 0 });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sections, additionalInstructions, referenceUrl, useExamples]);

  const doneSections = sections.filter((s) => s.status === 'done');

  const handleCombineAndDownload = async () => {
    if (doneSections.length === 0) return;
    const combined = combineSections(sections);

    const { createZip } = await import('@/lib/zip');
    const blob = await createZip(combined);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'codesnap-export.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePreview = () => {
    if (doneSections.length === 0) return;
    const combined = combineSections(sections);

    let html = combined.html;
    html = html.replace(
      '<link rel="stylesheet" href="css/reset.css">',
      `<style>${combined.reset_css}</style>`
    );
    html = html.replace(
      '<link rel="stylesheet" href="css/style.css">',
      `<style>${combined.css}</style>`
    );
    html = html.replace(
      /<script src="js\/script\.js"><\/script>/,
      `<script>${combined.js}<\/script>`
    );
    setPreviewHtml(html);
  };

  return (
    <div className="space-y-4">
      {/* Section list */}
      <div className="space-y-3">
        {sections.map((section, i) => (
          <SectionCard
            key={section.id}
            section={section}
            index={i}
            onUpdate={updateSection}
            onDelete={deleteSection}
            onGenerate={generateSection}
            onMoveUp={moveUp}
            onMoveDown={moveDown}
            isFirst={i === 0}
            isLast={i === sections.length - 1}
          />
        ))}
      </div>

      {/* Add section button */}
      <button
        onClick={addSection}
        className="w-full rounded-xl border-2 border-dashed border-card-border py-3 text-sm text-muted hover:border-accent/50 hover:text-accent transition-colors flex items-center justify-center gap-2"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14"/><path d="M12 5v14"/>
        </svg>
        セクションを追加
      </button>

      {/* Combine actions */}
      {doneSections.length > 0 && (
        <div className="rounded-xl border border-card-border bg-card-bg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-foreground">
              結合 ({doneSections.length}/{sections.length} セクション生成済み)
            </h3>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handlePreview}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-card-border px-4 py-2.5 text-xs font-medium text-foreground hover:border-accent/50 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>
              </svg>
              プレビュー
            </button>
            <button
              onClick={handleCombineAndDownload}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-medium text-white hover:bg-accent-hover transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" x2="12" y1="15" y2="3"/>
              </svg>
              全セクション結合 → ZIP
            </button>
          </div>
        </div>
      )}

      {/* Preview */}
      {previewHtml && (
        <div className="rounded-xl border border-card-border overflow-hidden bg-white">
          <div className="flex items-center justify-between border-b border-card-border px-4 py-2 bg-gray-50">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-red-300"/>
                <div className="h-2.5 w-2.5 rounded-full bg-yellow-300"/>
                <div className="h-2.5 w-2.5 rounded-full bg-green-300"/>
              </div>
              <span className="text-xs text-muted">全セクション結合プレビュー</span>
            </div>
            <button
              onClick={() => setPreviewHtml(null)}
              className="text-xs text-muted hover:text-foreground transition-colors"
            >
              閉じる
            </button>
          </div>
          <iframe
            srcDoc={previewHtml}
            className="w-full h-[600px] border-0"
            sandbox="allow-scripts"
            title="Combined Preview"
          />
        </div>
      )}
    </div>
  );
};

export default SectionManager;

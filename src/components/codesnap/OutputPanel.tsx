'use client';

import { useState, useMemo } from 'react';

interface GeneratedCode {
  html: string;
  css: string;
  js: string;
  reset_css: string;
}

interface OutputPanelProps {
  code: GeneratedCode | null;
  error: string | null;
  isGenerating?: boolean;
}

type TabKey = 'html' | 'css' | 'js' | 'preview';

// Lightweight syntax highlighting
const highlightHTML = (code: string): string => {
  return code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Tags
    .replace(/(&lt;\/?)([\w-]+)/g, '$1<span class="hl-tag">$2</span>')
    // Attributes
    .replace(/\s([\w-]+)(=)/g, ' <span class="hl-attr">$1</span>$2')
    // Strings
    .replace(/"([^"]*)"/g, '<span class="hl-str">"$1"</span>')
    // Comments
    .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="hl-comment">$1</span>');
};

const highlightCSS = (code: string): string => {
  return code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Comments
    .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="hl-comment">$1</span>')
    // Properties
    .replace(/([\w-]+)(\s*:)/g, '<span class="hl-prop">$1</span>$2')
    // Values with units
    .replace(/:\s*([^;}{]+)/g, ': <span class="hl-val">$1</span>')
    // Selectors (lines ending with {)
    .replace(/^(.+)\{/gm, '<span class="hl-sel">$1</span>{');
};

const highlightJS = (code: string): string => {
  return code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Strings
    .replace(/(["'`])(?:(?=(\\?))\2.)*?\1/g, '<span class="hl-str">$&</span>')
    // Comments
    .replace(/(\/\/.*$)/gm, '<span class="hl-comment">$1</span>')
    .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="hl-comment">$1</span>')
    // Keywords
    .replace(/\b(const|let|var|function|return|if|else|for|while|new|this|class|import|export|default|from|async|await|try|catch|throw)\b/g, '<span class="hl-kw">$1</span>');
};

const OutputPanel = ({ code, error, isGenerating = false }: OutputPanelProps) => {
  const [activeTab, setActiveTab] = useState<TabKey>('html');
  const [copied, setCopied] = useState(false);

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'html', label: 'index.html' },
    { key: 'css', label: 'style.css' },
    { key: 'js', label: 'script.js' },
    { key: 'preview', label: 'Preview' },
  ];

  const currentCode = code && activeTab !== 'preview' ? code[activeTab] || '' : '';

  const highlightedCode = useMemo(() => {
    if (!currentCode) return '';
    switch (activeTab) {
      case 'html': return highlightHTML(currentCode);
      case 'css': return highlightCSS(currentCode);
      case 'js': return highlightJS(currentCode);
      default: return currentCode;
    }
  }, [currentCode, activeTab]);

  const lineCount = currentCode ? currentCode.split('\n').length : 0;

  const previewSrcDoc = useMemo(() => {
    if (!code) return '';
    const resetStyle = code.reset_css ? `<style>${code.reset_css}</style>` : '';
    const mainStyle = code.css ? `<style>${code.css}</style>` : '';
    const script = code.js ? `<script>${code.js}<\/script>` : '';

    // Inject styles inline into the HTML
    let html = code.html || '';
    // Replace CSS link with inline style
    html = html.replace(/<link[^>]*href="css\/reset\.css"[^>]*>/i, resetStyle);
    html = html.replace(/<link[^>]*href="css\/style\.css"[^>]*>/i, mainStyle);
    html = html.replace(/<script[^>]*src="js\/script\.js"[^>]*><\/script>/i, script);

    return html;
  }, [code]);

  const handleCopy = async () => {
    if (!currentCode) return;
    await navigator.clipboard.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadZip = async () => {
    if (!code) return;
    try {
      const { createZip } = await import('@/lib/zip');
      const blob = await createZip(code);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'codesnap-export.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('ZIP download failed:', err);
    }
  };

  // Error state
  if (error) {
    return (
      <div className="rounded-xl border border-error/30 bg-error/5 p-6">
        <h3 className="text-sm font-medium text-error">エラー</h3>
        <p className="mt-2 text-sm text-error/80">{error}</p>
      </div>
    );
  }

  // Generating state
  if (isGenerating && !code) {
    return (
      <div className="rounded-xl border border-card-border bg-card-bg p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10">
          <svg className="spinner h-7 w-7 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>
        </div>
        <p className="text-sm font-medium text-foreground">コードを生成しています...</p>
        <p className="mt-1 text-xs text-muted">
          Figmaデザインを解析してHTML/CSSを構築中
        </p>
        <div className="mt-4 mx-auto max-w-xs">
          <div className="h-1 rounded-full bg-gray-100 overflow-hidden">
            <div className="h-full bg-accent rounded-full animate-pulse" style={{ width: '60%' }} />
          </div>
        </div>
      </div>
    );
  }

  // Empty state
  if (!code) {
    return (
      <div className="rounded-xl border border-card-border bg-card-bg p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-accent">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
        </div>
        <p className="text-sm font-medium text-foreground">コード生成待ち</p>
        <p className="mt-1 text-xs text-muted">
          Figmaでフレームを選択して「コード生成」を押してください
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Header with actions */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">生成結果</h3>
        <div className="flex gap-2">
          {activeTab !== 'preview' && (
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-lg border border-card-border bg-white px-3 py-1.5 text-xs text-foreground transition-colors hover:border-accent/50"
            >
              {copied ? (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-success">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  コピー済み
                </>
              ) : (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect width="14" height="14" x="8" y="8" rx="2" />
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                  </svg>
                  コピー
                </>
              )}
            </button>
          )}
          <button
            onClick={handleDownloadZip}
            className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>
            ZIPダウンロード
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === tab.key
                ? 'tab-active'
                : 'text-muted hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Preview or Code display */}
      {activeTab === 'preview' ? (
        <div className="rounded-xl border border-card-border overflow-hidden bg-white">
          <div className="flex items-center gap-2 border-b border-card-border px-4 py-2 bg-gray-50">
            <div className="flex gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full bg-red-300" />
              <div className="h-2.5 w-2.5 rounded-full bg-yellow-300" />
              <div className="h-2.5 w-2.5 rounded-full bg-green-300" />
            </div>
            <span className="text-xs text-muted">preview</span>
          </div>
          <iframe
            srcDoc={previewSrcDoc}
            className="w-full h-[500px] border-0"
            sandbox="allow-scripts"
            title="Preview"
          />
        </div>
      ) : (
        <div className="code-output max-h-[500px] overflow-auto">
          <table className="w-full">
            <tbody>
              {currentCode.split('\n').map((line, i) => (
                <tr key={i} className="hover:bg-accent/[0.03]">
                  <td className="select-none px-3 py-0 text-right text-xs text-muted/50 w-10 align-top leading-6">
                    {i + 1}
                  </td>
                  <td className="px-3 py-0 leading-6">
                    <code
                      className="text-sm"
                      dangerouslySetInnerHTML={{ __html: highlightLine(line, activeTab) }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {lineCount > 0 && (
            <div className="border-t border-card-border px-4 py-2 text-xs text-muted">
              {lineCount} 行
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Highlight a single line (avoids re-highlighting entire document per render)
const highlightLine = (line: string, tab: TabKey): string => {
  const escaped = line
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  if (!escaped.trim()) return escaped || ' ';

  switch (tab) {
    case 'html':
      return escaped
        .replace(/(&lt;\/?)([\w-]+)/g, '$1<span class="hl-tag">$2</span>')
        .replace(/\s([\w-]+)(=)/g, ' <span class="hl-attr">$1</span>$2')
        .replace(/"([^"]*)"/g, '<span class="hl-str">"$1"</span>')
        .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="hl-comment">$1</span>');
    case 'css':
      return escaped
        .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="hl-comment">$1</span>')
        .replace(/([\w-]+)(\s*:)/g, '<span class="hl-prop">$1</span>$2')
        .replace(/:\s*([^;}{]+)/g, ': <span class="hl-val">$1</span>');
    case 'js':
      return escaped
        .replace(/(["'`])(?:(?=(\\?))\2.)*?\1/g, '<span class="hl-str">$&</span>')
        .replace(/(\/\/.*$)/gm, '<span class="hl-comment">$1</span>')
        .replace(/\b(const|let|var|function|return|if|else|for|while|new|this|class|import|export|default|from|async|await|try|catch|throw|document|window)\b/g, '<span class="hl-kw">$1</span>');
    default:
      return escaped;
  }
};

export default OutputPanel;

import BentoGrid from '@/components/dock/BentoGrid';

const DockPage = () => {
  return (
    <main className="flex-1">
      {/* Header */}
      <header className="border-b border-card-border/50">
        <div className="mx-auto max-w-6xl px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              </svg>
            </div>
            <span className="text-lg font-bold text-foreground">エールクエストドック</span>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-12">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            エールクエスト<br />
            <span className="bg-gradient-to-r from-accent to-indigo-400 bg-clip-text text-transparent">
              ドック
            </span>
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Web制作をもっとシンプルに。<br />
            デザイナーだけでコーディングまで完結できる環境。
          </p>
        </div>
      </section>

      {/* Bento Grid */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <BentoGrid />
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-card-border/50">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <p className="text-xs text-muted">
            Powered by <span className="font-medium text-foreground/70">ALcuesto</span>
          </p>
        </div>
      </footer>
    </main>
  );
};

export default DockPage;

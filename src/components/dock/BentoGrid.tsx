'use client';

import ToolCard from './ToolCard';

const BentoGrid = () => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* CodeSnap - Large card spanning 2 cols and 2 rows */}
      <ToolCard
        title="CodeSnap"
        description="Figmaデザインをプロ品質のHTML/CSSに変換。ターミナル不要、ブラウザだけで完結するコーディング簡略化ツール。"
        href="/codesnap"
        icon="/icons/code.svg"
        size="large"
      />

      {/* SEO - Coming Soon */}
      <ToolCard
        title="SEO"
        description="SEO分析・改善提案"
        href="#"
        icon="/icons/seo.svg"
        comingSoon
      />

      {/* Secure - Coming Soon */}
      <ToolCard
        title="Secure"
        description="セキュリティ診断"
        href="#"
        icon="/icons/secure.svg"
        comingSoon
      />

      {/* Design - Coming Soon */}
      <ToolCard
        title="Design"
        description="デザイン簡略化"
        href="#"
        icon="/icons/design.svg"
        comingSoon
      />

      {/* Future tools placeholder */}
      <div className="rounded-2xl border border-dashed border-coming-soon-border bg-coming-soon-bg/50 p-6 lg:col-span-1">
        <p className="text-sm text-coming-soon-text">
          今後ツールを追加予定...
        </p>
      </div>
    </div>
  );
};

export default BentoGrid;

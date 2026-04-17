'use client';

import Link from 'next/link';
import Image from 'next/image';

interface ToolCardProps {
  title: string;
  description: string;
  href: string;
  icon: string;
  size?: 'large' | 'small';
  comingSoon?: boolean;
}

const ToolCard = ({ title, description, href, icon, size = 'small', comingSoon = false }: ToolCardProps) => {
  if (comingSoon) {
    return (
      <div
        className={`
          relative rounded-2xl border border-coming-soon-border bg-coming-soon-bg p-6
          ${size === 'large' ? 'col-span-2 row-span-2 p-8' : ''}
          opacity-60 cursor-not-allowed select-none
        `}
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-100">
            <Image src={icon} alt="" width={24} height={24} className="opacity-40" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-coming-soon-text">{title}</h3>
            <p className="mt-1 text-sm text-coming-soon-text/70">{description}</p>
          </div>
        </div>
        <div className="mt-4">
          <span className="inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-coming-soon-text">
            Coming Soon
          </span>
        </div>
      </div>
    );
  }

  return (
    <Link
      href={href}
      className={`
        card-glow relative rounded-2xl border border-card-border bg-card-bg p-6
        ${size === 'large' ? 'col-span-2 row-span-2 p-8' : ''}
        block
      `}
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/10">
          <Image src={icon} alt="" width={24} height={24} className="text-accent" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-foreground">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
        </div>
      </div>
      {size === 'large' && (
        <div className="mt-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover">
            使ってみる
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </span>
        </div>
      )}
    </Link>
  );
};

export default ToolCard;

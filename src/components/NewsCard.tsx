import { useState } from 'react';
import { getNewsImageMeta } from '../data/stocks';
import type { NewsItem } from '../types/stock';

interface NewsCardProps {
  item: NewsItem;
  stockLabel?: string;
  showHeaderStockPill?: boolean;
  onSelect: () => void;
}

export function NewsCard({
  item,
  stockLabel,
  showHeaderStockPill = false,
  onSelect,
}: NewsCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const imgMeta = getNewsImageMeta(item);

  return (
    <article
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      tabIndex={0}
      role="button"
      className="h-full bg-light-surface-container-lowest rounded-md p-gutter-lg border border-light-outline-variant/60 hover:border-light-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change flex flex-col justify-between gap-gutter-md cursor-pointer text-left"
    >
      <div className="flex flex-col sm:flex-row gap-gutter-md items-start">
        <div className="flex-1 flex flex-col gap-gutter-sm min-w-0">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              {showHeaderStockPill && stockLabel && (
                <span className="px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-mono text-mono-sm tabular-nums">
                  {stockLabel}
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-primary font-label text-label-sm">
                {item.category}
              </span>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {item.source} · {item.time}
            </span>
          </header>

          <h3 className="font-title text-title-lg text-light-on-surface text-balance">
            {item.title}
          </h3>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty line-clamp-2">
            {item.summary}
          </p>
        </div>

        {imgFailed ? (
          <div className="w-full sm:w-44 h-36 sm:h-28 rounded border border-light-outline-variant/40 bg-light-surface-container-low flex flex-col items-center justify-center gap-1 text-light-on-surface-variant shrink-0 p-2 text-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              newspaper
            </span>
            <span className="font-label text-label-sm line-clamp-1">{item.category}</span>
          </div>
        ) : (
          <img
            src={imgMeta.src}
            alt={item.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full sm:w-44 h-36 sm:h-28 object-cover rounded border border-light-outline-variant/40 shrink-0"
          />
        )}
      </div>

      <footer
        className={`flex items-center ${
          !showHeaderStockPill && stockLabel ? 'justify-between' : 'justify-end'
        } pt-gutter-xs border-t border-light-outline-variant/30`}
      >
        {!showHeaderStockPill && stockLabel && (
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {stockLabel}
          </span>
        )}
        <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary">
          閱讀全文
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            arrow_forward
          </span>
        </span>
      </footer>
    </article>
  );
}

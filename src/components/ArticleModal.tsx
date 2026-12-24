import { useEffect, useState } from 'react';
import { buildFullParagraphs, getNewsImageMeta } from '../data/stocks';
import type { NewsItem } from '../types/stock';

export interface ArticleModalPayload {
  stock: { ticker: string; name: string };
  item: NewsItem;
  categoryBadge: string;
}

interface ArticleModalProps {
  article: ArticleModalPayload | null;
  onClose: () => void;
}

export function ArticleModal({ article, onClose }: ArticleModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [article]);

  useEffect(() => {
    if (!article) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [article, onClose]);

  if (!article) return null;

  const imgMeta = getNewsImageMeta(article.item);
  const paragraphs = buildFullParagraphs(article.stock, article.item);

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-light-surface-container-lowest rounded-lg p-gutter-xl border border-light-outline-variant flex flex-col gap-gutter-lg shadow-xl">
        <header className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-primary font-label text-label-sm">
                {article.categoryBadge}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {article.item.source} · {article.item.time}
              </span>
            </div>
            <h2
              id="article-modal-title"
              className="font-headline text-headline-md text-light-on-surface text-balance"
            >
              {article.item.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉新聞視窗"
            className="w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container flex items-center justify-center shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <figure className="flex flex-col gap-gutter-xs">
          {imgFailed ? (
            <div className="w-full aspect-video rounded-md border border-light-outline-variant/40 bg-light-surface-container-low flex flex-col items-center justify-center gap-2 text-light-on-surface-variant">
              <span className="material-symbols-outlined text-[36px]" aria-hidden="true">
                newspaper
              </span>
              <span className="font-label text-label-md">{article.item.category}</span>
            </div>
          ) : (
            <img
              src={imgMeta.src}
              alt={article.item.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full aspect-video object-cover rounded-md border border-light-outline-variant/40"
            />
          )}
          <figcaption className="font-label text-label-sm text-light-on-surface-variant">
            {imgMeta.caption}
          </figcaption>
        </figure>

        <div className="flex flex-col gap-gutter-md font-body text-body-lg text-light-on-surface text-pretty leading-relaxed">
          {paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <footer className="flex items-center justify-end pt-gutter-sm border-t border-light-outline-variant/40">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-lg py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change cursor-pointer"
          >
            關閉閱讀
          </button>
        </footer>
      </div>
    </div>
  );
}

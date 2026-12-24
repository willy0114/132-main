import type { AppRoute } from '../types/stock';

interface HeaderProps {
  route: AppRoute;
  activeNewsSection: 'market' | 'search';
  onNavigate: (route: AppRoute, section?: 'market' | 'search') => void;
}

export function Header({ route, activeNewsSection, onNavigate }: HeaderProps) {
  const isMarketActive = route === 'news' && activeNewsSection === 'market';
  const isSearchActive = route === 'news' && activeNewsSection === 'search';
  const isWatchlistActive = route === 'watchlist' || route === 'detail';
  const isAlertsActive = route === 'alerts';

  const navLinkClass = (active: boolean) =>
    active
      ? 'font-label text-label-lg text-light-primary border-b-2 border-light-primary py-1 whitespace-nowrap shrink-0 cursor-pointer'
      : 'font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface py-1 transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer';

  return (
    <header className="bg-light-surface-container-lowest border-b border-light-outline-variant/60 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={() => onNavigate('news', 'market')}
          className="flex items-center gap-gutter-sm text-left cursor-pointer"
        >
          <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              newspaper
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-title text-title-lg text-light-on-surface leading-tight">
              台股快訊
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              即時個股新聞查詢
            </span>
          </div>
        </button>

        <nav aria-label="主導覽列" className="flex items-center gap-gutter-lg overflow-x-auto">
          <button
            type="button"
            onClick={() => onNavigate('news', 'market')}
            className={navLinkClass(isMarketActive)}
          >
            今日大盤
          </button>
          <button
            type="button"
            onClick={() => onNavigate('news', 'search')}
            className={navLinkClass(isSearchActive)}
          >
            個股新聞
          </button>
          <button
            type="button"
            onClick={() => onNavigate('watchlist')}
            className={navLinkClass(isWatchlistActive)}
          >
            自選股追蹤
          </button>
          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            className={navLinkClass(isAlertsActive)}
          >
            推播設定
          </button>
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-mono text-mono-sm tabular-nums whitespace-nowrap">
            2026/12/02 收盤
          </span>
        </div>
      </div>
    </header>
  );
}

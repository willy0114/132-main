import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { ArticleModalPayload } from '../components/ArticleModal';
import { NewsCard } from '../components/NewsCard';
import type { StockRecord, StockSearchItem } from '../types/stock';

interface WatchlistPageProps {
  trackedTickers: string[];
  stockCatalog: Record<string, StockRecord>;
  allSearchItems: StockSearchItem[];
  onAddStock: (queryOrCode: string) => boolean;
  onRemoveStock: (ticker: string) => void;
  onOpenDetail: (ticker: string) => void;
  onOpenArticle: (payload: ArticleModalPayload) => void;
  onGoToSearch: () => void;
}

export function WatchlistPage({
  trackedTickers,
  stockCatalog,
  allSearchItems,
  onAddStock,
  onRemoveStock,
  onOpenDetail,
  onOpenArticle,
  onGoToSearch,
}: WatchlistPageProps) {
  const [addQuery, setAddQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (activeFilter !== 'all' && !trackedTickers.includes(activeFilter)) {
      setActiveFilter('all');
    }
  }, [trackedTickers, activeFilter]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (formRef.current && !formRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const trimmedLower = addQuery.trim().toLowerCase();
  const dropdownMatches = !trimmedLower
    ? allSearchItems
    : allSearchItems.filter(
        (item) =>
          item.code.toLowerCase().includes(trimmedLower) ||
          item.name.toLowerCase().includes(trimmedLower) ||
          item.sector.toLowerCase().includes(trimmedLower)
      );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setDropdownOpen(false);
    if (onAddStock(addQuery)) {
      setAddQuery('');
    }
  };

  const consolidatedNews: Array<{ stock: StockRecord; item: StockRecord['news'][number] }> = [];
  trackedTickers.forEach((ticker) => {
    if (activeFilter !== 'all' && activeFilter !== ticker) return;
    const stock = stockCatalog[ticker];
    if (!stock) return;
    stock.news.forEach((item) => {
      consolidatedNews.push({ stock, item });
    });
  });

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-section">
      {/* Watchlist Header & Quick Add */}
      <section
        aria-labelledby="watchlist-heading"
        className="bg-light-surface-container-lowest rounded-lg p-gutter-xl border border-light-outline-variant/60 flex flex-col gap-gutter-lg"
      >
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1
              id="watchlist-heading"
              className="font-display text-display-lg text-light-on-surface"
            >
              自選股追蹤
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              集中管理關注的全球與台股標的，即時掌握收盤報價與最新焦點新聞
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-light-surface-container-low text-light-primary font-mono text-mono-sm tabular-nums">
            已追蹤 {trackedTickers.length} 檔
          </span>
        </div>

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="flex flex-wrap sm:flex-nowrap items-stretch gap-gutter-md"
          role="search"
        >
          <div className="relative flex-1 min-w-[240px]">
            <span
              className="material-symbols-outlined text-[20px] text-light-outline absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              add_circle
            </span>
            <label htmlFor="add-stock-input" className="sr-only">
              輸入全球股票名稱或代號加入自選
            </label>
            <input
              id="add-stock-input"
              type="text"
              value={addQuery}
              onChange={(e) => {
                setAddQuery(e.target.value);
                setDropdownOpen(true);
              }}
              onFocus={() => setDropdownOpen(true)}
              onClick={() => setDropdownOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setDropdownOpen(false);
              }}
              placeholder="輸入全球股票代號或名稱加入自選（例如：NVDA、AAPL、2330、7203、0700）"
              autoComplete="off"
              className="w-full h-12 pl-11 pr-4 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 transition-colors duration-state-change"
            />

            {dropdownOpen && (
              <div
                role="listbox"
                aria-label="全球股票搜尋建議"
                className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg max-h-80 overflow-y-auto divide-y divide-light-outline-variant/30"
              >
                {trimmedLower.length > 0 && (
                  <button
                    type="button"
                    role="option"
                    aria-selected="false"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      if (onAddStock(addQuery)) setAddQuery('');
                      setDropdownOpen(false);
                    }}
                    className="w-full px-gutter-md py-2.5 text-left hover:bg-light-surface-container-low flex items-center justify-between gap-gutter-sm transition-colors duration-state-change cursor-pointer"
                  >
                    <span className="flex items-center gap-gutter-sm font-label text-label-md text-light-primary">
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        add_circle
                      </span>
                      <span>
                        直接加入「<strong className="font-mono">{addQuery.trim()}</strong>」
                      </span>
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      全球股市
                    </span>
                  </button>
                )}

                {dropdownMatches.slice(0, 20).map((item) => {
                  const isTracked = trackedTickers.includes(item.code);
                  return (
                    <button
                      key={item.code}
                      type="button"
                      role="option"
                      aria-selected={isTracked}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        if (onAddStock(item.code)) setAddQuery('');
                        setDropdownOpen(false);
                      }}
                      className="w-full px-gutter-md py-2.5 text-left hover:bg-light-surface-container-low flex items-center justify-between gap-gutter-md transition-colors duration-state-change cursor-pointer"
                    >
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <span className="px-2 py-0.5 rounded bg-light-surface-container-low font-mono text-mono-sm text-light-primary tabular-nums shrink-0">
                          {item.code}
                        </span>
                        <span className="font-label text-label-md text-light-on-surface truncate">
                          {item.name}
                        </span>
                        <span className="font-label text-label-sm text-light-on-surface-variant hidden sm:inline truncate">
                          {item.sector}
                        </span>
                      </div>
                      <div className="flex items-center gap-gutter-sm shrink-0 font-mono text-mono-sm tabular-nums">
                        <span className="text-light-on-surface">{item.price}</span>
                        <span className={item.isUp ? 'text-gain' : 'text-loss'}>
                          {item.change}
                        </span>
                        {isTracked && (
                          <span className="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">
                            已追蹤
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-gutter-sm h-12 px-gutter-xl rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-[0.98] transition-colors duration-state-change ease-state-change shrink-0 cursor-pointer"
          >
            <span className="font-label text-label-lg">加入自選</span>
          </button>
        </form>
      </section>

      {/* Tracked Stocks Cards Grid */}
      {trackedTickers.length === 0 ? (
        <section className="bg-light-surface-container-lowest rounded-lg p-gutter-xl border border-light-outline-variant/60 flex flex-col items-center text-center gap-gutter-md">
          <span className="material-symbols-outlined text-[40px] text-light-outline" aria-hidden="true">
            star_border
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              目前尚未追蹤任何股票
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              請在上方搜尋列輸入股票代號或公司名稱加入自選，或前往個股新聞頁瀏覽熱門標的。
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToSearch}
            className="px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change cursor-pointer"
          >
            前往搜尋個股新聞
          </button>
        </section>
      ) : (
        <section
          aria-label="追蹤個股報價"
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"
        >
          {trackedTickers.map((ticker) => {
            const stock = stockCatalog[ticker];
            if (!stock) return null;
            return (
              <article
                key={ticker}
                className="h-full bg-light-surface-container-lowest rounded-md p-gutter-lg border border-light-outline-variant/60 flex flex-col justify-between gap-gutter-md"
              >
                <header className="flex items-start justify-between gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(ticker)}
                    className="flex flex-col gap-gutter-xs group text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-mono text-mono-sm px-2 py-0.5 rounded bg-light-surface-container-low text-light-primary tabular-nums">
                        {stock.ticker}
                      </span>
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {stock.sector}
                      </span>
                    </div>
                    <h3 className="font-title text-title-lg text-light-on-surface group-hover:text-light-primary transition-colors duration-state-change">
                      {stock.name}
                    </h3>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveStock(ticker)}
                    aria-label={`移除 ${stock.ticker} ${stock.name}`}
                    className="w-8 h-8 rounded-full text-light-outline hover:bg-light-surface-container hover:text-light-on-surface flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </header>

                <button
                  type="button"
                  onClick={() => onOpenDetail(ticker)}
                  className="flex items-baseline justify-between gap-gutter-sm hover:opacity-90 transition-opacity cursor-pointer text-left"
                >
                  <span
                    className={`font-mono text-mono-lg tabular-nums ${
                      stock.isUp ? 'text-gain' : 'text-loss'
                    }`}
                  >
                    {stock.price}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full font-mono text-mono-sm tabular-nums ${
                      stock.isUp ? 'bg-gain-soft text-gain' : 'bg-loss-soft text-loss'
                    }`}
                  >
                    {stock.change}
                  </span>
                </button>

                <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant/40">
                  <button
                    type="button"
                    onClick={() => setActiveFilter(ticker)}
                    className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change cursor-pointer"
                  >
                    篩選新聞
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenDetail(ticker)}
                    className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                  >
                    查看走勢
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      trending_up
                    </span>
                  </button>
                </footer>
              </article>
            );
          })}
        </section>
      )}

      {/* Watchlist Consolidated News Feed */}
      <section aria-labelledby="watchlist-news-heading" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <h2
              id="watchlist-news-heading"
              className="font-headline text-headline-md text-light-on-surface"
            >
              自選股焦點新聞
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-mono text-mono-sm tabular-nums">
              {consolidatedNews.length} 則
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="依自選股篩選新聞">
            <button
              type="button"
              aria-pressed={activeFilter === 'all'}
              onClick={() => setActiveFilter('all')}
              className={
                activeFilter === 'all'
                  ? 'px-gutter-md py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-state-change cursor-pointer'
                  : 'px-gutter-md py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-sm transition-colors duration-state-change cursor-pointer'
              }
            >
              全部自選股
            </button>
            {trackedTickers.map((ticker) => {
              const stock = stockCatalog[ticker];
              if (!stock) return null;
              const active = activeFilter === ticker;
              return (
                <button
                  key={ticker}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveFilter(ticker)}
                  className={
                    active
                      ? 'px-gutter-md py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-state-change cursor-pointer'
                      : 'px-gutter-md py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-sm transition-colors duration-state-change cursor-pointer'
                  }
                >
                  {stock.ticker} {stock.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-gutter-md items-stretch">
          {consolidatedNews.map(({ stock, item }, idx) => (
            <NewsCard
              key={`${stock.ticker}-${idx}`}
              item={item}
              stockLabel={`${stock.ticker} ${stock.name}`}
              showHeaderStockPill
              onSelect={() =>
                onOpenArticle({
                  stock: { ticker: stock.ticker, name: stock.name },
                  item,
                  categoryBadge: `${stock.ticker} ${stock.name} · ${item.category}`,
                })
              }
            />
          ))}
        </div>
      </section>
    </main>
  );
}

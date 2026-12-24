import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { ArticleModalPayload } from '../components/ArticleModal';
import { InteractiveTrendChart, type ChartRangeTab } from '../components/InteractiveTrendChart';
import { NewsCard } from '../components/NewsCard';
import { StockDiscussion } from '../components/StockDiscussion';
import { MARKET_INDEX_ORDER, MARKET_INDICES, QUICK_SHORTCUTS } from '../data/stocks';
import type {
  DiscussionComment,
  DiscussionStance,
  MarketIndexKey,
  MarketRangeKey,
  NewsCategory,
  StockRecord,
  StockSearchItem,
} from '../types/stock';

interface StockNewsPageProps {
  selectedStockKey: string;
  selectedStock: StockRecord;
  allSearchItems: StockSearchItem[];
  watchlist: string[];
  isEmptySearch: boolean;
  onSelectStock: (queryOrKey: string) => boolean;
  onResetToDefaultStock: () => void;
  onToggleWatchlist: (ticker: string) => void;
  onOpenDetail: (ticker: string) => void;
  onOpenArticle: (payload: ArticleModalPayload) => void;
  getComments: (ticker: string) => DiscussionComment[];
  onAddComment: (ticker: string, stance: DiscussionStance, text: string) => void;
  onToggleLike: (ticker: string, commentId: string) => void;
  scrollTarget: 'market' | 'search' | null;
  onScrollHandled: () => void;
}

const MARKET_RANGES: ChartRangeTab<MarketRangeKey>[] = [
  { key: '1d', label: '盤中分時' },
  { key: '5d', label: '近五日' },
  { key: '1m', label: '近一月' },
];

const NEWS_FILTERS: Array<{ key: 'all' | NewsCategory; label: string }> = [
  { key: 'all', label: '全部新聞' },
  { key: '法說與財報', label: '法說與財報' },
  { key: '產業動態', label: '產業動態' },
  { key: '法人籌碼', label: '法人籌碼' },
];

export function StockNewsPage({
  selectedStockKey,
  selectedStock,
  allSearchItems,
  watchlist,
  isEmptySearch,
  onSelectStock,
  onResetToDefaultStock,
  onToggleWatchlist,
  onOpenDetail,
  onOpenArticle,
  getComments,
  onAddComment,
  onToggleLike,
  scrollTarget,
  onScrollHandled,
}: StockNewsPageProps) {
  const [activeMarketIndex, setActiveMarketIndex] = useState<MarketIndexKey>('TAIEX');
  const [activeMarketRange, setActiveMarketRange] = useState<MarketRangeKey>('1d');
  const [newsFilter, setNewsFilter] = useState<'all' | NewsCategory>('all');
  const [query, setQuery] = useState(`${selectedStock.ticker} ${selectedStock.name}`);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const searchFormRef = useRef<HTMLFormElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const marketSectionRef = useRef<HTMLElement | null>(null);
  const searchSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setQuery(`${selectedStock.ticker} ${selectedStock.name}`);
    setNewsFilter('all');
  }, [selectedStock.ticker, selectedStock.name]);

  useEffect(() => {
    if (!scrollTarget) return;
    const el = scrollTarget === 'market' ? marketSectionRef.current : searchSectionRef.current;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    onScrollHandled();
  }, [scrollTarget, onScrollHandled]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (searchFormRef.current && !searchFormRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const currentIndex = MARKET_INDICES[activeMarketIndex];
  const currentRangeData = currentIndex.ranges[activeMarketRange];

  const trimmedLower = query.trim().toLowerCase();
  const currentLabel = `${selectedStock.ticker} ${selectedStock.name}`.toLowerCase();
  const showAllMatches = !trimmedLower || trimmedLower === currentLabel;
  const dropdownMatches = showAllMatches
    ? allSearchItems
    : allSearchItems.filter(
        (item) =>
          item.code.toLowerCase().includes(trimmedLower) ||
          item.name.toLowerCase().includes(trimmedLower) ||
          item.sector.toLowerCase().includes(trimmedLower)
      );

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setDropdownOpen(false);
    onSelectStock(query);
  };

  const isWatched = watchlist.includes(selectedStockKey);

  const filteredNews =
    newsFilter === 'all'
      ? selectedStock.news
      : selectedStock.news.filter((n) => n.category === newsFilter);

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-section">
      {/* Today's Market Trend (今日大盤走勢) */}
      <section
        ref={marketSectionRef}
        id="market-overview"
        aria-labelledby="market-heading"
        className="bg-light-surface-container-lowest rounded-lg p-gutter-xl border border-light-outline-variant/60 flex flex-col gap-gutter-lg scroll-mt-24"
      >
        <div className="flex flex-wrap items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span className="px-2.5 py-0.5 rounded-full bg-gain-soft text-gain font-label text-label-sm">
                今日大盤走勢
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {currentIndex.sublabel}
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-gutter-md">
              <h1
                id="market-heading"
                className="font-display text-display-lg text-light-on-surface"
              >
                {currentIndex.title}
              </h1>
              <span
                className={`font-mono text-mono-lg tabular-nums ${
                  currentIndex.isUp ? 'text-gain' : 'text-loss'
                }`}
              >
                {currentIndex.price}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-mono text-mono-sm tabular-nums ${
                  currentIndex.isUp ? 'bg-gain-soft text-gain' : 'bg-loss-soft text-loss'
                }`}
              >
                {currentIndex.change}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-lg">
            <div className="flex flex-col items-end gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                成交金額
              </span>
              <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
                {currentIndex.volume}
              </span>
            </div>
          </div>
        </div>

        {/* Intraday SVG Trend Chart + Market Breadth */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
          <InteractiveTrendChart
            ariaLabel="互動式大盤走勢圖"
            rangeGroupAriaLabel="大盤走勢時間區間"
            ranges={MARKET_RANGES}
            activeRange={activeMarketRange}
            onRangeChange={setActiveMarketRange}
            points={currentRangeData.points}
            axisLabels={currentRangeData.labels}
            refVal={currentIndex.prevClose}
            isUp={currentIndex.isUp}
            defaultReadoutText={`移動游標可查價 · 昨收 ${currentIndex.prevClose.toLocaleString(
              'en-US',
              { minimumFractionDigits: 2, maximumFractionDigits: 2 }
            )}`}
            hoverPrefix="指數"
          />

          {/* Market Breadth Summary Cards */}
          <div className="grid grid-cols-1 gap-gutter-sm">
            <div className="bg-light-surface-container-low rounded-md p-gutter-md border border-light-outline-variant/40 flex items-center justify-between">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  櫃買指數 (OTC)
                </span>
                <span className="font-mono text-mono-lg text-gain tabular-nums">264.82</span>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-gain-soft text-gain font-mono text-mono-sm tabular-nums">
                +0.52%
              </span>
            </div>

            <div className="bg-light-surface-container-low rounded-md p-gutter-md border border-light-outline-variant/40 flex items-center justify-between">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  上市漲跌家數
                </span>
                <div className="flex items-center gap-gutter-sm font-mono text-mono-sm tabular-nums">
                  <span className="text-gain">612 漲</span>
                  <span className="text-light-outline">/</span>
                  <span className="text-loss">284 跌</span>
                </div>
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                102 平盤
              </span>
            </div>

            <div className="bg-light-surface-container-low rounded-md p-gutter-md border border-light-outline-variant/40 flex items-center justify-between">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  三大法人買賣超
                </span>
                <span className="font-mono text-mono-lg text-gain tabular-nums">+184.3 億</span>
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                外資 +152.8 億
              </span>
            </div>
          </div>
        </div>

        {/* Global Indices Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/40">
          {MARKET_INDEX_ORDER.map((idxKey) => {
            const idx = MARKET_INDICES[idxKey];
            const active = activeMarketIndex === idxKey;
            return (
              <button
                key={idxKey}
                type="button"
                onClick={() => setActiveMarketIndex(idxKey)}
                className={
                  active
                    ? 'bg-light-primary text-light-on-primary rounded-md px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-xs transition-colors duration-state-change text-left cursor-pointer'
                    : 'bg-light-surface-container-low hover:bg-light-surface-container rounded-md px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-xs transition-colors duration-state-change text-left cursor-pointer'
                }
              >
                <span
                  className={
                    active
                      ? 'font-label text-label-sm whitespace-nowrap'
                      : 'font-label text-label-sm text-light-on-surface-variant whitespace-nowrap'
                  }
                >
                  {idx.shortLabel}
                </span>
                <span
                  className={
                    active
                      ? 'font-mono text-mono-sm tabular-nums whitespace-nowrap'
                      : `font-mono text-mono-sm ${
                          idx.isUp ? 'text-gain' : 'text-loss'
                        } tabular-nums whitespace-nowrap`
                  }
                >
                  {idx.chipSummary}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Search Hero Section */}
      <section
        ref={searchSectionRef}
        aria-labelledby="search-heading"
        className="bg-light-surface-container-lowest rounded-lg p-gutter-xl border border-light-outline-variant/60 flex flex-col gap-gutter-lg scroll-mt-24"
      >
        <div className="flex flex-col gap-gutter-xs">
          <h2
            id="search-heading"
            className="font-headline text-headline-lg text-light-on-surface text-balance"
          >
            輸入全球股票名稱或代號，立即看新聞
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            支援台股（2330 台積電）、美股（NVDA 輝達、AAPL 蘋果）、日股（7203 豐田）、港股（0700 騰訊）與歐韓股市
          </p>
        </div>

        {/* Search Form */}
        <form
          ref={searchFormRef}
          onSubmit={handleSearchSubmit}
          className="flex flex-wrap sm:flex-nowrap items-stretch gap-gutter-md"
          role="search"
        >
          <div className="relative flex-1 min-w-[240px]">
            <span
              className="material-symbols-outlined text-[20px] text-light-outline absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <label htmlFor="stock-query-input" className="sr-only">
              輸入全球股票名稱或代號
            </label>
            <input
              ref={searchInputRef}
              id="stock-query-input"
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setDropdownOpen(true);
              }}
              onFocus={(e) => {
                e.currentTarget.select();
                setDropdownOpen(true);
              }}
              onClick={() => setDropdownOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setDropdownOpen(false);
              }}
              placeholder="輸入全球股票名稱或代號，例如：NVDA、AAPL、2330、7203、0700..."
              autoComplete="off"
              className="w-full h-12 pl-11 pr-10 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-lg placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 transition-colors duration-state-change"
            />
            {query.trim().length > 0 && (
              <button
                type="button"
                aria-label="清除搜尋"
                onClick={() => {
                  setQuery('');
                  setDropdownOpen(true);
                  searchInputRef.current?.focus();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full text-light-outline hover:bg-light-surface-container hover:text-light-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            )}

            {dropdownOpen && (
              <div
                role="listbox"
                aria-label="全球股票搜尋建議"
                className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg max-h-80 overflow-y-auto divide-y divide-light-outline-variant/30"
              >
                {!showAllMatches && trimmedLower.length > 0 && (
                  <button
                    type="button"
                    role="option"
                    aria-selected="false"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onSelectStock(query);
                      setDropdownOpen(false);
                    }}
                    className="w-full px-gutter-md py-2.5 text-left hover:bg-light-surface-container-low flex items-center justify-between gap-gutter-sm transition-colors duration-state-change cursor-pointer"
                  >
                    <span className="flex items-center gap-gutter-sm font-label text-label-md text-light-primary">
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        search
                      </span>
                      <span>
                        直接查詢「<strong className="font-mono">{query.trim()}</strong>」
                      </span>
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      全球股市
                    </span>
                  </button>
                )}

                {dropdownMatches.slice(0, 20).map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    role="option"
                    aria-selected="false"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onSelectStock(item.code);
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
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-gutter-sm h-12 px-gutter-xl rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-[0.98] transition-colors duration-state-change ease-state-change shrink-0 cursor-pointer"
          >
            <span className="font-label text-label-lg">查詢新聞</span>
          </button>
        </form>

        {/* Quick Stock Shortcuts */}
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant mr-1">
            全球熱門：
          </span>
          {QUICK_SHORTCUTS.map((chip) => {
            const active = selectedStockKey === chip.code;
            return (
              <button
                key={chip.code}
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  onSelectStock(chip.code);
                }}
                className={
                  active
                    ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-state-change cursor-pointer'
                    : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-sm transition-colors duration-state-change cursor-pointer'
                }
              >
                <span className="font-mono tabular-nums">{chip.code}</span>
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {isEmptySearch ? (
        <section className="bg-light-surface-container-lowest rounded-lg p-gutter-xl border border-light-outline-variant/60 flex flex-col items-center text-center gap-gutter-md">
          <span className="material-symbols-outlined text-[40px] text-light-outline" aria-hidden="true">
            manage_search
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              找不到符合的股票名稱或代號
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              請確認輸入的股票代號（如 2330、2454、2317、2603、2881）或公司名稱是否正確。
            </p>
          </div>
          <button
            type="button"
            onClick={onResetToDefaultStock}
            className="px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change cursor-pointer"
          >
            回到 2330 台積電
          </button>
        </section>
      ) : (
        <>
          {/* Selected Stock Quote Summary */}
          <section
            aria-label="個股即時報價摘要"
            className="bg-light-surface-container-lowest rounded-md p-gutter-lg border border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-lg"
          >
            <div className="flex items-center gap-gutter-md">
              <div className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant/50">
                <span className="font-mono text-mono-lg text-light-primary tabular-nums">
                  {selectedStock.ticker}
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {selectedStock.name}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm">
                    {selectedStock.sector}
                  </span>
                </div>
                <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  收盤參考 · 2026/12/02 13:30
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-xl">
              <div className="flex items-baseline gap-gutter-md">
                <span
                  className={`font-mono text-mono-lg tabular-nums ${
                    selectedStock.isUp ? 'text-gain' : 'text-loss'
                  }`}
                >
                  {selectedStock.price}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-mono text-mono-sm tabular-nums ${
                    selectedStock.isUp ? 'bg-gain-soft text-gain' : 'bg-loss-soft text-loss'
                  }`}
                >
                  {selectedStock.change}
                </span>
              </div>

              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => onOpenDetail(selectedStockKey)}
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    trending_up
                  </span>
                  <span className="font-label text-label-lg">查看走勢圖</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleWatchlist(selectedStockKey)}
                  className={
                    isWatched
                      ? 'inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-accent-soft text-light-on-tertiary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap'
                      : 'inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-container transition-colors duration-state-change cursor-pointer whitespace-nowrap'
                  }
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                    style={{ fontVariationSettings: isWatched ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    star
                  </span>
                  <span className="font-label text-label-lg">
                    {isWatched ? '已加入自選' : '加入自選'}
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* News Feed Section */}
          <section aria-labelledby="news-feed-heading" className="flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <h2
                  id="news-feed-heading"
                  className="font-headline text-headline-md text-light-on-surface"
                >
                  相關即時新聞
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-mono text-mono-sm tabular-nums">
                  {filteredNews.length} 則
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="新聞分類篩選">
                {NEWS_FILTERS.map((f) => {
                  const active = newsFilter === f.key;
                  return (
                    <button
                      key={f.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setNewsFilter(f.key)}
                      className={
                        active
                          ? 'px-gutter-md py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-state-change cursor-pointer'
                          : 'px-gutter-md py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-sm transition-colors duration-state-change cursor-pointer'
                      }
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-gutter-md items-stretch">
              {filteredNews.length === 0 ? (
                <div className="bg-light-surface-container-lowest rounded-md p-gutter-lg border border-light-outline-variant/60 text-center font-body text-body-md text-light-on-surface-variant">
                  此分類目前沒有相關新聞，請切換至「全部新聞」查看。
                </div>
              ) : (
                filteredNews.map((item, idx) => (
                  <NewsCard
                    key={`${selectedStock.ticker}-${idx}`}
                    item={item}
                    stockLabel={`${selectedStock.ticker} ${selectedStock.name}`}
                    onSelect={() =>
                      onOpenArticle({
                        stock: { ticker: selectedStock.ticker, name: selectedStock.name },
                        item,
                        categoryBadge: item.category,
                      })
                    }
                  />
                ))
              )}
            </div>
          </section>

          {/* Stock Community Discussion (股友討論區) */}
          <StockDiscussion
            ticker={selectedStock.ticker}
            name={selectedStock.name}
            comments={getComments(selectedStock.ticker)}
            onAddComment={onAddComment}
            onToggleLike={onToggleLike}
            placeholderMode="codeFirst"
          />
        </>
      )}
    </main>
  );
}

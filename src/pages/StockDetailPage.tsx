import { useMemo, useState } from 'react';
import type { ArticleModalPayload } from '../components/ArticleModal';
import { InteractiveTrendChart, type ChartRangeTab } from '../components/InteractiveTrendChart';
import { NewsCard } from '../components/NewsCard';
import { StockDiscussion } from '../components/StockDiscussion';
import { getStockTradingMetrics, parseNumericPrice } from '../data/stocks';
import type {
  ChartPoint,
  DiscussionComment,
  DiscussionStance,
  NewsCategory,
  StockRangeKey,
  StockRecord,
} from '../types/stock';

interface StockDetailPageProps {
  stockKey: string;
  stock: StockRecord;
  isWatched: boolean;
  onToggleWatchlist: (ticker: string) => void;
  onBackToWatchlist: () => void;
  onOpenArticle: (payload: ArticleModalPayload) => void;
  getComments: (ticker: string) => DiscussionComment[];
  onAddComment: (ticker: string, stance: DiscussionStance, text: string) => void;
  onToggleLike: (ticker: string, commentId: string) => void;
}

const STOCK_RANGES: ChartRangeTab<StockRangeKey>[] = [
  { key: '1d', label: '今日走勢' },
  { key: '5d', label: '近五日' },
  { key: '1m', label: '近一月' },
  { key: '3m', label: '近三月' },
];

const NEWS_FILTERS: Array<{ key: 'all' | NewsCategory; label: string }> = [
  { key: 'all', label: '全部新聞' },
  { key: '法說與財報', label: '法說與財報' },
  { key: '產業動態', label: '產業動態' },
  { key: '法人籌碼', label: '法人籌碼' },
];

function buildStockSeries(
  rangeKey: StockRangeKey,
  basePrice: number,
  prevClose: number,
  isUp: boolean
): { labels: string[]; refVal: number; points: ChartPoint[] } {
  if (rangeKey === '1d') {
    const factors = isUp
      ? [-0.012, -0.008, -0.01, -0.004, -0.001, -0.005, 0.003, 0.006, 0.004, 0.01, 0.013, 0.009, 0.014, 0.016, 0.0]
      : [0.009, 0.006, 0.004, 0.001, -0.003, -0.001, -0.007, -0.01, -0.008, -0.013, -0.016, -0.012, -0.017, -0.019, 0.0];
    const times = ['09:00', '09:20', '09:40', '10:00', '10:20', '10:40', '11:00', '11:20', '11:40', '12:00', '12:20', '12:40', '13:00', '13:15', '13:30'];
    const vols = [2450, 1980, 1760, 2200, 2600, 1850, 2100, 2350, 1680, 1950, 2300, 2050, 2900, 3400, 4100];
    return {
      labels: ['09:00', '10:30', '12:00', '13:30'],
      refVal: prevClose,
      points: times.map((t, i) => ({
        t,
        v: i === times.length - 1 ? basePrice : basePrice * (1 + factors[i]),
        vol: vols[i],
      })),
    };
  }
  if (rangeKey === '5d') {
    const factors = isUp
      ? [-0.036, -0.025, -0.03, -0.016, -0.011, -0.005, 0]
      : [0.028, 0.021, 0.016, 0.011, 0.006, 0.002, 0];
    const times = ['11/26', '11/27', '11/28', '11/29', '11/30', '12/01', '12/02'];
    const vols = [32100, 34500, 31800, 36200, 35400, 37100, 38420];
    return {
      labels: ['11/26', '11/28', '11/30', '12/02'],
      refVal: basePrice * (1 + factors[0]),
      points: times.map((t, i) => ({
        t,
        v: basePrice * (1 + factors[i]),
        vol: vols[i],
      })),
    };
  }
  if (rangeKey === '1m') {
    const factors = isUp
      ? [-0.068, -0.052, -0.039, -0.045, -0.024, -0.014, -0.006, 0]
      : [0.054, 0.042, 0.031, 0.036, 0.02, 0.012, 0.005, 0];
    const times = ['11/04', '11/08', '11/12', '11/16', '11/20', '11/24', '11/28', '12/02'];
    const vols = [31000, 33200, 34900, 31800, 35800, 36900, 35400, 38420];
    return {
      labels: ['11/04', '11/14', '11/24', '12/02'],
      refVal: basePrice * (1 + factors[0]),
      points: times.map((t, i) => ({
        t,
        v: basePrice * (1 + factors[i]),
        vol: vols[i],
      })),
    };
  }
  const factors3m = isUp
    ? [-0.14, -0.11, -0.125, -0.08, -0.055, -0.07, -0.035, -0.015, 0]
    : [0.11, 0.085, 0.095, 0.06, 0.04, 0.05, 0.025, 0.01, 0];
  const times3m = ['09/05', '09/18', '10/02', '10/15', '10/28', '11/08', '11/18', '11/26', '12/02'];
  const vols3m = [29000, 31200, 33500, 34100, 36500, 32800, 35900, 37200, 38420];
  return {
    labels: ['09/05', '10/02', '11/08', '12/02'],
    refVal: basePrice * (1 + factors3m[0]),
    points: times3m.map((t, i) => ({
      t,
      v: basePrice * (1 + factors3m[i]),
      vol: vols3m[i],
    })),
  };
}

export function StockDetailPage({
  stockKey,
  stock,
  isWatched,
  onToggleWatchlist,
  onBackToWatchlist,
  onOpenArticle,
  getComments,
  onAddComment,
  onToggleLike,
}: StockDetailPageProps) {
  const [activeRange, setActiveRange] = useState<StockRangeKey>('1d');
  const [newsFilter, setNewsFilter] = useState<'all' | NewsCategory>('all');

  const basePrice = parseNumericPrice(stock.price);
  const prevClose =
    stock.ticker === '2330'
      ? 1040
      : stock.isUp
      ? basePrice * 0.986
      : basePrice * 1.012;

  const series = useMemo(
    () => buildStockSeries(activeRange, basePrice, prevClose, stock.isUp),
    [activeRange, basePrice, prevClose, stock.isUp]
  );

  const metrics = useMemo(() => getStockTradingMetrics(stock), [stock]);

  const filteredNews =
    newsFilter === 'all'
      ? stock.news
      : stock.news.filter((n) => n.category === newsFilter);

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-section">
      {/* Contextual Back Navigation */}
      <div className="flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={onBackToWatchlist}
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_back
          </span>
          <span>返回自選股追蹤</span>
        </button>

        <span
          className={
            isWatched
              ? 'px-3 py-1 rounded-full bg-accent-soft text-light-on-tertiary-container font-label text-label-sm'
              : 'px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm'
          }
        >
          {isWatched ? '已收藏個股' : '未收藏個股'}
        </span>
      </div>

      {/* Stock Hero & Chart Card */}
      <section
        aria-labelledby="stock-detail-heading"
        className="bg-light-surface-container-lowest rounded-lg p-gutter-xl border border-light-outline-variant/60 flex flex-col gap-gutter-lg"
      >
        <div className="flex flex-wrap items-start justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-md">
            <div className="px-3.5 py-2.5 rounded bg-light-surface-container-low border border-light-outline-variant/60">
              <span className="font-mono text-mono-lg text-light-primary tabular-nums">
                {stock.ticker}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h1
                  id="stock-detail-heading"
                  className="font-display text-display-lg text-light-on-surface"
                >
                  {stock.name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm">
                  {stock.sector}
                </span>
              </div>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {stock.ticker === '2330'
                  ? 'TWSE: 2330 · 2026/12/02 13:30 收盤'
                  : `${stock.ticker} · 2026/12/02 收盤參考`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-lg">
            <div className="flex items-baseline gap-gutter-md">
              <span
                className={`font-mono text-mono-lg tabular-nums ${
                  stock.isUp ? 'text-gain' : 'text-loss'
                }`}
              >
                {stock.price}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-mono text-mono-sm tabular-nums ${
                  stock.isUp ? 'bg-gain-soft text-gain' : 'bg-loss-soft text-loss'
                }`}
              >
                {stock.change}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onToggleWatchlist(stockKey)}
              className={
                isWatched
                  ? 'inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-accent-soft text-light-on-tertiary-container transition-colors duration-state-change cursor-pointer'
                  : 'inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-container transition-colors duration-state-change cursor-pointer'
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

        {/* Intraday Chart + Key Trading Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
          <InteractiveTrendChart
            ariaLabel="互動式個股股價走勢圖"
            rangeGroupAriaLabel="走勢時間區間"
            ranges={STOCK_RANGES}
            activeRange={activeRange}
            onRangeChange={setActiveRange}
            points={series.points}
            axisLabels={series.labels}
            refVal={series.refVal}
            isUp={stock.isUp}
            defaultReadoutText={`移動游標可查價 · 參考基準 ${series.refVal.toLocaleString(
              'en-US',
              { minimumFractionDigits: 2, maximumFractionDigits: 2 }
            )}`}
            hoverPrefix="價格"
            volumeFormatter={(v) => v.toLocaleString('en-US')}
          />

          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="bg-light-surface-container-low rounded-md p-gutter-md border border-light-outline-variant/40 flex flex-col justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">開盤價</span>
              <span
                className={`font-mono text-title-lg tabular-nums ${
                  stock.isUp ? 'text-gain' : 'text-loss'
                }`}
              >
                {metrics.open}
              </span>
            </div>
            <div className="bg-light-surface-container-low rounded-md p-gutter-md border border-light-outline-variant/40 flex flex-col justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                成交張數
              </span>
              <span className="font-mono text-title-lg text-light-on-surface tabular-nums">
                {metrics.volume}
              </span>
            </div>
            <div className="bg-light-surface-container-low rounded-md p-gutter-md border border-light-outline-variant/40 flex flex-col justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                今日最高
              </span>
              <span className="font-mono text-title-lg text-gain tabular-nums">{metrics.high}</span>
            </div>
            <div className="bg-light-surface-container-low rounded-md p-gutter-md border border-light-outline-variant/40 flex flex-col justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                今日最低
              </span>
              <span className="font-mono text-title-lg text-light-on-surface tabular-nums">
                {metrics.low}
              </span>
            </div>
            <div className="bg-light-surface-container-low rounded-md p-gutter-md border border-light-outline-variant/40 flex flex-col justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">本益比</span>
              <span className="font-mono text-title-lg text-light-on-surface tabular-nums">
                {metrics.pe}
              </span>
            </div>
            <div className="bg-light-surface-container-low rounded-md p-gutter-md border border-light-outline-variant/40 flex flex-col justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                現金殖利率
              </span>
              <span className="font-mono text-title-lg text-light-on-surface tabular-nums">
                {metrics.yieldRate}
              </span>
            </div>
          </div>
        </div>

        {/* Institutional Investors Snapshot */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md pt-gutter-sm border-t border-light-outline-variant/40">
          <div className="flex items-center justify-between px-gutter-md py-gutter-sm rounded bg-light-surface-container-low">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              外資買賣超
            </span>
            <span
              className={`font-mono text-mono-sm tabular-nums ${
                metrics.foreignNet.startsWith('-') ? 'text-loss' : 'text-gain'
              }`}
            >
              {metrics.foreignNet}
            </span>
          </div>
          <div className="flex items-center justify-between px-gutter-md py-gutter-sm rounded bg-light-surface-container-low">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              投信買賣超
            </span>
            <span className="font-mono text-mono-sm text-gain tabular-nums">
              {metrics.trustNet}
            </span>
          </div>
          <div className="flex items-center justify-between px-gutter-md py-gutter-sm rounded bg-light-surface-container-low">
            <span className="font-label text-label-lg text-light-on-surface-variant">
              自營商買賣超
            </span>
            <span
              className={`font-mono text-mono-sm tabular-nums ${
                metrics.dealerNet.startsWith('-') ? 'text-loss' : 'text-gain'
              }`}
            >
              {metrics.dealerNet}
            </span>
          </div>
        </div>
      </section>

      {/* Stock News Feed */}
      <section aria-labelledby="detail-news-heading" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <h2
              id="detail-news-heading"
              className="font-headline text-headline-md text-light-on-surface"
            >
              {stock.name} ({stock.ticker}) 相關即時新聞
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
                key={`${stock.ticker}-detail-${idx}`}
                item={item}
                onSelect={() =>
                  onOpenArticle({
                    stock: { ticker: stock.ticker, name: stock.name },
                    item,
                    categoryBadge: `${stock.ticker} ${stock.name} · ${item.category}`,
                  })
                }
              />
            ))
          )}
        </div>
      </section>

      {/* Stock Community Discussion (股友討論區) */}
      <StockDiscussion
        ticker={stock.ticker}
        name={stock.name}
        comments={getComments(stock.ticker)}
        onAddComment={onAddComment}
        onToggleLike={onToggleLike}
        placeholderMode="nameFirst"
      />
    </main>
  );
}

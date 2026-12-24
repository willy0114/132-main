import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArticleModal, type ArticleModalPayload } from './components/ArticleModal';
import { Header } from './components/Header';
import {
  buildDynamicStock,
  DEFAULT_ALERT_RULES,
  DEFAULT_COMMENTS,
  DEFAULT_DIGESTS,
  EXTRA_STOCKS,
  INITIAL_STOCK_DB,
} from './data/stocks';
import { AlertsSettingsPage } from './pages/AlertsSettingsPage';
import { StockDetailPage } from './pages/StockDetailPage';
import { StockNewsPage } from './pages/StockNewsPage';
import { WatchlistPage } from './pages/WatchlistPage';
import type {
  AlertRule,
  AlertRuleType,
  AppRoute,
  DigestSetting,
  DiscussionComment,
  DiscussionStance,
  StockRecord,
  StockSearchItem,
} from './types/stock';

const WATCHLIST_STORAGE_KEY = 'twstock_watchlist_v1';
const DIGESTS_STORAGE_KEY = 'twstock_digests_v1';
const RULES_STORAGE_KEY = 'twstock_alert_rules_v1';

function loadJsonFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>('news');
  const [activeNewsSection, setActiveNewsSection] = useState<'market' | 'search'>('market');
  const [scrollTarget, setScrollTarget] = useState<'market' | 'search' | null>(null);

  const [stockCatalog, setStockCatalog] = useState<Record<string, StockRecord>>(() => {
    const base: Record<string, StockRecord> = { ...INITIAL_STOCK_DB };
    const savedWatchlist = loadJsonFromStorage<string[]>(WATCHLIST_STORAGE_KEY, ['2330', '2454', '2317']);
    savedWatchlist.forEach((code) => {
      if (!base[code]) {
        const extra = EXTRA_STOCKS[code];
        base[code] = buildDynamicStock(code, extra ? extra.name : code, extra || null);
      }
    });
    return base;
  });

  const [selectedStockKey, setSelectedStockKey] = useState<string>('2330');
  const [detailStockKey, setDetailStockKey] = useState<string>('2330');
  const [isEmptySearch, setIsEmptySearch] = useState<boolean>(false);

  const [watchlist, setWatchlist] = useState<string[]>(() =>
    loadJsonFromStorage<string[]>(WATCHLIST_STORAGE_KEY, ['2330', '2454', '2317'])
  );

  const [digests, setDigests] = useState<DigestSetting[]>(() =>
    loadJsonFromStorage<DigestSetting[]>(DIGESTS_STORAGE_KEY, DEFAULT_DIGESTS)
  );

  const [rules, setRules] = useState<AlertRule[]>(() =>
    loadJsonFromStorage<AlertRule[]>(RULES_STORAGE_KEY, DEFAULT_ALERT_RULES)
  );

  const [commentsByTicker, setCommentsByTicker] = useState<Record<string, DiscussionComment[]>>({});
  const [modalArticle, setModalArticle] = useState<ArticleModalPayload | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(watchlist));
    } catch {
      // Ignore storage quota issues
    }
  }, [watchlist]);

  useEffect(() => {
    try {
      localStorage.setItem(DIGESTS_STORAGE_KEY, JSON.stringify(digests));
    } catch {
      // Ignore storage quota issues
    }
  }, [digests]);

  useEffect(() => {
    try {
      localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(rules));
    } catch {
      // Ignore storage quota issues
    }
  }, [rules]);

  const pageTitles: Record<AppRoute, string> = {
    news: '台股快訊 — 個股新聞搜尋',
    watchlist: '台股快訊 — 自選股追蹤',
    detail: `台股快訊 — ${detailStockKey} ${stockCatalog[detailStockKey]?.name || ''}`,
    alerts: '台股快訊 — 警示與推播設定',
  };

  useEffect(() => {
    document.title = pageTitles[route];
  }, [route, detailStockKey, stockCatalog]);

  const allSearchItems = useMemo<StockSearchItem[]>(() => {
    const items: StockSearchItem[] = [];
    const seen = new Set<string>();
    Object.keys(stockCatalog).forEach((code) => {
      const s = stockCatalog[code];
      seen.add(code);
      items.push({
        code,
        name: s.name,
        sector: s.sector,
        price: s.price,
        change: s.change,
        isUp: s.isUp,
      });
    });
    Object.keys(EXTRA_STOCKS).forEach((code) => {
      if (seen.has(code)) return;
      const s = EXTRA_STOCKS[code];
      seen.add(code);
      items.push({
        code,
        name: s.name,
        sector: s.sector,
        price: s.price,
        change: s.change,
        isUp: s.isUp,
      });
    });
    return items;
  }, [stockCatalog]);

  const resolveOrCreateStockKey = useCallback(
    (rawQuery: string): string | null => {
      const q = (rawQuery || '').trim().toLowerCase();
      if (!q) return null;

      for (const key of Object.keys(stockCatalog)) {
        const s = stockCatalog[key];
        if (q.includes(key.toLowerCase()) || q.includes(s.name.toLowerCase())) {
          return key;
        }
      }

      for (const code of Object.keys(EXTRA_STOCKS)) {
        const item = EXTRA_STOCKS[code];
        if (q.includes(code.toLowerCase()) || q.includes(item.name.toLowerCase())) {
          const created = buildDynamicStock(code, item.name, item);
          setStockCatalog((prev) => ({ ...prev, [code]: created }));
          return code;
        }
      }

      const clean = rawQuery.trim();
      const codeMatch = clean.match(/\b[A-Za-z]{1,5}\b|\d{4,6}[A-Za-z]?/);
      const ticker = codeMatch ? codeMatch[0].toUpperCase() : '';
      const namePart = clean.replace(/\b[A-Za-z]{1,5}\b|\d{4,6}[A-Za-z]?/, '').trim() || clean;
      const customKey = ticker || namePart;
      const created = buildDynamicStock(ticker || '全球', namePart, null);
      setStockCatalog((prev) => ({ ...prev, [customKey]: created }));
      return customKey;
    },
    [stockCatalog]
  );

  const handleSelectStockOnNews = useCallback(
    (rawQuery: string): boolean => {
      const key = resolveOrCreateStockKey(rawQuery);
      if (!key) {
        setIsEmptySearch(true);
        return false;
      }
      setIsEmptySearch(false);
      setSelectedStockKey(key);
      return true;
    },
    [resolveOrCreateStockKey]
  );

  const handleAddToWatchlist = useCallback(
    (rawQuery: string): boolean => {
      const key = resolveOrCreateStockKey(rawQuery);
      if (!key) return false;
      setWatchlist((prev) => (prev.includes(key) ? prev : [...prev, key]));
      return true;
    },
    [resolveOrCreateStockKey]
  );

  const handleToggleWatchlist = useCallback((ticker: string) => {
    setWatchlist((prev) =>
      prev.includes(ticker) ? prev.filter((t) => t !== ticker) : [...prev, ticker]
    );
  }, []);

  const handleRemoveFromWatchlist = useCallback((ticker: string) => {
    setWatchlist((prev) => prev.filter((t) => t !== ticker));
  }, []);

  const handleOpenDetail = useCallback((ticker: string) => {
    setDetailStockKey(ticker);
    setRoute('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigate = useCallback((targetRoute: AppRoute, section?: 'market' | 'search') => {
    setRoute(targetRoute);
    if (targetRoute === 'news') {
      const targetSec = section || 'market';
      setActiveNewsSection(targetSec);
      setScrollTarget(targetSec);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleScrollHandled = useCallback(() => {
    setScrollTarget(null);
  }, []);

  const getComments = useCallback(
    (ticker: string): DiscussionComment[] => {
      if (commentsByTicker[ticker]) return commentsByTicker[ticker];
      const loaded = loadJsonFromStorage<DiscussionComment[] | null>(
        `twstock_comments_${ticker}`,
        null
      );
      if (Array.isArray(loaded)) return loaded;
      return DEFAULT_COMMENTS.map((c, idx) => ({ ...c, id: `${ticker}-default-${idx}` }));
    },
    [commentsByTicker]
  );

  const saveComments = useCallback((ticker: string, nextList: DiscussionComment[]) => {
    setCommentsByTicker((prev) => ({ ...prev, [ticker]: nextList }));
    try {
      localStorage.setItem(`twstock_comments_${ticker}`, JSON.stringify(nextList));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleAddComment = useCallback(
    (ticker: string, stance: DiscussionStance, text: string) => {
      const current = getComments(ticker);
      const next: DiscussionComment[] = [
        {
          id: `comment-${Date.now()}`,
          author: '我的觀點',
          time: '剛剛',
          stance,
          text,
          likes: 0,
          liked: false,
        },
        ...current,
      ];
      saveComments(ticker, next);
    },
    [getComments, saveComments]
  );

  const handleToggleLike = useCallback(
    (ticker: string, commentId: string) => {
      const current = getComments(ticker);
      const next = current.map((c) => {
        if (c.id !== commentId) return c;
        const liked = !c.liked;
        return { ...c, liked, likes: c.likes + (liked ? 1 : -1) };
      });
      saveComments(ticker, next);
    },
    [getComments, saveComments]
  );

  const handleToggleDigest = useCallback((id: string) => {
    setDigests((prev) =>
      prev.map((d) => (d.id === id ? { ...d, enabled: !d.enabled } : d))
    );
  }, []);

  const handleAddRule = useCallback((stock: string, type: AlertRuleType, value: string) => {
    setRules((prev) => [
      { id: `rule-${Date.now()}`, stock, type, value, active: true },
      ...prev,
    ]);
  }, []);

  const handleToggleRule = useCallback((id: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r))
    );
  }, []);

  const handleDeleteRule = useCallback((id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const selectedStock = stockCatalog[selectedStockKey] || stockCatalog['2330'];
  const detailStock = stockCatalog[detailStockKey] || stockCatalog['2330'];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body antialiased">
      <Header
        route={route}
        activeNewsSection={activeNewsSection}
        onNavigate={handleNavigate}
      />

      {route === 'news' && (
        <StockNewsPage
          selectedStockKey={selectedStockKey}
          selectedStock={selectedStock}
          allSearchItems={allSearchItems}
          watchlist={watchlist}
          isEmptySearch={isEmptySearch}
          onSelectStock={handleSelectStockOnNews}
          onResetToDefaultStock={() => {
            setIsEmptySearch(false);
            setSelectedStockKey('2330');
          }}
          onToggleWatchlist={handleToggleWatchlist}
          onOpenDetail={handleOpenDetail}
          onOpenArticle={setModalArticle}
          getComments={getComments}
          onAddComment={handleAddComment}
          onToggleLike={handleToggleLike}
          scrollTarget={scrollTarget}
          onScrollHandled={handleScrollHandled}
        />
      )}

      {route === 'watchlist' && (
        <WatchlistPage
          trackedTickers={watchlist}
          stockCatalog={stockCatalog}
          allSearchItems={allSearchItems}
          onAddStock={handleAddToWatchlist}
          onRemoveStock={handleRemoveFromWatchlist}
          onOpenDetail={handleOpenDetail}
          onOpenArticle={setModalArticle}
          onGoToSearch={() => handleNavigate('news', 'search')}
        />
      )}

      {route === 'detail' && (
        <StockDetailPage
          stockKey={detailStockKey}
          stock={detailStock}
          isWatched={watchlist.includes(detailStockKey)}
          onToggleWatchlist={handleToggleWatchlist}
          onBackToWatchlist={() => handleNavigate('watchlist')}
          onOpenArticle={setModalArticle}
          getComments={getComments}
          onAddComment={handleAddComment}
          onToggleLike={handleToggleLike}
        />
      )}

      {route === 'alerts' && (
        <AlertsSettingsPage
          digests={digests}
          rules={rules}
          stockCatalog={stockCatalog}
          trackedTickers={watchlist}
          onToggleDigest={handleToggleDigest}
          onAddRule={handleAddRule}
          onToggleRule={handleToggleRule}
          onDeleteRule={handleDeleteRule}
        />
      )}

      <ArticleModal article={modalArticle} onClose={() => setModalArticle(null)} />
    </div>
  );
}

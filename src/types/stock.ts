export type NewsCategory = '法說與財報' | '產業動態' | '法人籌碼';

export type DiscussionStance = '看多' | '觀望' | '看空';

export interface NewsItem {
  title: string;
  source: string;
  time: string;
  category: NewsCategory;
  summary: string;
  image?: string;
  caption?: string;
  fullBody?: string[];
}

export interface StockRecord {
  ticker: string;
  name: string;
  sector: string;
  price: string;
  change: string;
  isUp: boolean;
  news: NewsItem[];
}

export interface StockSearchItem {
  code: string;
  name: string;
  sector: string;
  price: string;
  change: string;
  isUp: boolean;
}

export interface ChartPoint {
  t: string;
  v: number;
  vol: number;
}

export interface MarketRangeData {
  labels: string[];
  points: ChartPoint[];
}

export type MarketRangeKey = '1d' | '5d' | '1m';
export type StockRangeKey = '1d' | '5d' | '1m' | '3m';
export type MarketIndexKey = 'TAIEX' | 'SP500' | 'NASDAQ' | 'N225' | 'HSI';

export interface MarketIndexData {
  key: MarketIndexKey;
  shortLabel: string;
  chipSummary: string;
  title: string;
  sublabel: string;
  price: string;
  change: string;
  isUp: boolean;
  volume: string;
  prevClose: number;
  ranges: Record<MarketRangeKey, MarketRangeData>;
}

export interface DiscussionComment {
  id: string;
  author: string;
  time: string;
  stance: DiscussionStance;
  text: string;
  likes: number;
  liked: boolean;
}

export interface DigestSetting {
  id: string;
  title: string;
  description: string;
  ariaLabel: string;
  enabled: boolean;
}

export type AlertRuleType =
  | '價格突破'
  | '價格跌破'
  | '單日漲跌幅超過'
  | '重大新聞推播';

export interface AlertRule {
  id: string;
  stock: string;
  type: AlertRuleType;
  value: string;
  active: boolean;
}

export type AppRoute = 'news' | 'watchlist' | 'detail' | 'alerts';

import { useState, type FormEvent } from 'react';
import type { AlertRule, AlertRuleType, DigestSetting, StockRecord } from '../types/stock';

interface AlertsSettingsPageProps {
  digests: DigestSetting[];
  rules: AlertRule[];
  stockCatalog: Record<string, StockRecord>;
  trackedTickers: string[];
  onToggleDigest: (id: string) => void;
  onAddRule: (stock: string, type: AlertRuleType, value: string) => void;
  onToggleRule: (id: string) => void;
  onDeleteRule: (id: string) => void;
}

const RULE_TYPES: AlertRuleType[] = [
  '價格突破',
  '價格跌破',
  '單日漲跌幅超過',
  '重大新聞推播',
];

export function AlertsSettingsPage({
  digests,
  rules,
  stockCatalog,
  trackedTickers,
  onToggleDigest,
  onAddRule,
  onToggleRule,
  onDeleteRule,
}: AlertsSettingsPageProps) {
  const stockOptions = Array.from(
    new Set([
      '2330 台積電',
      '2454 聯發科',
      '2317 鴻海',
      '2603 長榮',
      '2881 富邦金',
      ...trackedTickers
        .map((t) => stockCatalog[t])
        .filter(Boolean)
        .map((s) => `${s.ticker} ${s.name}`),
    ])
  );

  const [selectedStock, setSelectedStock] = useState(stockOptions[0] || '2330 台積電');
  const [selectedType, setSelectedType] = useState<AlertRuleType>('價格突破');
  const [ruleValue, setRuleValue] = useState('');

  const activeCount = rules.filter((r) => r.active).length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = ruleValue.trim();
    if (!trimmed) return;
    onAddRule(selectedStock, selectedType, trimmed);
    setRuleValue('');
  };

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-page-margin py-gutter-xl flex flex-col gap-section">
      {/* Page Title */}
      <section
        aria-labelledby="alerts-heading"
        className="bg-light-surface-container-lowest rounded-lg p-gutter-xl border border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-gutter-xs">
          <h1 id="alerts-heading" className="font-display text-display-lg text-light-on-surface">
            警示與推播設定
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            自訂每日大盤摘要時段與個股到價、重大新聞即時推播條件
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-light-surface-container-low text-light-primary font-mono text-mono-sm tabular-nums">
          啟用中 {activeCount} 項規則
        </span>
      </section>

      {/* Global Digest Toggles */}
      <section
        aria-labelledby="digest-heading"
        className="bg-light-surface-container-lowest rounded-lg p-gutter-xl border border-light-outline-variant/60 flex flex-col gap-gutter-md"
      >
        <h2 id="digest-heading" className="font-headline text-headline-md text-light-on-surface">
          每日市場新聞推播
        </h2>

        <div className="grid grid-cols-1 gap-gutter-sm">
          {digests.map((digest) => (
            <div
              key={digest.id}
              className="flex items-center justify-between gap-gutter-md p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant/40"
            >
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-light-on-surface">
                  {digest.title}
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  {digest.description}
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={digest.enabled}
                aria-label={digest.ariaLabel}
                onClick={() => onToggleDigest(digest.id)}
                className={
                  digest.enabled
                    ? 'w-12 h-7 rounded-full bg-light-primary p-1 transition-colors duration-state-change flex items-center justify-end shrink-0 cursor-pointer'
                    : 'w-12 h-7 rounded-full bg-light-surface-container-high p-1 transition-colors duration-state-change flex items-center justify-start shrink-0 cursor-pointer'
                }
              >
                <span
                  className={
                    digest.enabled
                      ? 'w-5 h-5 rounded-full bg-light-on-primary'
                      : 'w-5 h-5 rounded-full bg-light-surface-container-lowest'
                  }
                />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Stock Alert Rules */}
      <section aria-labelledby="rules-heading" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <h2 id="rules-heading" className="font-headline text-headline-md text-light-on-surface">
            個股到價與新聞警示規則
          </h2>
        </div>

        {/* Add Rule Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest rounded-md p-gutter-lg border border-light-outline-variant/60 grid grid-cols-1 md:grid-cols-4 gap-gutter-md items-end"
        >
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              選擇股票
            </span>
            <select
              value={selectedStock}
              onChange={(e) => setSelectedStock(e.target.value)}
              className="h-11 rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-3 font-body text-body-md focus:border-light-primary focus:ring-light-primary"
            >
              {stockOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              觸發條件
            </span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as AlertRuleType)}
              className="h-11 rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-3 font-body text-body-md focus:border-light-primary focus:ring-light-primary"
            >
              {RULE_TYPES.map((rt) => (
                <option key={rt} value={rt}>
                  {rt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              設定數值 / 關鍵字
            </span>
            <input
              type="text"
              required
              value={ruleValue}
              onChange={(e) => setRuleValue(e.target.value)}
              placeholder="例如：1,080 元 或 3%"
              className="h-11 rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-3 font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:ring-light-primary"
            />
          </label>

          <button
            type="submit"
            className="h-11 px-gutter-lg rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change cursor-pointer"
          >
            新增警示規則
          </button>
        </form>

        {/* Rules List */}
        <div className="grid grid-cols-1 gap-gutter-md">
          {rules.length === 0 ? (
            <div className="bg-light-surface-container-lowest rounded-md p-gutter-lg border border-light-outline-variant/60 text-center font-body text-body-md text-light-on-surface-variant">
              目前尚未設定個股警示規則，請使用上方表單新增。
            </div>
          ) : (
            rules.map((rule) => (
              <article
                key={rule.id}
                className="bg-light-surface-container-lowest rounded-md p-gutter-lg border border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md">
                  <span className="px-3 py-1 rounded bg-light-surface-container-low text-light-primary font-mono text-mono-sm tabular-nums">
                    {rule.stock}
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-title text-title-md text-light-on-surface">
                      {rule.type}
                    </span>
                    <span className="font-body text-body-md text-light-on-surface-variant">
                      條件：{rule.value}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-gutter-md">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={rule.active}
                    aria-label="切換規則狀態"
                    onClick={() => onToggleRule(rule.id)}
                    className={
                      rule.active
                        ? 'w-12 h-7 rounded-full bg-light-primary justify-end p-1 transition-colors duration-state-change flex items-center cursor-pointer'
                        : 'w-12 h-7 rounded-full bg-light-surface-container-high justify-start p-1 transition-colors duration-state-change flex items-center cursor-pointer'
                    }
                  >
                    <span
                      className={
                        rule.active
                          ? 'w-5 h-5 rounded-full bg-light-on-primary'
                          : 'w-5 h-5 rounded-full bg-light-surface-container-lowest'
                      }
                    />
                  </button>

                  <button
                    type="button"
                    aria-label="刪除規則"
                    onClick={() => onDeleteRule(rule.id)}
                    className="w-9 h-9 rounded-full text-light-outline hover:bg-light-surface-container hover:text-light-on-surface flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      delete
                    </span>
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}

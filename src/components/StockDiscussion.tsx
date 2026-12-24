import { useState, type FormEvent } from 'react';
import type { DiscussionComment, DiscussionStance } from '../types/stock';

interface StockDiscussionProps {
  ticker: string;
  name: string;
  comments: DiscussionComment[];
  onAddComment: (ticker: string, stance: DiscussionStance, text: string) => void;
  onToggleLike: (ticker: string, commentId: string) => void;
  placeholderMode?: 'codeFirst' | 'nameFirst';
}

const STANCE_FILTERS: Array<{ key: 'all' | DiscussionStance; label: string }> = [
  { key: 'all', label: '全部留言' },
  { key: '看多', label: '看多' },
  { key: '觀望', label: '觀望' },
  { key: '看空', label: '看空' },
];

const POST_STANCES: DiscussionStance[] = ['看多', '觀望', '看空'];

function stanceBadgeClass(stance: DiscussionStance) {
  if (stance === '看多') return 'bg-gain-soft text-gain';
  if (stance === '看空') return 'bg-loss-soft text-loss';
  return 'bg-light-surface-container-low text-light-on-surface-variant';
}

export function StockDiscussion({
  ticker,
  name,
  comments,
  onAddComment,
  onToggleLike,
  placeholderMode = 'codeFirst',
}: StockDiscussionProps) {
  const [stanceFilter, setStanceFilter] = useState<'all' | DiscussionStance>('all');
  const [postStance, setPostStance] = useState<DiscussionStance>('看多');
  const [text, setText] = useState('');

  const filteredComments =
    stanceFilter === 'all'
      ? comments
      : comments.filter((c) => c.stance === stanceFilter);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAddComment(ticker, postStance, trimmed);
    setText('');
    setStanceFilter('all');
  };

  const placeholder =
    placeholderMode === 'nameFirst'
      ? `分享你對 ${name} (${ticker}) 走勢或新聞的看法...`
      : `分享你對 ${ticker} ${name} 走勢或新聞的看法...`;

  return (
    <section aria-labelledby="discussion-heading" className="flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <h2 id="discussion-heading" className="font-headline text-headline-md text-light-on-surface">
            股友討論區
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-mono text-mono-sm tabular-nums">
            {filteredComments.length} 則
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="討論觀點篩選">
          {STANCE_FILTERS.map((f) => {
            const active = stanceFilter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={active}
                onClick={() => setStanceFilter(f.key)}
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

      <form
        onSubmit={handleSubmit}
        className="bg-light-surface-container-lowest rounded-md p-gutter-lg border border-light-outline-variant/60 flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-lg text-light-on-surface">發表你的看法</span>
          <div className="flex items-center gap-gutter-xs" role="group" aria-label="選擇多空觀點">
            {POST_STANCES.map((st) => {
              const active = postStance === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setPostStance(st)}
                  className={
                    active
                      ? `px-3 py-1 rounded-full ${stanceBadgeClass(st)} ring-1 ring-light-primary font-label text-label-sm transition-colors duration-state-change cursor-pointer`
                      : 'px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-sm transition-colors duration-state-change cursor-pointer'
                  }
                >
                  {st}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-stretch gap-gutter-md">
          <label htmlFor={`discussion-input-${ticker}`} className="sr-only">
            輸入討論內容
          </label>
          <input
            id={`discussion-input-${ticker}`}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={placeholder}
            className="flex-1 min-w-[240px] h-11 px-gutter-md rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 transition-colors duration-state-change"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-gutter-xs h-11 px-gutter-lg rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              send
            </span>
            <span>發布留言</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-gutter-md items-stretch">
        {filteredComments.length === 0 ? (
          <div className="bg-light-surface-container-lowest rounded-md p-gutter-lg border border-light-outline-variant/60 text-center font-body text-body-md text-light-on-surface-variant">
            目前沒有「{stanceFilter}」觀點的留言，歡迎發表第一則看法！
          </div>
        ) : (
          filteredComments.map((c) => (
            <article
              key={c.id}
              className="bg-light-surface-container-lowest rounded-md p-gutter-lg border border-light-outline-variant/60 flex flex-col gap-gutter-sm"
            >
              <header className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span className="font-title text-title-md text-light-on-surface">{c.author}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full ${stanceBadgeClass(
                      c.stance
                    )} font-label text-label-sm`}
                  >
                    {c.stance}
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {c.time === '剛剛' ? '剛剛' : `今天 ${c.time}`}
                </span>
              </header>

              <p className="font-body text-body-md text-light-on-surface text-pretty">{c.text}</p>

              <footer className="flex items-center justify-end pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => onToggleLike(ticker, c.id)}
                  className={
                    c.liked
                      ? 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-mono text-mono-sm tabular-nums transition-colors duration-state-change cursor-pointer'
                      : 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container font-mono text-mono-sm tabular-nums transition-colors duration-state-change cursor-pointer'
                  }
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    thumb_up
                  </span>
                  <span>{c.likes}</span>
                </button>
              </footer>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

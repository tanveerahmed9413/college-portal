import { ChevronLeft, ChevronRight } from 'lucide-react';

// 1 … 4 5 [6] 7 8 … 20 jaisa compact page list
const pageList = (page, pages) => {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const out = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pages - 1, page + 1);
  if (start > 2) out.push('…');
  for (let i = start; i <= end; i++) out.push(i);
  if (end < pages - 1) out.push('…');
  out.push(pages);
  return out;
};

const btn =
  'flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40';

/**
 * Reusable pagination bar.
 * Props: page, pages, total, pageSize, onPage(n), onPageSize(n)?, sizes?
 * (usePagination() ka return value seedha spread kar sakte ho: <Pagination {...pg} />)
 */
export default function Pagination({
  page,
  pages,
  total,
  pageSize,
  onPage,
  onPageSize,
  sizes = [10, 25, 50],
  className = '',
}) {
  if (!total || total <= Math.min(pageSize, ...sizes)) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div
      className={`flex flex-col gap-3 border-t border-slate-100 bg-slate-50/40 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="flex items-center gap-3">
        <span className="font-medium">
          {from}–{to} of {total}
        </span>
        {onPageSize && (
          <label className="flex items-center gap-1.5">
            <span className="text-slate-400">Rows</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSize(Number(e.target.value))}
              className="rounded-lg bg-white px-2 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              {[...new Set([...sizes, pageSize])].sort((a, b) => a - b).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          className={`${btn} text-slate-500 hover:bg-white hover:text-indigo-600 hover:shadow-sm`}
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          title="Previous"
          aria-label="Previous page"
        >
          <ChevronLeft size={15} />
        </button>

        {pageList(page, pages).map((p, i) =>
          p === '…' ? (
            <span key={`dots-${i}`} className="px-1 text-slate-400">
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPage(p)}
              aria-current={p === page ? 'page' : undefined}
              className={`${btn} ${
                p === page
                  ? 'bg-indigo-500 text-white shadow-sm shadow-indigo-200'
                  : 'text-slate-600 hover:bg-white hover:text-indigo-600 hover:shadow-sm'
              }`}
            >
              {p}
            </button>
          )
        )}

        <button
          className={`${btn} text-slate-500 hover:bg-white hover:text-indigo-600 hover:shadow-sm`}
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          title="Next"
          aria-label="Next page"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

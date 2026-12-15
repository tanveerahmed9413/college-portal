import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { get } from '../../utils/format';
import { SectionLoader } from './Loader';
import EmptyState from './EmptyState';

/**
 * columns: [{ key, label, render?(row), className? }]
 * actions: (row) => ReactNode   (last column)
 * searchKeys: ['user.name', 'rollNo']  (client-side search)
 */
export default function DataTable({
  columns,
  rows = [],
  loading,
  searchKeys = [],
  searchPlaceholder = 'Search...',
  pageSize = 10,
  actions,
  toolbar,
  emptyTitle = 'No records found',
  emptyText,
  rowClass,
}) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s || !searchKeys.length) return rows;
    return rows.filter((r) =>
      searchKeys.some((k) => String(get(r, k) ?? '').toLowerCase().includes(s))
    );
  }, [rows, q, searchKeys]);

  useEffect(() => setPage(1), [q, rows.length]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const slice = filtered.slice((page - 1) * pageSize, page * pageSize);
  const showBar = searchKeys.length > 0 || toolbar;

  return (
    <div className="animate-fade-up overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
      {showBar && (
        <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          {searchKeys.length > 0 ? (
            <div className="relative w-full sm:max-w-xs">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                className="w-full rounded-full bg-white py-2 pl-9 pr-4 text-sm text-slate-700 ring-1 ring-slate-100 transition-all placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                placeholder={searchPlaceholder}
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          ) : (
            <span />
          )}
          {toolbar && <div className="flex flex-wrap items-center gap-2">{toolbar}</div>}
        </div>
      )}

      {loading ? (
        <div className="p-6">
          <SectionLoader />
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-6">
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/40 p-8">
            <EmptyState
              title={emptyTitle}
              text={emptyText || (q ? 'Try a different search term.' : undefined)}
            />
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-0">
            <thead>
              <tr>
                {columns.map((c, idx) => (
                  <th
                    key={c.key || c.label}
                    className={`sticky top-0 z-10 border-b border-slate-100 bg-slate-50/70 px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 ${
                      idx === 0 ? 'rounded-tl-2xl' : ''
                    } ${c.className || ''}`}
                  >
                    {c.label}
                  </th>
                ))}
                {actions && (
                  <th className="sticky top-0 z-10 border-b border-slate-100 bg-slate-50/70 px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500 rounded-tr-2xl">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {slice.map((row, i) => (
                <tr
                  key={row._id || row.id || i}
                  className={`transition-colors hover:bg-indigo-50/30 ${
                    rowClass ? rowClass(row) : ''
                  }`}
                >
                  {columns.map((c, idx) => (
                    <td
                      key={c.key || c.label}
                      className={`border-b border-slate-100/70 px-4 py-3.5 align-middle text-sm text-slate-700 ${
                        idx === 0 ? '' : ''
                      } ${c.className || ''}`}
                    >
                      {c.render ? c.render(row) : get(row, c.key) ?? '-'}
                    </td>
                  ))}
                  {actions && (
                    <td className="border-b border-slate-100/70 px-4 py-3.5 align-middle text-right">
                      <div className="flex justify-end gap-1">{actions(row)}</div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && filtered.length > pageSize && (
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/40 px-4 py-3 text-xs text-slate-500">
          <span className="font-medium">
            {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of{' '}
            {filtered.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-indigo-600 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              title="Previous"
            >
              <ChevronLeft size={15} />
            </button>
            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-100">
              {page} / {pages}
            </span>
            <button
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-indigo-600 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
              disabled={page === pages}
              onClick={() => setPage((p) => p + 1)}
              title="Next"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
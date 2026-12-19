import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { get } from '../../utils/format';
import { SectionLoader } from './Loader';
import EmptyState from './EmptyState';
import Pagination from './Pagination';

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
  onRowClick,
  server, // server side mode: { page, pages, total, pageSize, onPage, onPageSize, search, onSearch }
}) {
  const [localQ, setLocalQ] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(pageSize);

  const q = server ? server.search : localQ;
  const setQ = server ? server.onSearch : setLocalQ;

  const filtered = useMemo(() => {
    if (server) return rows; // server pehle hi filter + paginate kar chuka hai
    const s = q.trim().toLowerCase();
    if (!s || !searchKeys.length) return rows;
    return rows.filter((r) =>
      searchKeys.some((k) => String(get(r, k) ?? '').toLowerCase().includes(s))
    );
  }, [rows, q, searchKeys, server]);

  useEffect(() => setPage(1), [q, rows.length, size]);

  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const slice = server ? filtered : filtered.slice((page - 1) * size, page * size);
  const pager = server || {
    page: Math.min(page, pages),
    pages,
    total: filtered.length,
    pageSize: size,
    onPage: setPage,
    onPageSize: setSize,
  };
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
                  onClick={(event) => { if (onRowClick && !event.target.closest('button, a, input, select, textarea')) onRowClick(row); }}
                  className={`transition-colors hover:bg-indigo-50/30 ${onRowClick ? 'cursor-pointer' : ''} ${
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

      {!loading && filtered.length > 0 && <Pagination {...pager} sizes={[10, 25, 50]} />}
    </div>
  );
}
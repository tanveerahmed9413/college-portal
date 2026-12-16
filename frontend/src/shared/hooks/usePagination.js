import { useEffect, useMemo, useState } from 'react';

/**
 * Client side pagination (card lists ke liye).
 *   const pg = usePagination(list, 9);
 *   pg.items.map(...)   +   <Pagination {...pg} />
 * List ki length badle (filter / reload) to page 1 par wapas aa jata hai.
 */
export default function usePagination(list = [], initialSize = 9) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialSize);
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));

  useEffect(() => setPage(1), [total, pageSize]);

  const safePage = Math.min(page, pages);
  const items = useMemo(
    () => list.slice((safePage - 1) * pageSize, safePage * pageSize),
    [list, safePage, pageSize]
  );

  return {
    items,
    page: safePage,
    pages,
    total,
    pageSize,
    onPage: (p) => setPage(Math.min(Math.max(p, 1), pages)),
    onPageSize: setPageSize,
    sizes: [...new Set([initialSize, initialSize * 2, initialSize * 4])],
  };
}

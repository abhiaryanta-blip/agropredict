import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import Card from './Card';

const PAGE_SIZE = 5;

export default function DataTable({
  title,
  description,
  columns,
  data,
  searchPlaceholder = 'Cari...',
  pageSize = PAGE_SIZE,
  emptyMessage = 'Tidak ada data',
  revealDelay = 0,
}) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState({ field: null, dir: 'asc' });
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    let rows = [...data];
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter((row) =>
        columns.some((col) => {
          const val = col.searchValue ? col.searchValue(row) : col.accessor?.(row);
          return String(val ?? '').toLowerCase().includes(q);
        })
      );
    }
    if (sort.field) {
      const col = columns.find((c) => c.key === sort.field);
      rows.sort((a, b) => {
        const av = col.sortValue ? col.sortValue(a) : col.accessor?.(a);
        const bv = col.sortValue ? col.sortValue(b) : col.accessor?.(b);
        if (av < bv) return sort.dir === 'asc' ? -1 : 1;
        if (av > bv) return sort.dir === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return rows;
  }, [data, search, sort, columns]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages - 1);
  const paged = filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

  const handleSort = (key, sortable) => {
    if (!sortable) return;
    setSort((s) => ({
      field: key,
      dir: s.field === key && s.dir === 'asc' ? 'desc' : 'asc',
    }));
  };

  const SortIcon = ({ field }) => {
    if (sort.field !== field) return <ChevronsUpDown className="w-3.5 h-3.5 text-content-muted" />;
    return sort.dir === 'asc'
      ? <ChevronUp className="w-3.5 h-3.5 text-accent" />
      : <ChevronDown className="w-3.5 h-3.5 text-accent" />;
  };

  const staggerClass = ['', 'stagger-1', 'stagger-2', 'stagger-3', 'stagger-4', 'stagger-5', 'stagger-6', 'stagger-7', 'stagger-8'];

  return (
    <Card padding={false} soft className={`overflow-hidden animate-fade-up ${staggerClass[revealDelay] || ''}`}>
      <div
        className="px-4 sm:px-6 py-4 sm:py-5 border-b"
        style={{ borderColor: 'var(--sf-border)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            {title && <h3 className="text-base font-semibold text-content-primary tracking-tight">{title}</h3>}
            {description && <p className="text-sm text-content-secondary mt-1">{description}</p>}
          </div>
          <input
            type="search"
            placeholder={searchPlaceholder}
            className="sf-input sm:max-w-xs"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="sf-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={col.sortable ? 'cursor-pointer select-none' : ''}
                  onClick={() => handleSort(col.key, col.sortable)}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {col.sortable && <SortIcon field={col.key} />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="text-center py-12 text-content-secondary text-sm">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paged.map((row, i) => (
                <tr key={row.id ?? i}>
                  {columns.map((col) => (
                    <td key={col.key}>
                      {col.render ? col.render(row) : col.accessor?.(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > pageSize && (
        <div
          className="px-6 sm:px-8 py-4 border-t flex items-center justify-between"
          style={{ borderColor: 'rgba(15, 23, 42, 0.06)' }}
        >
          <p className="text-xs text-content-secondary">
            {filtered.length} data · Halaman {currentPage + 1} dari {totalPages}
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="btn-icon"
              disabled={currentPage === 0}
              onClick={() => setPage((p) => p - 1)}
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft className="icon-sm" />
            </button>
            <button
              type="button"
              className="btn-icon"
              disabled={currentPage >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
              aria-label="Halaman berikutnya"
            >
              <ChevronRight className="icon-sm" />
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}

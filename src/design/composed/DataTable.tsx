'use client';

import * as React from 'react';
import { cn } from '@/design/utils';
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
} from '@/design/components';
import { Button } from '@/design/components';
import { ChevronUp, ChevronDown, Search, Filter, Download, MoreHorizontal } from 'lucide-react';

export interface Column<T> {
  key: string;
  header: string;
  accessor: (row: T) => React.ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  render?: (value: React.ReactNode, row: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyAccessor: (row: T) => string;
  sortable?: boolean;
  filterable?: boolean;
  pagination?: boolean;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onSortChange?: (key: string, direction: 'asc' | 'desc') => void;
  onFilterChange?: (filters: Record<string, string>) => void;
  selection?: boolean;
  selectedRows?: string[];
  onSelectionChange?: (keys: string[]) => void;
  actions?: (row: T) => React.ReactNode;
  emptyMessage?: string;
  loading?: boolean;
  caption?: string;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  keyAccessor,
  sortable = true,
  filterable = false,
  pagination = true,
  pageSize = 10,
  onPageChange,
  onSortChange,
  onFilterChange,
  selection = false,
  selectedRows = [],
  onSelectionChange,
  actions,
  emptyMessage = 'No data available',
  loading = false,
  caption,
  className,
}: DataTableProps<T>) {
  const [sortConfig, setSortConfig] = React.useState<{
    key: string;
    direction: 'asc' | 'desc';
  } | null>(null);
  const [filters, setFilters] = React.useState<Record<string, string>>({});
  const [currentPage, setCurrentPage] = React.useState(1);

  const sortedData = React.useMemo(() => {
    if (!sortConfig) return data;
    return [...data].sort((a, b) => {
      const aVal = columns.find((c) => c.key === sortConfig.key)?.accessor(a);
      const bVal = columns.find((c) => c.key === sortConfig.key)?.accessor(b);
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      const comparison = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });
  }, [data, sortConfig, columns]);

  const filteredData = React.useMemo(() => {
    return sortedData.filter((row) => {
      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true;
        const col = columns.find((c) => c.key === key);
        if (!col) return true;
        const cellValue = String(col.accessor(row)).toLowerCase();
        return cellValue.includes(value.toLowerCase());
      });
    });
  }, [sortedData, filters, columns]);

  const paginatedData = React.useMemo(() => {
    if (!pagination) return filteredData;
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, pagination, pageSize, currentPage]);

  const totalPages = Math.ceil(filteredData.length / pageSize);

  const handleSort = (key: string) => {
    if (!sortable) return;
    const column = columns.find((c) => c.key === key);
    if (!column?.sortable) return;

    setSortConfig((prev) => {
      if (prev?.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  };

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    setCurrentPage(1);
    onFilterChange?.(newFilters);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      onSelectionChange?.(paginatedData.map(keyAccessor));
    } else {
      onSelectionChange?.([]);
    }
  };

  const handleRowSelect = (key: string, checked: boolean) => {
    if (checked) {
      onSelectionChange?.([...selectedRows, key]);
    } else {
      onSelectionChange?.(selectedRows.filter((k) => k !== key));
    }
  };

  const getSortIcon = (key: string) => {
    if (sortConfig?.key !== key) return <ChevronUp className="h-4 w-4 text-neutral-400" />;
    return sortConfig.direction === 'asc' ? (
      <ChevronUp className="h-4 w-4 text-brand-600" />
    ) : (
      <ChevronDown className="h-4 w-4 text-brand-600" />
    );
  };

  const renderRow = (row: T) => {
    const rowKey = keyAccessor(row);
    const isSelected = selectedRows.includes(rowKey);
    return (
      <TableRow key={rowKey} data-state={isSelected ? 'selected' : undefined}>
        {selection && (
          <TableCell className="w-12">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => handleRowSelect(rowKey, e.target.checked)}
              className="rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
              aria-label="Select row"
            />
          </TableCell>
        )}
        {columns.map((column) => (
          <TableCell
            key={column.key}
            className={cn(
              column.align === 'center' && 'text-center',
              column.align === 'right' && 'text-right'
            )}
          >
            {column.render ? column.render(column.accessor(row), row) : column.accessor(row)}
          </TableCell>
        ))}
        {actions && (
          <TableCell className="text-center">
            <div className="flex items-center justify-center gap-1">{actions(row)}</div>
          </TableCell>
        )}
      </TableRow>
    );
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 bg-neutral-100 dark:bg-neutral-800 rounded animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className={cn('w-full overflow-hidden rounded-lg border', className)}>
      <Table>
        {caption && <TableCaption>{caption}</TableCaption>}
        <TableHeader>
          <TableRow>
            {selection && (
              <TableHead className="w-12">
                <input
                  type="checkbox"
                  checked={selectedRows.length === paginatedData.length && paginatedData.length > 0}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
                  aria-label="Select all rows"
                />
              </TableHead>
            )}
            {columns.map((column) => (
              <TableHead
                key={column.key}
                className={cn(
                  column.align === 'center' && 'text-center',
                  column.align === 'right' && 'text-right',
                  column.width && `w-[${column.width}]`
                )}
                style={{ width: column.width }}
              >
                <div className="flex items-center gap-2">
                  <span>{column.header}</span>
                  {column.sortable && sortable && (
                    <button
                      onClick={() => handleSort(column.key)}
                      className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded transition-colors"
                      aria-label={`Sort by ${column.header}`}
                    >
                      {getSortIcon(column.key)}
                    </button>
                  )}
                  {column.filterable && filterable && (
                    <input
                      type="text"
                      placeholder="Filter..."
                      value={filters[column.key] || ''}
                      onChange={(e) => handleFilterChange(column.key, e.target.value)}
                      className="w-32 px-2 py-1 text-xs border border-neutral-300 rounded dark:border-neutral-600 dark:bg-neutral-800 focus:outline-none focus:ring-1 focus:ring-brand-500"
                      aria-label={`Filter ${column.header}`}
                    />
                  )}
                </div>
              </TableHead>
            ))}
            {actions && <TableHead className="w-32 text-center">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedData.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length + (selection ? 1 : 0) + (actions ? 1 : 0)}
                className="text-center py-12 text-neutral-500 dark:text-neutral-400"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            paginatedData.map(renderRow)
          )}
        </TableBody>
        {pagination && totalPages > 1 && (
          <TableFooter>
            <TableRow>
              <TableCell
                colSpan={columns.length + (selection ? 1 : 0) + (actions ? 1 : 0)}
                className="px-4 py-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-500 dark:text-neutral-400">
                    Page {currentPage} of {totalPages} ({filteredData.length} rows)
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onPageChange?.(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onPageChange?.(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </TableCell>
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </div>
  );
}

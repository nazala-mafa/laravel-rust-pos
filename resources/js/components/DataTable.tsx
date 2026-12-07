import { exportCsv, exportExcel } from '@/lib/export';
import { Link, router } from '@inertiajs/react';
import { useMemo, useState, type ReactNode } from 'react';

import Icon from '@/components/Icon';
import DateRangePicker from '@/components/DateRangePicker';
import SearchableSelect from '@/components/SearchableSelect';
import Dropdown, { DropdownCheckbox, DropdownItem } from '@/components/Dropdown';

export interface Column<T> {
    key: string;
    label: string;
    render?: (row: T) => ReactNode;
    // Nilai untuk pencarian & pengurutan; default row[key].
    value?: (row: T) => string | number;
    sortable?: boolean;
    // Kolom tidak ikut pencarian/pengurutan dan tidak bisa disembunyikan (mis. aksi).
    fixed?: boolean;
    hidden?: boolean;
    // Filter di atas tabel: 'select' menyaring nilai kolom persis sama, 'date' menyaring rentang tanggal (YYYY-MM-DD).
    filter?: 'select' | 'date';
}

export interface Paginator<T> {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    from: number | null;
    to: number | null;
    total: number;
    per_page: number;
}

const PER_PAGE_OPTIONS = [10, 25, 50, 100];

interface Props<T> {
    columns: Column<T>[];
    paginator: Paginator<T>;
    rowKey: (row: T) => string | number;
    searchPlaceholder?: string;
    // Nama file hasil export (tanpa ekstensi).
    exportName?: string;
}

export default function DataTable<T>({
    columns,
    paginator,
    rowKey,
    searchPlaceholder = 'Cari…',
    exportName = 'ekspor',
}: Props<T>) {
    const rows = paginator.data;
    const [search, setSearch] = useState('');
    const [filters, setFilters] = useState<Record<string, string>>({});
    const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);
    const [hidden, setHidden] = useState(() => new Set(columns.filter((c) => c.hidden).map((c) => c.key)));

    const valueOf = (column: Column<T>, row: T) =>
        column.value ? column.value(row) : (row as Record<string, unknown>)[column.key];

    const visible = columns.filter((c) => !hidden.has(c.key));

    const shown = useMemo(() => {
        const needle = search.trim().toLowerCase();
        let result = rows.filter((row) =>
            columns.every((c) => {
                if (c.filter === 'date') {
                    const day = String(valueOf(c, row) ?? '');
                    const from = filters[`${c.key}:from`];
                    const to = filters[`${c.key}:to`];
                    return (!from || day >= from) && (!to || day <= to);
                }
                const picked = filters[c.key];
                return !picked || String(valueOf(c, row) ?? '') === picked;
            }),
        );

        if (needle) {
            result = result.filter((row) =>
                columns.some(
                    (c) =>
                        !c.fixed &&
                        String(valueOf(c, row) ?? '')
                            .toLowerCase()
                            .includes(needle),
                ),
            );
        }

        const column = sort && columns.find((c) => c.key === sort.key);
        if (sort && column) {
            const factor = sort.dir === 'asc' ? 1 : -1;
            result = [...result].sort((a, b) => {
                const x = valueOf(column, a) as string | number;
                const y = valueOf(column, b) as string | number;
                const bothNumeric = x !== '' && y !== '' && !isNaN(Number(x)) && !isNaN(Number(y));

                return (bothNumeric ? Number(x) - Number(y) : String(x).localeCompare(String(y))) * factor;
            });
        }

        return result;
    }, [rows, columns, search, sort, filters]);

    const filterable = columns.filter((c) => c.filter);
    const filtering = Object.values(filters).some(Boolean);
    const setFilter = (key: string, value: string) => setFilters((current) => ({ ...current, [key]: value }));
    const allLabel = (c: Column<T>) => `Semua ${c.label.toLowerCase()}`;
    const optionsOf = (c: Column<T>) =>
        [...new Set(rows.map((row) => String(valueOf(c, row) ?? '')).filter(Boolean))].sort((a, b) =>
            a.localeCompare(b),
        );

    // Export mengikuti hasil filter, urutan, dan kolom yang sedang tampil.
    const exportable = visible.filter((c) => !c.fixed);
    const runExport = (action: typeof exportCsv) =>
        action(
            exportName,
            exportable.map((c) => c.label),
            shown.map((row) => exportable.map((c) => valueOf(c, row) as string | number)),
        );

    const changePerPage = (perPage: number) =>
        router.get(window.location.pathname, { per_page: perPage }, { preserveScroll: true });

    const toggleSort = (key: string) =>
        setSort((current) =>
            current?.key !== key ? { key, dir: 'asc' } : current.dir === 'asc' ? { key, dir: 'desc' } : null,
        );

    const toggleColumn = (key: string) =>
        setHidden((current) => {
            const next = new Set(current);
            if (!next.delete(key)) next.add(key);

            return next;
        });

    return (
        <div className="w-full">
            <div className="mb-3 flex items-center justify-between gap-3">
                <div className="relative w-full max-w-xs">
                    <Icon
                        name="search"
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400"
                    />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={searchPlaceholder}
                        aria-label={searchPlaceholder}
                        className="w-full rounded-md border bg-surface py-2 pr-8 pl-9 text-sm [&::-webkit-search-cancel-button]:appearance-none"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch('')}
                            aria-label="Hapus pencarian"
                            className="hover-tint absolute top-1/2 right-1.5 -translate-y-1/2 rounded p-1 text-gray-400"
                        >
                            <Icon name="x" />
                        </button>
                    )}
                </div>

                <div className="flex gap-2">
                    <Dropdown label="Ekspor" icon="download" width="w-40">
                        {(close) => (
                            <>
                                <DropdownItem
                                    icon="file"
                                    onClick={() => {
                                        close();
                                        runExport(exportCsv);
                                    }}
                                >
                                    CSV
                                </DropdownItem>
                                <DropdownItem
                                    icon="sheet"
                                    onClick={() => {
                                        close();
                                        runExport(exportExcel);
                                    }}
                                >
                                    Excel
                                </DropdownItem>
                            </>
                        )}
                    </Dropdown>

                    <Dropdown label="Kolom" icon="columns" width="w-48">
                        {columns
                            .filter((c) => !c.fixed)
                            .map((c) => (
                                <DropdownCheckbox
                                    key={c.key}
                                    label={c.label}
                                    checked={!hidden.has(c.key)}
                                    onChange={() => toggleColumn(c.key)}
                                />
                            ))}
                    </Dropdown>

                    <Dropdown label={`${paginator.per_page} / halaman`} icon="list" width="w-36">
                        {(close) =>
                            [...new Set([...PER_PAGE_OPTIONS, paginator.per_page])]
                                .sort((a, b) => a - b)
                                .map((option) => (
                                    <DropdownItem
                                        key={option}
                                        selected={option === paginator.per_page}
                                        onClick={() => {
                                            close();
                                            changePerPage(option);
                                        }}
                                    >
                                        {option} data
                                    </DropdownItem>
                                ))
                        }
                    </Dropdown>
                </div>
            </div>

            {filterable.length > 0 && (
                <div className="mb-3 flex flex-wrap items-end gap-3 text-sm">
                    {filterable.map((c) =>
                        c.filter === 'date' ? (
                            <div key={c.key} className="flex flex-col gap-1">
                                {c.label}
                                <DateRangePicker
                                    clearable
                                    placeholder="Semua tanggal"
                                    value={{ from: filters[`${c.key}:from`] ?? '', to: filters[`${c.key}:to`] ?? '' }}
                                    onChange={(range) =>
                                        setFilters((current) => ({
                                            ...current,
                                            [`${c.key}:from`]: range.from,
                                            [`${c.key}:to`]: range.to,
                                        }))
                                    }
                                />
                            </div>
                        ) : (
                            <div key={c.key} className="flex flex-col gap-1">
                                {c.label}
                                <SearchableSelect
                                    options={[allLabel(c), ...optionsOf(c)]}
                                    value={filters[c.key] || allLabel(c)}
                                    onChange={(value) => setFilter(c.key, value === allLabel(c) ? '' : value)}
                                    className="w-44"
                                />
                            </div>
                        ),
                    )}
                    {filtering && (
                        <button type="button" onClick={() => setFilters({})} className="hover-tint rounded px-2 py-2">
                            Reset filter
                        </button>
                    )}
                </div>
            )}

            <div className="overflow-x-auto rounded-md border bg-surface">
                <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 border-b bg-gray-50">
                        <tr>
                            {visible.map((c) => {
                                const orderable = !c.fixed && c.sortable !== false;
                                const active = sort?.key === c.key;

                                return (
                                    <th
                                        key={c.key}
                                        aria-sort={
                                            active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined
                                        }
                                        className="px-4 py-2.5 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase"
                                    >
                                        {orderable ? (
                                            <button
                                                type="button"
                                                onClick={() => toggleSort(c.key)}
                                                className="hover-tint -mx-1.5 flex items-center gap-1 rounded px-1.5 py-0.5 uppercase"
                                            >
                                                {c.label}
                                                <Icon
                                                    name={
                                                        active
                                                            ? sort.dir === 'asc'
                                                                ? 'arrowUp'
                                                                : 'arrowDown'
                                                            : 'arrowUpDown'
                                                    }
                                                    className={`size-3.5 ${active ? 'text-teal-700' : 'text-gray-300'}`}
                                                />
                                            </button>
                                        ) : (
                                            c.label
                                        )}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((row) => (
                            <tr key={rowKey(row)} className="hover-row border-b even:bg-gray-50/50 last:border-0">
                                {visible.map((c) => (
                                    <td key={c.key} className="px-4 py-2">
                                        {c.render ? c.render(row) : String(valueOf(c, row) ?? '')}
                                    </td>
                                ))}
                            </tr>
                        ))}
                        {shown.length === 0 && (
                            <tr>
                                <td colSpan={visible.length} className="px-4 py-12 text-center text-gray-500">
                                    <Icon name="inbox" className="mx-auto mb-2 size-8 text-gray-300" />
                                    {search.trim() ? `Tidak ada hasil untuk “${search.trim()}”.` : 'Tidak ada data.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600">
                <p>
                    {search.trim()
                        ? `Menampilkan ${shown.length} dari ${rows.length} data di halaman ini (total ${paginator.total} data)`
                        : paginator.total === 0
                          ? 'Tidak ada data'
                          : `Menampilkan ${paginator.from}–${paginator.to} dari ${paginator.total} data`}
                </p>

                <div className="flex flex-wrap items-center gap-4">
                    <nav aria-label="Halaman" className="flex items-center gap-1">
                        {paginator.links.map((link, index) => {
                            const edge =
                                index === 0
                                    ? 'chevronLeft'
                                    : index === paginator.links.length - 1
                                      ? 'chevronRight'
                                      : null;
                            const base = 'flex min-w-8 items-center justify-center rounded px-2 py-1';
                            const content = edge ? (
                                <Icon name={edge} aria-label={edge === 'chevronLeft' ? 'Sebelumnya' : 'Berikutnya'} />
                            ) : (
                                <span dangerouslySetInnerHTML={{ __html: link.label }} />
                            );

                            return link.url ? (
                                <Link
                                    key={index}
                                    href={link.url}
                                    preserveScroll
                                    className={`hover-tint ${base} ${link.active ? 'bg-teal-100 font-semibold text-teal-800' : ''}`}
                                >
                                    {content}
                                </Link>
                            ) : (
                                <span key={index} className={`${base} text-gray-300`}>
                                    {content}
                                </span>
                            );
                        })}
                    </nav>
                </div>
            </div>
        </div>
    );
}

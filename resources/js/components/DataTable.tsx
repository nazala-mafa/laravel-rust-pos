import { exportCsv, exportExcel } from '@/lib/export';
import { Link, router } from '@inertiajs/react';
import { useMemo, useState, type ReactNode } from 'react';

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
    const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);
    const [hidden, setHidden] = useState(() => new Set(columns.filter((c) => c.hidden).map((c) => c.key)));

    const valueOf = (column: Column<T>, row: T) =>
        column.value ? column.value(row) : (row as Record<string, unknown>)[column.key];

    const visible = columns.filter((c) => !hidden.has(c.key));

    const shown = useMemo(() => {
        const needle = search.trim().toLowerCase();
        let result = rows;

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
    }, [rows, columns, search, sort]);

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
                <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={searchPlaceholder}
                    className="w-full max-w-xs rounded-md border bg-surface px-3 py-2 text-sm"
                />

                <div className="flex gap-2">
                    <Dropdown label="Ekspor" width="w-36">
                        {(close) => (
                            <>
                                <DropdownItem
                                    onClick={() => {
                                        close();
                                        runExport(exportCsv);
                                    }}
                                >
                                    CSV
                                </DropdownItem>
                                <DropdownItem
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

                    <Dropdown label="Kolom" width="w-48">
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
                </div>
            </div>

            <div className="overflow-x-auto rounded-md border bg-surface">
                <table className="w-full text-left text-sm">
                    <thead className="border-b bg-gray-50">
                        <tr>
                            {visible.map((c) => {
                                const orderable = !c.fixed && c.sortable !== false;
                                const active = sort?.key === c.key;

                                return (
                                    <th key={c.key} className="px-4 py-2 font-medium whitespace-nowrap">
                                        {orderable ? (
                                            <button
                                                type="button"
                                                onClick={() => toggleSort(c.key)}
                                                className="flex items-center gap-1"
                                            >
                                                {c.label}
                                                <span className={active ? 'text-gray-900' : 'text-gray-300'}>
                                                    {active ? (sort.dir === 'asc' ? '↑' : '↓') : '↕'}
                                                </span>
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
                            <tr key={rowKey(row)} className="hover-row border-b last:border-0">
                                {visible.map((c) => (
                                    <td key={c.key} className="px-4 py-2">
                                        {c.render ? c.render(row) : String(valueOf(c, row) ?? '')}
                                    </td>
                                ))}
                            </tr>
                        ))}
                        {shown.length === 0 && (
                            <tr>
                                <td colSpan={visible.length} className="px-4 py-6 text-center text-gray-500">
                                    Tidak ada data.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600">
                <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2">
                        Tampilkan
                        <Dropdown label={paginator.per_page} align="left" up width="w-24">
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
                                            {option}
                                        </DropdownItem>
                                    ))
                            }
                        </Dropdown>
                        data
                    </label>
                    <p>
                        {search.trim()
                            ? `Menampilkan ${shown.length} dari ${rows.length} data di halaman ini (total ${paginator.total} data)`
                            : paginator.total === 0
                              ? 'Tidak ada data'
                              : `Menampilkan ${paginator.from}–${paginator.to} dari ${paginator.total} data`}
                    </p>
                </div>

                <nav className="flex gap-2">
                    {paginator.links.map((link, index) =>
                        link.url ? (
                            <Link
                                key={index}
                                href={link.url}
                                className={`hover-tint rounded px-2 py-1 ${link.active ? 'bg-teal-50 font-bold text-teal-800' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span
                                key={index}
                                className="px-2 py-1 text-gray-400"
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ),
                    )}
                </nav>
            </div>
        </div>
    );
}

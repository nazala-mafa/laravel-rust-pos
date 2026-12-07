import { exportCsv, exportExcel } from '@/lib/export';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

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

interface Props<T> {
    columns: Column<T>[];
    rows: T[];
    rowKey: (row: T) => string | number;
    searchPlaceholder?: string;
    // Nama file hasil export (tanpa ekstensi).
    exportName?: string;
}

export default function DataTable<T>({
    columns,
    rows,
    rowKey,
    searchPlaceholder = 'Cari…',
    exportName = 'ekspor',
}: Props<T>) {
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);
    const [hidden, setHidden] = useState(() => new Set(columns.filter((c) => c.hidden).map((c) => c.key)));
    const [pickerOpen, setPickerOpen] = useState(false);
    const [exportOpen, setExportOpen] = useState(false);
    const menus = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const close = () => {
            setPickerOpen(false);
            setExportOpen(false);
        };
        const onPointerDown = (event: MouseEvent) => {
            if (!menus.current?.contains(event.target as Node)) close();
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') close();
        };

        document.addEventListener('mousedown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, []);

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
    const runExport = (action: typeof exportCsv) => {
        setExportOpen(false);
        action(
            exportName,
            exportable.map((c) => c.label),
            shown.map((row) => exportable.map((c) => valueOf(c, row) as string | number)),
        );
    };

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
                    className="w-full max-w-xs rounded-md border bg-white px-3 py-2 text-sm"
                />

                <div ref={menus} className="relative flex gap-2">
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => {
                                setPickerOpen(false);
                                setExportOpen((open) => !open);
                            }}
                            className="rounded-md border bg-white px-3 py-2 text-sm"
                        >
                            Ekspor ▾
                        </button>
                        {exportOpen && (
                            <div className="absolute right-0 z-10 mt-1 w-36 rounded-md border bg-white py-1 shadow-md">
                                <button
                                    type="button"
                                    onClick={() => runExport(exportCsv)}
                                    className="block w-full px-3 py-1.5 text-left text-sm hover:bg-gray-50"
                                >
                                    CSV
                                </button>
                                <button
                                    type="button"
                                    onClick={() => runExport(exportExcel)}
                                    className="block w-full px-3 py-1.5 text-left text-sm hover:bg-gray-50"
                                >
                                    Excel
                                </button>
                            </div>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setExportOpen(false);
                            setPickerOpen((open) => !open);
                        }}
                        className="rounded-md border bg-white px-3 py-2 text-sm"
                    >
                        Kolom
                    </button>
                    {pickerOpen && (
                        <div className="absolute right-0 z-10 mt-1 w-48 rounded-md border bg-white p-2 shadow-md">
                            {columns
                                .filter((c) => !c.fixed)
                                .map((c) => (
                                    <label key={c.key} className="flex items-center gap-2 px-2 py-1 text-sm">
                                        <input
                                            type="checkbox"
                                            checked={!hidden.has(c.key)}
                                            onChange={() => toggleColumn(c.key)}
                                        />
                                        {c.label}
                                    </label>
                                ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="overflow-x-auto rounded-md border bg-white">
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
                            <tr key={rowKey(row)} className="border-b last:border-0">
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
        </div>
    );
}

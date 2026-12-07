import { useEffect, useMemo, useRef, useState } from 'react';

import Icon from '@/components/Icon';
import { formatDecimal } from '@/lib/number';

export interface CatalogItem {
    sku: string;
    image: string;
    price: number;
}

interface Props {
    items: CatalogItem[];
    pageSize: number;
    showImage?: boolean;
    onPick: (sku: string) => void;
}

// Katalog gambar: daftar hanya muncul saat kotak cari fokus (menutup lewat klik di luar atau Esc); tampil `pageSize` item dulu, sisanya dimuat saat daftar digulir ke dasar; kotak cari menyaring.
export default function ProductCatalog({ items, pageSize, showImage = true, onPick }: Props) {
    const [query, setQuery] = useState('');
    const [shown, setShown] = useState(pageSize);
    const [open, setOpen] = useState(false);
    const root = useRef<HTMLDivElement>(null);
    const sentinel = useRef<HTMLDivElement>(null);

    const filtered = useMemo(
        () => items.filter((item) => item.sku.toLowerCase().includes(query.trim().toLowerCase())),
        [items, query],
    );
    const visible = filtered.slice(0, shown);
    const hasMore = shown < filtered.length;

    useEffect(() => setShown(pageSize), [query, pageSize]);

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (event: MouseEvent) => {
            if (!root.current?.contains(event.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', onPointerDown);

        return () => document.removeEventListener('mousedown', onPointerDown);
    }, [open]);

    useEffect(() => {
        const node = sentinel.current;
        if (!node || !hasMore) return;

        const observer = new IntersectionObserver(
            ([entry]) => entry.isIntersecting && setShown((count) => count + pageSize),
            { root: node.parentElement },
        );
        observer.observe(node);

        return () => observer.disconnect();
    }, [open, hasMore, shown, pageSize]);

    return (
        <div ref={root} className="relative">
            <div className="relative">
                <Icon name="search" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
                <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onFocus={() => setOpen(true)}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') event.preventDefault();
                        if (event.key === 'Escape') setOpen(false);
                    }}
                    placeholder="Filter nama atau SKU…"
                    className="w-full rounded border py-2 pr-3 pl-9"
                />
            </div>
            {open && (
                <div className="absolute z-10 mt-1 max-h-96 w-full overflow-y-auto rounded-lg border bg-surface p-3 shadow-sm">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                        {visible.map((item) => (
                            <button
                                key={item.sku}
                                type="button"
                                onClick={() => onPick(item.sku)}
                                className="flex flex-col overflow-hidden rounded-lg border bg-surface text-left hover:border-teal-600"
                            >
                                {showImage && (
                                    <img src={item.image} alt="" className="aspect-square w-full object-cover" />
                                )}
                                <span className="p-2 text-sm">
                                    <span className="block font-medium">{item.sku}</span>
                                    <span className="text-gray-500 tabular-nums">{formatDecimal(item.price)}</span>
                                </span>
                            </button>
                        ))}
                    </div>
                    {filtered.length === 0 && (
                        <p className="py-4 text-center text-sm text-gray-500">Tidak ditemukan.</p>
                    )}
                    {hasMore && (
                        <div ref={sentinel} className="h-8 text-center text-sm text-gray-500">
                            Memuat…
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

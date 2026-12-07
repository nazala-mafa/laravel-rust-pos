import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Badge from '@/components/Badge';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { postingEvents } from '../accounting/data';
import { balances, statusOf } from '../inventory/data';
import { addDays, base, isOverdue, outstandingOf, sales, statusOf as saleStatus, today, totalOf } from '../sales/data';

// Pratinjau UI dari data contoh modul lain; belum dari server.
const live = sales.filter((s) => !s.draft);
const monthStart = `${today.slice(0, 7)}-01`;
const salesOf = (from: string, to: string) =>
    live.filter((s) => s.date >= from && s.date <= to).reduce((n, s) => n + totalOf(s), 0);

const days = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13));
const daily = days.map((date) => ({ date, total: salesOf(date, date) }));
const peak = Math.max(...daily.map((d) => d.total), 1);

const receivable = live.reduce((n, s) => n + outstandingOf(s), 0);
const overdue = live.filter(isOverdue);
const lowStock = balances.filter((b) => ['Menipis', 'Habis'].includes(statusOf(b)));
const failed = postingEvents.filter((e) => e.status === 'Gagal');

function Kpi({ label, value, hint }: { label: string; value: string; hint: string }) {
    return (
        <div className="rounded-lg border bg-surface p-4">
            <div className="text-sm text-gray-500">{label}</div>
            <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
            <div className="mt-1 text-xs text-gray-500">{hint}</div>
        </div>
    );
}

function Panel({ title, href, children }: { title: string; href: string; children: ReactNode }) {
    return (
        <section className="rounded-lg border bg-surface">
            <div className="flex items-center justify-between border-b px-4 py-3">
                <h2 className="font-medium">{title}</h2>
                <Link href={href} className="text-sm text-teal-700 hover:underline">
                    Lihat semua
                </Link>
            </div>
            {children}
        </section>
    );
}

const empty = <p className="px-4 py-6 text-center text-sm text-gray-500">Tidak ada data.</p>;

export default function Index() {
    return (
        <div className="w-full p-6">
            <PageHeader
                title="Dashboard"
                description="Ringkasan penjualan, piutang, stok menipis, dan peristiwa posting gagal."
            />

            <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Kpi
                    label="Penjualan hari ini"
                    value={formatDecimal(salesOf(today, today))}
                    hint="Faktur diterbitkan hari ini"
                />
                <Kpi
                    label="Penjualan bulan ini"
                    value={formatDecimal(salesOf(monthStart, today))}
                    hint={`Sejak ${monthStart}`}
                />
                <Kpi
                    label="Piutang berjalan"
                    value={formatDecimal(receivable)}
                    hint={`${overdue.length} faktur jatuh tempo`}
                />
                <Kpi label="Stok menipis" value={String(lowStock.length)} hint={`${failed.length} posting gagal`} />
            </div>

            <section className="mb-4 rounded-lg border bg-surface p-4">
                <h2 className="mb-4 font-medium">Penjualan 14 hari terakhir</h2>
                <div className="flex h-40 items-end gap-2">
                    {daily.map((d) => (
                        <div key={d.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                            <div
                                className="w-full rounded-t bg-teal-600"
                                style={{ height: `${(d.total / peak) * 100}%`, minHeight: d.total ? 2 : 0 }}
                                title={`${d.date}: ${formatDecimal(d.total)}`}
                            />
                            <span className="text-xs text-gray-500 tabular-nums">{d.date.slice(8)}</span>
                        </div>
                    ))}
                </div>
            </section>

            <div className="grid gap-4 lg:grid-cols-2">
                <Panel title="Faktur terbaru" href={base}>
                    {live.length === 0 ? (
                        empty
                    ) : (
                        <ul className="divide-y">
                            {[...live]
                                .sort((a, b) => b.date.localeCompare(a.date))
                                .slice(0, 5)
                                .map((sale) => (
                                    <li
                                        key={sale.id}
                                        className="flex items-center justify-between gap-3 px-4 py-2 text-sm"
                                    >
                                        <div>
                                            <div className="font-medium">{sale.number}</div>
                                            <div className="text-gray-500">{sale.customer}</div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Badge
                                                tone={
                                                    saleStatus(sale) === 'Lunas'
                                                        ? 'teal'
                                                        : isOverdue(sale)
                                                          ? 'red'
                                                          : 'amber'
                                                }
                                            >
                                                {saleStatus(sale)}
                                            </Badge>
                                            <span className="tabular-nums">{formatDecimal(totalOf(sale))}</span>
                                        </div>
                                    </li>
                                ))}
                        </ul>
                    )}
                </Panel>

                <Panel title="Stok menipis" href="/app/persediaan/saldo-stok">
                    {lowStock.length === 0 ? (
                        empty
                    ) : (
                        <ul className="divide-y">
                            {lowStock.map((b) => (
                                <li key={b.id} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
                                    <div>
                                        <div className="font-medium">{b.product}</div>
                                        <div className="text-gray-500">{b.warehouse}</div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Badge tone={statusOf(b) === 'Habis' ? 'red' : 'amber'}>{statusOf(b)}</Badge>
                                        <span className="tabular-nums">
                                            {formatDecimal(b.quantity)} / {formatDecimal(b.minimum)} {b.unit}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>

                <Panel title="Piutang jatuh tempo" href="/app/penjualan/piutang">
                    {overdue.length === 0 ? (
                        empty
                    ) : (
                        <ul className="divide-y">
                            {overdue.map((sale) => (
                                <li key={sale.id} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
                                    <div>
                                        <div className="font-medium">{sale.customer}</div>
                                        <div className="text-gray-500">
                                            {sale.number} · jatuh tempo {sale.dueDate}
                                        </div>
                                    </div>
                                    <span className="tabular-nums">{formatDecimal(outstandingOf(sale))}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>

                <Panel title="Posting gagal" href="/app/akuntansi/peristiwa-posting">
                    {failed.length === 0 ? (
                        empty
                    ) : (
                        <ul className="divide-y">
                            {failed.map((e) => (
                                <li key={e.id} className="px-4 py-2 text-sm">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="font-medium">
                                            {e.event} · {e.ref}
                                        </span>
                                        <Badge tone="red">Gagal</Badge>
                                    </div>
                                    <div className="text-gray-500">{e.reason ?? e.module}</div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>
            </div>
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;

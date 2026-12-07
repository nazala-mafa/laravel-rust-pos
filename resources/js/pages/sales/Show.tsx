import { Link, router, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';

import Badge from '@/components/Badge';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import {
    addressOf,
    base,
    commissionOfSale,
    pointsEarned,
    isOverdue,
    lineTotal,
    outstandingOf,
    paidOf,
    ruleOf,
    saleById,
    statusOf,
    totals,
    unitPrice,
} from './data';

export default function Show() {
    const id = Number(new URL(usePage().url, 'http://x').searchParams.get('id'));
    const sale = saleById(id);
    const sum = totals(sale.lines, sale, sale.taxRate, sale.taxInclusive);
    const status = statusOf(sale);

    return (
        <div className="p-6">
            <PageHeader
                title={sale.number}
                description="Faktur penjualan. Dokumen yang sudah selesai hanya bisa dibaca."
                actions={
                    sale.draft ? (
                        <button
                            type="button"
                            className="btn-primary"
                            onClick={() => {
                                toast.success('Penjualan diselesaikan.');
                                router.visit(base);
                            }}
                        >
                            Selesaikan
                        </button>
                    ) : (
                        <>
                            <Link href="/app/penjualan/pembayaran/baru" className="control">
                                Catat pembayaran
                            </Link>
                            <Link href="/app/penjualan/retur-penjualan/baru" className="control">
                                Buat retur
                            </Link>
                            <button type="button" onClick={() => window.print()} className="btn-primary">
                                Cetak faktur
                            </button>
                        </>
                    )
                }
            />

            <div className="rounded-lg border bg-surface p-6">
                <div className="mb-6 flex flex-wrap justify-between gap-4">
                    <div>
                        <p className="text-sm text-gray-500">Ditagihkan kepada</p>
                        <p className="font-medium">{sale.customer}</p>
                        <p className="text-sm text-gray-500">{addressOf(sale.customer, sale.billingAddress)}</p>
                        <p className="mt-3 text-sm text-gray-500">Dikirim ke</p>
                        <p className="text-sm text-gray-500">{addressOf(sale.customer, sale.shippingAddress)}</p>
                    </div>
                    <dl className="grid grid-cols-[auto_auto] gap-x-4 gap-y-1 text-sm">
                        <dt className="text-gray-500">Tanggal</dt>
                        <dd>{sale.date}</dd>
                        <dt className="text-gray-500">Tempo bayar</dt>
                        <dd>{sale.term ?? '—'}</dd>
                        <dt className="text-gray-500">Jatuh tempo</dt>
                        <dd>{sale.dueDate}</dd>
                        <dt className="text-gray-500">Gudang</dt>
                        <dd>{sale.warehouse}</dd>
                        <dt className="text-gray-500">Sales</dt>
                        <dd>{sale.salesRep ?? '—'}</dd>
                        <dt className="text-gray-500">Kanal</dt>
                        <dd>{sale.channel ?? '—'}</dd>
                        <dt className="text-gray-500">Status</dt>
                        <dd className="flex gap-1">
                            <Badge tone={status === 'Lunas' ? 'teal' : status === 'Sebagian' ? 'amber' : 'gray'}>
                                {status}
                            </Badge>
                            {isOverdue(sale) && <Badge tone="red">Jatuh tempo</Badge>}
                        </dd>
                    </dl>
                </div>

                <table className="mb-4 w-full text-left text-sm">
                    <thead>
                        <tr className="border-b text-gray-500">
                            <th className="py-2 font-medium">SKU</th>
                            <th className="py-2 text-right font-medium">Jumlah</th>
                            <th className="py-2 text-right font-medium">Harga</th>
                            <th className="py-2 text-right font-medium">Diskon</th>
                            <th className="py-2 text-right font-medium">Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sale.lines.map((line) => (
                            <tr key={line.sku} className="border-b">
                                <td className="py-2">{line.sku}</td>
                                <td className="py-2 text-right tabular-nums">{formatDecimal(line.qty)}</td>
                                <td className="py-2 text-right tabular-nums">
                                    {formatDecimal(unitPrice(line.sku, sale.customer, sale.channel, sale.date))}
                                </td>
                                <td className="py-2 text-right tabular-nums">
                                    {formatDecimal(line.discount)}%
                                    {ruleOf(line, sale) && (
                                        <span className="block text-xs text-gray-500">
                                            {ruleOf(line, sale)?.name} −
                                            {formatDecimal(Number(ruleOf(line, sale)?.discount))}%
                                        </span>
                                    )}
                                </td>
                                <td className="py-2 text-right tabular-nums">{formatDecimal(lineTotal(line, sale))}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <dl className="ml-auto grid max-w-xs grid-cols-2 gap-y-1 text-sm">
                    <dt className="text-gray-500">Subtotal</dt>
                    <dd className="text-right tabular-nums">{formatDecimal(sum.subtotal)}</dd>
                    {sum.discount > 0 && (
                        <>
                            <dt className="text-gray-500">{sale.discountType}</dt>
                            <dd className="text-right tabular-nums">−{formatDecimal(sum.discount)}</dd>
                        </>
                    )}
                    <dt className="text-gray-500">
                        Pajak {formatDecimal(sale.taxRate)}%{sale.taxInclusive ? ' (termasuk)' : ''}
                    </dt>
                    <dd className="text-right tabular-nums">{formatDecimal(sum.tax)}</dd>
                    {sum.pointsValue > 0 && (
                        <>
                            <dt className="text-gray-500">Tukar {formatDecimal(sale.redeemPoints ?? 0)} poin</dt>
                            <dd className="text-right tabular-nums">−{formatDecimal(sum.pointsValue)}</dd>
                        </>
                    )}
                    <dt className="font-medium">Total</dt>
                    <dd className="text-right font-medium tabular-nums">{formatDecimal(sum.total)}</dd>
                    <dt className="text-gray-500">Dibayar</dt>
                    <dd className="text-right tabular-nums">{formatDecimal(paidOf(sale))}</dd>
                    <dt className="text-gray-500">Sisa tagihan</dt>
                    <dd className="text-right tabular-nums">{formatDecimal(outstandingOf(sale))}</dd>
                    {sale.salesRep && !sale.draft && (
                        <>
                            <dt className="text-gray-500">Komisi {sale.salesRep}</dt>
                            <dd className="text-right tabular-nums">{formatDecimal(commissionOfSale(sale))}</dd>
                        </>
                    )}
                    {pointsEarned(sale.lines, sale) > 0 && !sale.draft && (
                        <>
                            <dt className="text-gray-500">Poin diperoleh</dt>
                            <dd className="text-right tabular-nums">{formatDecimal(pointsEarned(sale.lines, sale))}</dd>
                        </>
                    )}
                </dl>
            </div>
        </div>
    );
}

Show.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;

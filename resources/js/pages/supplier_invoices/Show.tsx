import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Badge from '@/components/Badge';
import PageHeader from '@/components/PageHeader';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import {
    invoiceById,
    invoiceLines,
    invoiceSubtotal,
    invoiceTax,
    invoiceTotal,
    isOverdue,
    outstandingOf,
    paidOf,
    paymentBase,
    statusOf,
    supplierOf,
} from '../purchases/data';

export default function Show() {
    const id = Number(new URL(usePage().url, 'http://x').searchParams.get('id'));
    const invoice = invoiceById(id);
    const status = statusOf(invoice);

    return (
        <div className="p-6">
            <PageHeader
                title={invoice.number}
                description="Faktur dari pemasok. Dokumen yang sudah dicatat hanya bisa dibaca."
                actions={
                    <>
                        {outstandingOf(invoice) > 0 && (
                            <Link href={`${paymentBase}/baru`} className="btn-primary">
                                Catat pembayaran
                            </Link>
                        )}
                        <button type="button" onClick={() => window.print()} className="control">
                            Cetak
                        </button>
                    </>
                }
            />

            <div className="rounded-lg border bg-surface p-6">
                <div className="mb-6 flex flex-wrap justify-between gap-4">
                    <div>
                        <p className="text-sm text-gray-500">Pemasok</p>
                        <p className="font-medium">{invoice.supplier}</p>
                        <p className="text-sm text-gray-500">{supplierOf(invoice.supplier)?.address}</p>
                    </div>
                    <dl className="grid grid-cols-[auto_auto] gap-x-4 gap-y-1 text-sm">
                        <dt className="text-gray-500">Tanggal</dt>
                        <dd>{invoice.date}</dd>
                        <dt className="text-gray-500">Tempo bayar</dt>
                        <dd>{invoice.term}</dd>
                        <dt className="text-gray-500">Jatuh tempo</dt>
                        <dd>{invoice.dueDate}</dd>
                        <dt className="text-gray-500">Penerimaan</dt>
                        <dd>{invoice.receipt}</dd>
                        <dt className="text-gray-500">Status</dt>
                        <dd className="flex gap-1">
                            <Badge tone={status === 'Lunas' ? 'teal' : status === 'Sebagian' ? 'amber' : 'gray'}>
                                {status}
                            </Badge>
                            {isOverdue(invoice) && <Badge tone="red">Jatuh tempo</Badge>}
                        </dd>
                    </dl>
                </div>

                <table className="mb-4 w-full text-left text-sm">
                    <thead>
                        <tr className="border-b text-gray-500">
                            <th className="py-2 font-medium">SKU</th>
                            <th className="py-2 text-right font-medium">Jumlah</th>
                            <th className="py-2 text-right font-medium">Harga beli</th>
                            <th className="py-2 text-right font-medium">Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoiceLines(invoice).map((line) => (
                            <tr key={line.sku} className="border-b">
                                <td className="py-2">{line.sku}</td>
                                <td className="py-2 text-right tabular-nums">{formatDecimal(line.qty)}</td>
                                <td className="py-2 text-right tabular-nums">{formatDecimal(line.cost)}</td>
                                <td className="py-2 text-right tabular-nums">{formatDecimal(line.qty * line.cost)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <dl className="ml-auto grid max-w-xs grid-cols-2 gap-y-1 text-sm">
                    <dt className="text-gray-500">Subtotal</dt>
                    <dd className="text-right tabular-nums">{formatDecimal(invoiceSubtotal(invoice))}</dd>
                    <dt className="text-gray-500">Pajak {formatDecimal(invoice.taxRate)}%</dt>
                    <dd className="text-right tabular-nums">{formatDecimal(invoiceTax(invoice))}</dd>
                    <dt className="font-medium">Total</dt>
                    <dd className="text-right font-medium tabular-nums">{formatDecimal(invoiceTotal(invoice))}</dd>
                    <dt className="text-gray-500">Dibayar</dt>
                    <dd className="text-right tabular-nums">{formatDecimal(paidOf(invoice))}</dd>
                    <dt className="text-gray-500">Sisa utang</dt>
                    <dd className="text-right tabular-nums">{formatDecimal(outstandingOf(invoice))}</dd>
                </dl>
            </div>
        </div>
    );
}

Show.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;

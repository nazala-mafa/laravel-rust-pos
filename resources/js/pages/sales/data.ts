import { customers } from '../customers/data';

// Data contoh untuk pratinjau Transaksi Penjualan; belum terhubung ke jurnal atau stok.
export const base = '/app/penjualan/penjualan';
export const today = '2026-12-07';

export const warehouses = ['Gudang Utama', 'Gudang Cabang'];
export const methods = ['Tunai', 'Transfer BCA', 'QRIS'];
export const taxes = [
    { name: 'PPN 11%', rate: 11 },
    { name: 'Bebas Pajak', rate: 0 },
];
export const returnReasons = [
    { name: 'Salah ukuran', restock: true },
    { name: 'Tidak sesuai pesanan', restock: true },
    { name: 'Cacat produksi', restock: false },
];

const products = [
    { label: 'KPS-001-M · Kaos Polos M', price: 85000 },
    { label: 'JNS-014-32 · Celana Jeans 32', price: 185000 },
    { label: 'TAS-203 · Tas Ransel', price: 149000 },
];
export const skus = products.map((p) => p.label);

// Pengali harga dasar per kelompok pelanggan (Price List).
const groupFactor: Record<string, number> = { Umum: 1, Reseller: 0.9, Grosir: 0.8, Korporat: 0.85 };

export const customerOf = (name: string) => customers.find((c) => c.name === name);

export const unitPrice = (sku: string, customer: string) => {
    const base = products.find((p) => p.label === sku)?.price ?? 0;
    return Math.round(base * (groupFactor[customerOf(customer)?.group ?? 'Umum'] ?? 1));
};

const round = (value: number) => Math.round(value * 100) / 100;

export interface Line {
    sku: string;
    qty: number;
    discount: number;
}

export const lineTotal = (line: Line, customer: string) =>
    round(line.qty * unitPrice(line.sku, customer) * (1 - line.discount / 100));

export function totals(lines: Line[], customer: string, taxRate: number) {
    const subtotal = round(lines.reduce((sum, line) => sum + lineTotal(line, customer), 0));
    const tax = round((subtotal * taxRate) / 100);
    return { subtotal, tax, total: round(subtotal + tax) };
}

export interface Sale {
    id: number;
    number: string;
    date: string;
    dueDate: string;
    customer: string;
    warehouse: string;
    taxRate: number;
    lines: Line[];
    draft?: boolean;
}

export const sales: Sale[] = [
    {
        id: 1,
        number: 'INV-0006',
        date: '2026-12-07',
        dueDate: '2027-01-06',
        customer: 'PT Nusantara Retail',
        warehouse: 'Gudang Utama',
        taxRate: 11,
        lines: [{ sku: skus[0], qty: 120, discount: 5 }],
        draft: true,
    },
    {
        id: 2,
        number: 'INV-0005',
        date: '2026-12-06',
        dueDate: '2026-12-20',
        customer: 'Toko Maju Jaya',
        warehouse: 'Gudang Utama',
        taxRate: 11,
        lines: [
            { sku: skus[0], qty: 20, discount: 5 },
            { sku: skus[1], qty: 10, discount: 0 },
        ],
    },
    {
        id: 3,
        number: 'INV-0004',
        date: '2026-12-05',
        dueDate: '2026-12-05',
        customer: 'Budi Santoso',
        warehouse: 'Gudang Cabang',
        taxRate: 11,
        lines: [{ sku: skus[0], qty: 2, discount: 0 }],
    },
    {
        id: 4,
        number: 'INV-0003',
        date: '2026-11-01',
        dueDate: '2026-12-01',
        customer: 'CV Sumber Rejeki',
        warehouse: 'Gudang Utama',
        taxRate: 11,
        lines: [{ sku: skus[1], qty: 400, discount: 10 }],
    },
    {
        id: 5,
        number: 'INV-0002',
        date: '2026-11-20',
        dueDate: '2026-12-20',
        customer: 'PT Nusantara Retail',
        warehouse: 'Gudang Utama',
        taxRate: 11,
        lines: [{ sku: skus[2], qty: 60, discount: 0 }],
    },
];

export const saleById = (id: number) => sales.find((s) => s.id === id) ?? sales[0];
export const saleByNumber = (number: string) => sales.find((s) => s.number === number) ?? sales[0];
export const totalOf = (sale: Sale) => totals(sale.lines, sale.customer, sale.taxRate).total;

export interface Payment {
    id: number;
    number: string;
    date: string;
    sale: string;
    method: string;
    amount: number;
}

// Tanpa `amount` berarti dibayar penuh sebesar total faktur.
const rawPayments: (Omit<Payment, 'amount'> & { amount?: number })[] = [
    { id: 1, number: 'PAY-0002', date: '2026-12-06', sale: 'INV-0005', method: 'Transfer BCA', amount: 2000000 },
    { id: 2, number: 'PAY-0001', date: '2026-12-05', sale: 'INV-0004', method: 'Tunai' },
];
export const payments: Payment[] = rawPayments.map((p) => ({
    ...p,
    amount: p.amount ?? totalOf(saleByNumber(p.sale)),
}));

export const paidOf = (sale: Sale) =>
    payments.filter((p) => p.sale === sale.number).reduce((sum, p) => sum + p.amount, 0);
export const outstandingOf = (sale: Sale) => (sale.draft ? 0 : round(totalOf(sale) - paidOf(sale)));
export const isOverdue = (sale: Sale) => outstandingOf(sale) > 0 && sale.dueDate < today;

export type SaleStatus = 'Draf' | 'Belum dibayar' | 'Sebagian' | 'Lunas';
export const statusOf = (sale: Sale): SaleStatus =>
    sale.draft ? 'Draf' : outstandingOf(sale) <= 0 ? 'Lunas' : paidOf(sale) > 0 ? 'Sebagian' : 'Belum dibayar';

export interface SaleReturn {
    id: number;
    number: string;
    date: string;
    sale: string;
    reason: string;
    sku: string;
    qty: number;
}

export const saleReturns: SaleReturn[] = [
    {
        id: 1,
        number: 'RTJ-0001',
        date: '2026-12-06',
        sale: 'INV-0004',
        reason: 'Salah ukuran',
        sku: skus[0],
        qty: 1,
    },
    {
        id: 2,
        number: 'RTJ-0002',
        date: '2026-12-07',
        sale: 'INV-0005',
        reason: 'Cacat produksi',
        sku: skus[1],
        qty: 2,
    },
];

export const refundOf = (ret: SaleReturn) => {
    const sale = saleByNumber(ret.sale);
    return round(ret.qty * unitPrice(ret.sku, sale.customer) * (1 + sale.taxRate / 100));
};

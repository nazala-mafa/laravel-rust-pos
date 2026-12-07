import { addDays, costOf, skus, today } from '../sales/data';
import { createStore } from '../sales_master/store';

// Data contoh untuk pratinjau Pembelian; belum terhubung ke jurnal atau stok.
export { today, warehouses, skus, costOf, imageOf, addDays } from '../sales/data';

const round = (value: number) => Math.round(value * 100) / 100;

export const supplierCategoryStore = createStore([
    { id: 1, active: true, name: 'Produsen' },
    { id: 2, active: true, name: 'Distributor' },
    { id: 3, active: true, name: 'Impor' },
]);

export interface Supplier {
    id: number;
    code: string;
    name: string;
    category: string;
    term: string;
    phone: string;
    email: string;
    address: string;
    active: boolean;
}

export const supplierBase = '/app/pembelian/pemasok';

export const suppliers: Supplier[] = [
    {
        id: 1,
        code: 'SUP-0001',
        name: 'PT Tekstil Nusantara',
        category: 'Produsen',
        term: 'Net 30',
        phone: '+62 22-5201-100',
        email: 'sales@tekstilnusantara.example',
        address: 'Jl. Industri No. 7, Bandung',
        active: true,
    },
    {
        id: 2,
        code: 'SUP-0002',
        name: 'CV Garmen Sejahtera',
        category: 'Produsen',
        term: 'Net 14',
        phone: '+62 21-8890-221',
        email: 'order@garmensejahtera.example',
        address: 'Jl. Raya Cibinong Km 3, Bogor',
        active: true,
    },
    {
        id: 3,
        code: 'SUP-0003',
        name: 'UD Aksesoris Prima',
        category: 'Distributor',
        term: 'Tunai',
        phone: '+62 812-7700-4411',
        email: 'prima@contoh.id',
        address: 'Pasar Baru Blok C-12, Jakarta',
        active: true,
    },
    {
        id: 4,
        code: 'SUP-0004',
        name: 'Global Fashion Import',
        category: 'Impor',
        term: 'Net 30',
        phone: '+62 21-5550-9087',
        email: 'ap@globalfashion.example',
        address: 'Kawasan Berikat Cakung, Jakarta',
        active: false,
    },
];

export interface PurchaseLine {
    sku: string;
    qty: number;
    cost: number;
}

export interface GoodsReceipt {
    id: number;
    number: string;
    date: string;
    supplier: string;
    warehouse: string;
    // Nomor surat jalan dari pemasok.
    reference: string;
    // Biaya masuk eksplisit (ongkos kirim, bea, dll.) yang ditambahkan ke nilai persediaan.
    extraCost: number;
    note: string;
    lines: PurchaseLine[];
}

export const receiptBase = '/app/pembelian/penerimaan-barang';

export const goodsReceipts: GoodsReceipt[] = [
    {
        id: 1,
        number: 'GRN-0004',
        date: '2026-12-06',
        supplier: 'PT Tekstil Nusantara',
        warehouse: 'Gudang Utama',
        reference: 'SJ-88121',
        extraCost: 350000,
        note: 'Kirim lewat ekspedisi darat.',
        lines: [
            { sku: skus[0], qty: 200, cost: 52000 },
            { sku: skus[1], qty: 50, cost: 120000 },
        ],
    },
    {
        id: 2,
        number: 'GRN-0003',
        date: '2026-12-03',
        supplier: 'CV Garmen Sejahtera',
        warehouse: 'Gudang Cabang',
        reference: 'SJ-0412',
        extraCost: 0,
        note: '',
        lines: [{ sku: skus[2], qty: 80, cost: 95000 }],
    },
    {
        id: 3,
        number: 'GRN-0002',
        date: '2026-11-20',
        supplier: 'PT Tekstil Nusantara',
        warehouse: 'Gudang Utama',
        reference: 'SJ-87740',
        extraCost: 150000,
        note: '',
        lines: [{ sku: skus[0], qty: 100, cost: 51000 }],
    },
    {
        id: 4,
        number: 'GRN-0001',
        date: '2026-11-02',
        supplier: 'UD Aksesoris Prima',
        warehouse: 'Gudang Utama',
        reference: '',
        extraCost: 0,
        note: 'Pembelian tunai di toko.',
        lines: [{ sku: skus[3], qty: 60, cost: 48000 }],
    },
];

export const receiptSubtotal = (lines: PurchaseLine[]) => round(lines.reduce((n, l) => n + l.qty * l.cost, 0));
export const receiptTotal = (r: Pick<GoodsReceipt, 'lines' | 'extraCost'>) =>
    round(receiptSubtotal(r.lines) + r.extraCost);

// Biaya masuk dibagi ke tiap baris sebanding nilainya, sehingga HPP per unit sudah termasuk ongkos.
export const landedUnitCost = (r: Pick<GoodsReceipt, 'lines' | 'extraCost'>, line: PurchaseLine) => {
    const subtotal = receiptSubtotal(r.lines);
    return subtotal === 0 ? line.cost : round(line.cost * (1 + r.extraCost / subtotal));
};

export const receiptByNumber = (number: string) => goodsReceipts.find((r) => r.number === number) ?? goodsReceipts[0];
export const supplierOf = (name: string) => suppliers.find((s) => s.name === name);
export const lastCost = (sku: string) =>
    goodsReceipts.flatMap((r) => r.lines).find((l) => l.sku === sku)?.cost ?? costOf(sku);

export interface SupplierInvoice {
    id: number;
    // Nomor faktur sesuai dokumen dari pemasok.
    number: string;
    date: string;
    dueDate: string;
    supplier: string;
    term: string;
    receipt: string;
    taxRate: number;
}

export const invoiceBase = '/app/pembelian/faktur-pemasok';

export const supplierInvoices: SupplierInvoice[] = [
    {
        id: 1,
        number: 'TN/2026/1207',
        date: '2026-12-06',
        dueDate: '2027-01-05',
        supplier: 'PT Tekstil Nusantara',
        term: 'Net 30',
        receipt: 'GRN-0004',
        taxRate: 11,
    },
    {
        id: 2,
        number: 'GS-2290',
        date: '2026-12-03',
        dueDate: '2026-12-17',
        supplier: 'CV Garmen Sejahtera',
        term: 'Net 14',
        receipt: 'GRN-0003',
        taxRate: 11,
    },
    {
        id: 3,
        number: 'TN/2026/1120',
        date: '2026-11-20',
        dueDate: '2026-12-20',
        supplier: 'PT Tekstil Nusantara',
        term: 'Net 30',
        receipt: 'GRN-0002',
        taxRate: 11,
    },
];

export const invoiceLines = (invoice: SupplierInvoice) => receiptByNumber(invoice.receipt).lines;
export const invoiceSubtotal = (invoice: SupplierInvoice) => receiptSubtotal(invoiceLines(invoice));
export const invoiceTax = (invoice: SupplierInvoice) => round((invoiceSubtotal(invoice) * invoice.taxRate) / 100);
export const invoiceTotal = (invoice: SupplierInvoice) => round(invoiceSubtotal(invoice) + invoiceTax(invoice));
export const invoiceByNumber = (number: string) =>
    supplierInvoices.find((i) => i.number === number) ?? supplierInvoices[0];
export const invoiceById = (id: number) => supplierInvoices.find((i) => i.id === id) ?? supplierInvoices[0];

export interface SupplierPayment {
    id: number;
    number: string;
    date: string;
    invoice: string;
    method: string;
    amount: number;
}

export const paymentBase = '/app/pembelian/pembayaran-pemasok';

export const supplierPayments: SupplierPayment[] = [
    {
        id: 1,
        number: 'PAY-0003',
        date: '2026-12-05',
        invoice: 'TN/2026/1120',
        method: 'Transfer BCA',
        amount: 5000000,
    },
    {
        id: 2,
        number: 'PAY-0002',
        date: '2026-12-04',
        invoice: 'GS-2290',
        method: 'Tunai',
        amount: 3000000,
    },
    {
        id: 3,
        number: 'PAY-0001',
        date: '2026-11-25',
        invoice: 'TN/2026/1120',
        method: 'Transfer BCA',
        amount: 2000000,
    },
];

export const paidOf = (invoice: SupplierInvoice) =>
    round(supplierPayments.filter((p) => p.invoice === invoice.number).reduce((n, p) => n + p.amount, 0));
export const outstandingOf = (invoice: SupplierInvoice) => round(invoiceTotal(invoice) - paidOf(invoice));
export const isOverdue = (invoice: SupplierInvoice) => outstandingOf(invoice) > 0 && invoice.dueDate < today;

export type InvoiceStatus = 'Belum dibayar' | 'Sebagian' | 'Lunas';
export const statusOf = (invoice: SupplierInvoice): InvoiceStatus =>
    outstandingOf(invoice) <= 0 ? 'Lunas' : paidOf(invoice) > 0 ? 'Sebagian' : 'Belum dibayar';

export const invoiceOfReceipt = (receipt: string) => supplierInvoices.find((i) => i.receipt === receipt);

export const dueDateOf = (date: string, days: number) => addDays(date, days);

export const activeSuppliers = () => suppliers.filter((s) => s.active).map((s) => s.name);

// Tambah cepat dari form transaksi; pratinjau hanya menambah ke daftar di memori.
export function addSupplier(name: string) {
    const id = Math.max(0, ...suppliers.map((s) => s.id)) + 1;
    suppliers.push({
        id,
        code: `SUP-${String(id).padStart(4, '0')}`,
        name: name.trim(),
        category: String(supplierCategoryStore.get()[0].name),
        term: 'Tunai',
        phone: '',
        email: '',
        address: '',
        active: true,
    });
    return name.trim();
}

import type { MasterRow } from '@/components/MasterCrud';
import { customers } from '../customers/data';
import {
    activeNames,
    channelStore,
    commissionRuleStore,
    creditScoreStore,
    customerAddressStore,
    discountTypeStore,
    loyaltyStore,
    NO_GROUP,
    pricingRuleStore,
    customerGroupStore,
    paymentMethodStore,
    priceListStore,
    RESTOCK,
    returnReasonStore,
    segmentStore,
    SEGMENT_METRICS,
    taxStore,
    termStore,
    type MasterStore,
} from '../sales_master/store';

// Data contoh untuk pratinjau Transaksi Penjualan; belum terhubung ke jurnal atau stok.
export const base = '/app/penjualan/penjualan';
export const today = '2026-12-07';

// Gudang masih konstanta: modul Gudang sudah berbackend, belum ada props yang diteruskan ke pratinjau ini.
export const warehouses = ['Gudang Utama', 'Gudang Cabang'];

const active = (store: MasterStore) => store.get().filter((r) => r.active);
export const methods = () => activeNames(paymentMethodStore.get());
export const TAX_INCLUSIVE = 'Sudah termasuk pajak';
export const taxes = () =>
    active(taxStore).map((r) => ({
        name: String(r.name),
        rate: Number(r.rate),
        inclusive: r.mode === TAX_INCLUSIVE,
    }));
export const returnReasons = () =>
    active(returnReasonStore).map((r) => ({ name: String(r.name), restock: r.restock === RESTOCK }));

// Gambar contoh berupa ilustrasi SVG sederhana; produk sungguhan memakai foto dari penyimpanan.
const art = (color: string, shape: string) =>
    `data:image/svg+xml;utf8,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${color}"/>${shape}</svg>`,
    )}`;

const products = [
    {
        label: 'KPS-001-M · Kaos Polos M',
        price: 85000,
        cost: 52000,
        image: art('#ccfbf1', '<path d="M20 14l-10 8 6 8 6-4v26h24V26l6 4 6-8-10-8-6 4h-12z" fill="#0f766e"/>'),
    },
    {
        label: 'JNS-014-32 · Celana Jeans 32',
        price: 185000,
        cost: 120000,
        image: art('#dbeafe', '<path d="M20 8h24l4 48H36l-4-30-4 30H16z" fill="#1d4ed8"/>'),
    },
    {
        label: 'TAS-203 · Tas Ransel',
        price: 149000,
        cost: 95000,
        image: art(
            '#fef3c7',
            '<rect x="16" y="16" width="32" height="40" rx="8" fill="#b45309"/><rect x="22" y="34" width="20" height="10" rx="2" fill="#fcd34d"/>',
        ),
    },
];
// Produk tambahan agar katalog punya cukup item untuk uji gulir tak terbatas.
const extras = [
    'Kemeja Flanel',
    'Jaket Bomber',
    'Topi Baseball',
    'Sepatu Sneakers',
    'Kaos Kaki',
    'Ikat Pinggang',
    'Dompet Kulit',
    'Hoodie',
    'Rok Plisket',
    'Celana Chino',
    'Sandal Jepit',
    'Syal Rajut',
    'Kacamata',
    'Jam Tangan',
    'Tas Selempang',
    'Kemeja Batik',
];
const palette = [
    ['#fce7f3', '#be185d'],
    ['#ede9fe', '#6d28d9'],
    ['#dcfce7', '#15803d'],
    ['#fee2e2', '#b91c1c'],
    ['#e0f2fe', '#0369a1'],
];
extras.forEach((name, i) => {
    const [bg, fg] = palette[i % palette.length];
    products.push({
        label: `PRD-${String(i + 1).padStart(3, '0')} · ${name}`,
        price: 45000 + i * 12500,
        cost: Math.round((45000 + i * 12500) * 0.62),
        image: art(bg, `<circle cx="32" cy="32" r="${14 + (i % 4) * 3}" fill="${fg}"/>`),
    });
});
export const catalog = products.map((p) => ({ sku: p.label, image: p.image, price: p.price }));
export const skus = products.map((p) => p.label);
export const costOf = (sku: string) => products.find((p) => p.label === sku)?.cost ?? 0;
export const imageOf = (sku: string) => products.find((p) => p.label === sku)?.image ?? '';

export const customerOf = (name: string) => customers.find((c) => c.name === name);

// Kanal dengan Price List menggantikan harga kelompok pelanggan; tanpa kanal, harga mengikuti kelompoknya.
// Price List yang belum berlaku pada `date` diabaikan sehingga harga kembali ke harga dasar.
export const unitPrice = (sku: string, customer: string, channel?: string, date?: string) => {
    const base = products.find((p) => p.label === sku)?.price ?? 0;
    const group = customerOf(customer)?.group;
    const priceList =
        channelStore.get().find((c) => c.name === channel)?.priceList ??
        customerGroupStore.get().find((g) => g.name === group)?.priceList;
    const list = priceListStore.get().find((p) => p.name === priceList);
    const started = !date || !list?.validFrom || String(list.validFrom) <= date;
    const discount = started ? Number(list?.discount ?? 0) : 0;
    return Math.round(base * (1 - discount / 100));
};

// Tanggal dihitung di UTC agar tidak bergeser oleh zona waktu.
export const addDays = (date: string, days: number) => {
    const start = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(start.getTime())) return '';
    start.setUTCDate(start.getUTCDate() + days);
    return start.toISOString().slice(0, 10);
};

export const termDays = (term?: string) => Number(termStore.get().find((t) => t.name === term)?.days ?? 0);
export const dueDateOf = (date: string, term?: string) => addDays(date, termDays(term));

// Alamat berlabel milik pelanggan; tanpa label (atau tak ditemukan) memakai alamat utama pelanggan.
export const addressesOf = (customer: string, kind: 'Tagih' | 'Kirim') =>
    active(customerAddressStore).filter((a) => a.customer === customer && a.kind === kind);
export const addressOf = (customer: string, label?: string) =>
    String(
        customerAddressStore.get().find((a) => a.customer === customer && a.label === label)?.address ??
            customerOf(customer)?.address ??
            '',
    );

const round = (value: number) => Math.round(value * 100) / 100;

export interface Line {
    sku: string;
    qty: number;
    discount: number;
}

// Konteks harga sebuah faktur; Sale dan state form sama-sama memenuhinya.
export interface Pricing {
    customer: string;
    channel?: string;
    date: string;
    discountType?: string;
    // Poin loyalti yang ditukar pada faktur ini.
    redeemPoints?: number;
}

const ruleApplies = (rule: MasterRow, line: Line, pricing: Pricing) => {
    switch (rule.type) {
        case 'Volume':
            return Number(rule.minQty) > 0 && line.qty >= Number(rule.minQty);
        case 'Periode':
            return (
                (!!rule.validFrom || !!rule.validTo) &&
                (!rule.validFrom || pricing.date >= rule.validFrom) &&
                (!rule.validTo || pricing.date <= rule.validTo)
            );
        case 'Kelompok':
            return rule.group !== NO_GROUP && rule.group === customerOf(pricing.customer)?.group;
        default:
            return false;
    }
};

// Aturan Harga tidak ditumpuk: potongan terbesar yang berlaku dipakai.
export const ruleOf = (line: Line, pricing: Pricing) =>
    active(pricingRuleStore)
        .filter((rule) => ruleApplies(rule, line, pricing))
        .sort((a, b) => Number(b.discount) - Number(a.discount))[0];

export const lineTotal = (line: Line, pricing: Pricing) =>
    round(
        line.qty *
            unitPrice(line.sku, pricing.customer, pricing.channel, pricing.date) *
            (1 - Number(ruleOf(line, pricing)?.discount ?? 0) / 100) *
            (1 - line.discount / 100),
    );

// Jenis diskon faktur: Persen dari subtotal, Nominal dan Promo berupa potongan tetap (tidak melebihi subtotal).
export const discountOf = (subtotal: number, discountType?: string) => {
    const type = discountTypeStore.get().find((t) => t.active && t.name === discountType);
    if (!type) return 0;
    return round(
        type.kind === 'Persen' ? (subtotal * Number(type.value)) / 100 : Math.min(subtotal, Number(type.value)),
    );
};

// `inclusive`: harga sudah memuat pajak, jadi pajak diambil dari dalam harga dan tidak menambah total.
export function totals(lines: Line[], pricing: Pricing, taxRate: number, inclusive = false) {
    const subtotal = round(lines.reduce((sum, line) => sum + lineTotal(line, pricing), 0));
    const discount = discountOf(subtotal, pricing.discountType);
    const net = subtotal - discount;
    const tax = round(inclusive ? (net * taxRate) / (100 + taxRate) : (net * taxRate) / 100);
    // Penukaran poin mengurangi total tagihan setelah pajak, dibatasi tidak melebihi tagihan.
    const beforePoints = round(inclusive ? net : net + tax);
    const pointsValue = Math.min(beforePoints, round((pricing.redeemPoints ?? 0) * redeemRateOf(pricing.customer)));
    return { subtotal, discount, tax, pointsValue, total: round(beforePoints - pointsValue) };
}

export const loyaltyOf = (customer: string) => {
    const program = customerOf(customer)?.loyalty;
    return program ? active(loyaltyStore).find((p) => p.name === program) : undefined;
};
const redeemRateOf = (customer: string) => Number(loyaltyOf(customer)?.redeem ?? 0);

// Poin diperoleh dari belanja bersih (setelah diskon, sebelum pajak) per kelipatan nilai program.
export const pointsEarned = (lines: Line[], pricing: Pricing) => {
    const spend = Number(loyaltyOf(pricing.customer)?.spend ?? 0);
    if (spend <= 0) return 0;
    const { subtotal, discount } = totals(lines, pricing, 0);
    return Math.floor((subtotal - discount) / spend);
};

// Komisi sales mengikuti aturan aktif atas nama sales tersebut: Omzet = belanja bersih, Laba kotor = dikurangi HPP.
export const commissionOf = (lines: Line[], pricing: Pricing, rep?: string) => {
    const rule = active(commissionRuleStore).find((r) => r.rep === rep);
    if (!rule) return 0;
    const { subtotal, discount } = totals(lines, pricing, 0);
    const net = subtotal - discount;
    const cost = lines.reduce((sum, line) => sum + line.qty * costOf(line.sku), 0);
    return round((Math.max(0, rule.basis === 'Laba kotor' ? net - cost : net) * Number(rule.rate)) / 100);
};

export const creditScoreOf = (customer: string) => active(creditScoreStore).find((s) => s.customer === customer);

export interface Sale {
    id: number;
    number: string;
    date: string;
    dueDate: string;
    customer: string;
    warehouse: string;
    salesRep?: string;
    channel?: string;
    discountType?: string;
    redeemPoints?: number;
    term?: string;
    billingAddress?: string;
    shippingAddress?: string;
    taxRate: number;
    taxInclusive?: boolean;
    lines: Line[];
    draft?: boolean;
}

export const sales: Sale[] = [
    {
        id: 1,
        number: 'INV-0006',
        date: '2026-12-07',
        dueDate: '2027-01-06',
        term: 'Net 30',
        customer: 'PT Nusantara Retail',
        warehouse: 'Gudang Utama',
        taxRate: 11,
        discountType: 'Potongan Langsung',
        lines: [{ sku: skus[0], qty: 120, discount: 5 }],
        draft: true,
    },
    {
        id: 2,
        number: 'INV-0005',
        date: '2026-12-06',
        dueDate: '2026-12-20',
        term: 'Net 14',
        billingAddress: 'Kantor',
        shippingAddress: 'Gudang',
        customer: 'Toko Maju Jaya',
        warehouse: 'Gudang Utama',
        salesRep: 'Andi Pratama',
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
        term: 'Tunai',
        customer: 'Budi Santoso',
        warehouse: 'Gudang Cabang',
        salesRep: 'Rina Wulandari',
        channel: 'Toko Utama',
        taxRate: 11,
        lines: [{ sku: skus[0], qty: 2, discount: 0 }],
    },
    {
        id: 4,
        number: 'INV-0003',
        date: '2026-11-01',
        dueDate: '2026-12-01',
        term: 'Net 30',
        billingAddress: 'Pusat',
        customer: 'CV Sumber Rejeki',
        warehouse: 'Gudang Utama',
        salesRep: 'Dedi Kurniawan',
        channel: 'Penjualan Grosir',
        taxRate: 11,
        lines: [{ sku: skus[1], qty: 400, discount: 10 }],
    },
    {
        id: 5,
        number: 'INV-0002',
        date: '2026-11-20',
        dueDate: '2026-12-20',
        term: 'Net 30',
        customer: 'PT Nusantara Retail',
        warehouse: 'Gudang Utama',
        taxRate: 11,
        lines: [{ sku: skus[2], qty: 60, discount: 0 }],
    },
];

export const saleById = (id: number) => sales.find((s) => s.id === id) ?? sales[0];
export const saleByNumber = (number: string) => sales.find((s) => s.number === number) ?? sales[0];
export const totalOf = (sale: Sale) => totals(sale.lines, sale, sale.taxRate, sale.taxInclusive).total;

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
    {
        id: 1,
        number: 'PAY-0002',
        date: '2026-12-06',
        sale: 'INV-0005',
        method: 'Transfer BCA',
        amount: 2000000,
    },
    {
        id: 2,
        number: 'PAY-0001',
        date: '2026-12-05',
        sale: 'INV-0004',
        method: 'Tunai',
    },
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

// Harga bersih per unit yang benar-benar dibayar pelanggan: setelah aturan harga, diskon baris, dan diskon faktur.
export const netUnitPrice = (sale: Sale, line: Line) => {
    const { subtotal, discount } = totals(sale.lines, sale, 0);
    return line.qty > 0 && subtotal > 0 ? (lineTotal(line, sale) / line.qty) * (1 - discount / subtotal) : 0;
};

export const refundOf = (ret: SaleReturn) => {
    const sale = saleByNumber(ret.sale);
    const line = sale.lines.find((l) => l.sku === ret.sku);
    return round(ret.qty * (line ? netUnitPrice(sale, line) : 0) * (sale.taxInclusive ? 1 : 1 + sale.taxRate / 100));
};

export const commissionOfSale = (sale: Sale) => (sale.draft ? 0 : commissionOf(sale.lines, sale, sale.salesRep));

const daysBetween = (from: string, to: string) => Math.floor((Date.parse(to) - Date.parse(from)) / 86400000);

// Segmen dihitung dari faktur selesai; pelanggan tanpa transaksi dianggap tidak aktif untuk "Tanpa transaksi".
const inSegment = (segment: MasterRow, customer: string) => {
    const mine = sales.filter((s) => !s.draft && s.customer === customer);
    const threshold = Number(segment.threshold);
    switch (segment.metric) {
        case SEGMENT_METRICS[0]:
            return mine.length >= threshold;
        case SEGMENT_METRICS[1]:
            return mine.reduce((sum, s) => sum + totalOf(s), 0) >= threshold;
        case SEGMENT_METRICS[2]: {
            const last = mine
                .map((s) => s.date)
                .sort()
                .at(-1);
            return !last || daysBetween(last, today) >= threshold;
        }
        default:
            return false;
    }
};
export const segmentsOf = (customer: string) =>
    active(segmentStore)
        .filter((segment) => inSegment(segment, customer))
        .map((segment) => String(segment.name));
export const segmentMembers = (segment: MasterRow) =>
    customers.filter((c) => c.active && inSegment(segment, c.name)).length;

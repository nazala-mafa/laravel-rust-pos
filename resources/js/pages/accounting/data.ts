export { today } from '../sales/data';

// Data contoh untuk pratinjau Akuntansi; belum terhubung ke posting engine atau modul operasional.
export type AccountType = 'Aset' | 'Kewajiban' | 'Ekuitas' | 'Pendapatan' | 'HPP' | 'Beban';

export interface Account {
    code: string;
    name: string;
    type: AccountType;
    // Akun induk (header) tidak bisa dijurnal langsung.
    parent?: string;
    header: boolean;
    active: boolean;
}

export const accountTypes: AccountType[] = ['Aset', 'Kewajiban', 'Ekuitas', 'Pendapatan', 'HPP', 'Beban'];

export const accounts: Account[] = [
    { code: '1000', name: 'Aset', type: 'Aset', header: true, active: true },
    { code: '1100', name: 'Kas dan Bank', type: 'Aset', parent: '1000', header: true, active: true },
    { code: '1110', name: 'Kas Kecil', type: 'Aset', parent: '1100', header: false, active: true },
    { code: '1120', name: 'Bank BCA', type: 'Aset', parent: '1100', header: false, active: true },
    { code: '1200', name: 'Piutang Usaha', type: 'Aset', parent: '1000', header: false, active: true },
    { code: '1300', name: 'Persediaan Barang', type: 'Aset', parent: '1000', header: false, active: true },
    { code: '1400', name: 'PPN Masukan', type: 'Aset', parent: '1000', header: false, active: true },
    { code: '2000', name: 'Kewajiban', type: 'Kewajiban', header: true, active: true },
    { code: '2100', name: 'Utang Usaha', type: 'Kewajiban', parent: '2000', header: false, active: true },
    { code: '2200', name: 'PPN Keluaran', type: 'Kewajiban', parent: '2000', header: false, active: true },
    {
        code: '2300',
        name: 'Barang Diterima Belum Difaktur',
        type: 'Kewajiban',
        parent: '2000',
        header: false,
        active: true,
    },
    { code: '3000', name: 'Ekuitas', type: 'Ekuitas', header: true, active: true },
    { code: '3100', name: 'Modal Disetor', type: 'Ekuitas', parent: '3000', header: false, active: true },
    { code: '3200', name: 'Laba Ditahan', type: 'Ekuitas', parent: '3000', header: false, active: true },
    { code: '4000', name: 'Pendapatan', type: 'Pendapatan', header: true, active: true },
    { code: '4100', name: 'Penjualan', type: 'Pendapatan', parent: '4000', header: false, active: true },
    { code: '4200', name: 'Retur Penjualan', type: 'Pendapatan', parent: '4000', header: false, active: true },
    { code: '5000', name: 'Harga Pokok Penjualan', type: 'HPP', header: true, active: true },
    { code: '5100', name: 'HPP Barang Dagang', type: 'HPP', parent: '5000', header: false, active: true },
    { code: '5200', name: 'Selisih Persediaan', type: 'HPP', parent: '5000', header: false, active: true },
    { code: '5300', name: 'Barang Rusak', type: 'HPP', parent: '5000', header: false, active: true },
    { code: '6000', name: 'Beban Operasional', type: 'Beban', header: true, active: true },
    { code: '6100', name: 'Beban Gaji', type: 'Beban', parent: '6000', header: false, active: true },
    { code: '6200', name: 'Beban Sewa', type: 'Beban', parent: '6000', header: false, active: true },
    { code: '6300', name: 'Beban Listrik dan Air', type: 'Beban', parent: '6000', header: false, active: false },
];

export const accountLabel = (code: string) => `${code} · ${accounts.find((a) => a.code === code)?.name ?? code}`;
export const postable = accounts.filter((a) => !a.header && a.active);
export const depthOf = (account: Account): number => (account.parent ? 1 + depthOf(accountOf(account.parent)) : 0);
export const accountOf = (code: string) => accounts.find((a) => a.code === code)!;

// Saldo normal: aset, HPP, dan beban bertambah di debit; sisanya di kredit.
export const debitNormal = (type: AccountType) => type === 'Aset' || type === 'HPP' || type === 'Beban';

export type JournalStatus = 'Draft' | 'Diposting' | 'Dibalik';
export type JournalSource = 'Manual' | 'Penjualan' | 'Pembelian' | 'Persediaan';

export interface JournalLine {
    account: string;
    debit: number;
    credit: number;
}

export interface Journal {
    id: number;
    number: string;
    date: string;
    memo: string;
    source: JournalSource;
    sourceRef?: string;
    status: JournalStatus;
    lines: JournalLine[];
}

export const journalBase = '/app/akuntansi/jurnal';

export const journals: Journal[] = [
    {
        id: 1,
        number: 'JU-2026-0001',
        date: '2026-12-01',
        memo: 'Setoran modal awal',
        source: 'Manual',
        status: 'Diposting',
        lines: [
            { account: '1120', debit: 250000000, credit: 0 },
            { account: '3100', debit: 0, credit: 250000000 },
        ],
    },
    {
        id: 2,
        number: 'JU-2026-0002',
        date: '2026-12-02',
        memo: 'Penerimaan barang GR-0001',
        source: 'Pembelian',
        sourceRef: 'Penerimaan Barang GR-0001',
        status: 'Diposting',
        lines: [
            { account: '1300', debit: 48000000, credit: 0 },
            { account: '2300', debit: 0, credit: 48000000 },
        ],
    },
    {
        id: 3,
        number: 'JU-2026-0003',
        date: '2026-12-03',
        memo: 'Faktur pemasok SI-0001',
        source: 'Pembelian',
        sourceRef: 'Faktur Pemasok SI-0001',
        status: 'Diposting',
        lines: [
            { account: '2300', debit: 48000000, credit: 0 },
            { account: '1400', debit: 5280000, credit: 0 },
            { account: '2100', debit: 0, credit: 53280000 },
        ],
    },
    {
        id: 4,
        number: 'JU-2026-0004',
        date: '2026-12-04',
        memo: 'Penjualan INV-0001',
        source: 'Penjualan',
        sourceRef: 'Faktur Penjualan INV-0001',
        status: 'Diposting',
        lines: [
            { account: '1200', debit: 22200000, credit: 0 },
            { account: '4100', debit: 0, credit: 20000000 },
            { account: '2200', debit: 0, credit: 2200000 },
        ],
    },
    {
        id: 5,
        number: 'JU-2026-0005',
        date: '2026-12-04',
        memo: 'HPP penjualan INV-0001',
        source: 'Penjualan',
        sourceRef: 'Faktur Penjualan INV-0001',
        status: 'Diposting',
        lines: [
            { account: '5100', debit: 12500000, credit: 0 },
            { account: '1300', debit: 0, credit: 12500000 },
        ],
    },
    {
        id: 6,
        number: 'JU-2026-0006',
        date: '2026-12-05',
        memo: 'Pembayaran pemasok SP-0001',
        source: 'Pembelian',
        sourceRef: 'Pembayaran Pemasok SP-0001',
        status: 'Diposting',
        lines: [
            { account: '2100', debit: 20000000, credit: 0 },
            { account: '1120', debit: 0, credit: 20000000 },
        ],
    },
    {
        id: 7,
        number: 'JU-2026-0007',
        date: '2026-12-05',
        memo: 'Penyesuaian stok opname gudang utama',
        source: 'Persediaan',
        sourceRef: 'Penyesuaian Stok SA-0003',
        status: 'Diposting',
        lines: [
            { account: '5200', debit: 750000, credit: 0 },
            { account: '1300', debit: 0, credit: 750000 },
        ],
    },
    {
        id: 8,
        number: 'JU-2026-0008',
        date: '2026-12-06',
        memo: 'Bayar sewa toko Desember',
        source: 'Manual',
        status: 'Dibalik',
        lines: [
            { account: '6200', debit: 8000000, credit: 0 },
            { account: '1120', debit: 0, credit: 8000000 },
        ],
    },
    {
        id: 9,
        number: 'JU-2026-0009',
        date: '2026-12-06',
        memo: 'Balik JU-2026-0008 (salah nominal)',
        source: 'Manual',
        status: 'Diposting',
        lines: [
            { account: '1120', debit: 8000000, credit: 0 },
            { account: '6200', debit: 0, credit: 8000000 },
        ],
    },
    {
        id: 10,
        number: 'JU-2026-0010',
        date: '2026-12-07',
        memo: 'Bayar sewa toko Desember',
        source: 'Manual',
        status: 'Draft',
        lines: [
            { account: '6200', debit: 6500000, credit: 0 },
            { account: '1120', debit: 0, credit: 6500000 },
        ],
    },
];

export const journalById = (id: number) => journals.find((j) => j.id === id) ?? journals[0];
export const debitOf = (journal: Journal) => journal.lines.reduce((n, l) => n + l.debit, 0);
export const creditOf = (journal: Journal) => journal.lines.reduce((n, l) => n + l.credit, 0);
export const statusTone = (status: string) =>
    status === 'Diposting' || status === 'Berhasil' || status === 'Terbuka'
        ? ('teal' as const)
        : status === 'Draft' || status === 'Menunggu' || status === 'Ditutup'
          ? ('amber' as const)
          : status === 'Gagal'
            ? ('red' as const)
            : ('gray' as const);

export interface PostingEvent {
    id: number;
    date: string;
    event: string;
    ref: string;
    module: string;
    status: 'Berhasil' | 'Gagal' | 'Menunggu';
    journal?: string;
    reason?: string;
}

export const postingEvents: PostingEvent[] = [
    {
        id: 1,
        date: '2026-12-02',
        event: 'Penerimaan barang',
        ref: 'GR-0001',
        module: 'Pembelian',
        status: 'Berhasil',
        journal: 'JU-2026-0002',
    },
    {
        id: 2,
        date: '2026-12-03',
        event: 'Faktur pemasok',
        ref: 'SI-0001',
        module: 'Pembelian',
        status: 'Berhasil',
        journal: 'JU-2026-0003',
    },
    {
        id: 3,
        date: '2026-12-04',
        event: 'Faktur penjualan',
        ref: 'INV-0001',
        module: 'Penjualan',
        status: 'Berhasil',
        journal: 'JU-2026-0004',
    },
    {
        id: 4,
        date: '2026-12-05',
        event: 'Penyesuaian stok',
        ref: 'SA-0003',
        module: 'Persediaan',
        status: 'Berhasil',
        journal: 'JU-2026-0007',
    },
    {
        id: 5,
        date: '2026-12-06',
        event: 'Pembayaran pelanggan',
        ref: 'RC-0002',
        module: 'Penjualan',
        status: 'Gagal',
        reason: 'Akun peran "Kas/Bank penerimaan" belum dipetakan.',
    },
    {
        id: 6,
        date: '2026-12-06',
        event: 'Barang rusak',
        ref: 'DG-0001',
        module: 'Persediaan',
        status: 'Gagal',
        reason: 'Periode Desember 2026 sudah ditutup untuk tanggal transaksi 2026-11-30.',
    },
    { id: 7, date: '2026-12-07', event: 'Retur penjualan', ref: 'SR-0001', module: 'Penjualan', status: 'Menunggu' },
];

export interface Period {
    id: number;
    name: string;
    start: string;
    end: string;
    status: 'Terbuka' | 'Ditutup' | 'Terkunci';
}

export const periods: Period[] = [
    { id: 1, name: 'September 2026', start: '2026-09-01', end: '2026-09-30', status: 'Terkunci' },
    { id: 2, name: 'Oktober 2026', start: '2026-10-01', end: '2026-10-31', status: 'Terkunci' },
    { id: 3, name: 'November 2026', start: '2026-11-01', end: '2026-11-30', status: 'Ditutup' },
    { id: 4, name: 'Desember 2026', start: '2026-12-01', end: '2026-12-31', status: 'Terbuka' },
    { id: 5, name: 'Januari 2027', start: '2027-01-01', end: '2027-01-31', status: 'Terbuka' },
];

export interface PostingRule {
    id: number;
    event: string;
    description: string;
    active: boolean;
    lines: { side: 'Debit' | 'Kredit'; role: string }[];
}

export const postingRules: PostingRule[] = [
    {
        id: 1,
        event: 'Faktur penjualan',
        description: 'Mengakui piutang, pendapatan, dan PPN keluaran.',
        active: true,
        lines: [
            { side: 'Debit', role: 'Piutang usaha' },
            { side: 'Kredit', role: 'Pendapatan penjualan' },
            { side: 'Kredit', role: 'PPN keluaran' },
        ],
    },
    {
        id: 2,
        event: 'HPP penjualan',
        description: 'Memindahkan nilai persediaan ke harga pokok.',
        active: true,
        lines: [
            { side: 'Debit', role: 'HPP' },
            { side: 'Kredit', role: 'Persediaan' },
        ],
    },
    {
        id: 3,
        event: 'Pembayaran pelanggan',
        description: 'Menerima kas atau bank dan mengurangi piutang.',
        active: true,
        lines: [
            { side: 'Debit', role: 'Kas/Bank penerimaan' },
            { side: 'Kredit', role: 'Piutang usaha' },
        ],
    },
    {
        id: 4,
        event: 'Penerimaan barang',
        description: 'Menambah persediaan, menunggu faktur pemasok.',
        active: true,
        lines: [
            { side: 'Debit', role: 'Persediaan' },
            { side: 'Kredit', role: 'Barang diterima belum difaktur' },
        ],
    },
    {
        id: 5,
        event: 'Faktur pemasok',
        description: 'Mengakui utang usaha dan PPN masukan.',
        active: true,
        lines: [
            { side: 'Debit', role: 'Barang diterima belum difaktur' },
            { side: 'Debit', role: 'PPN masukan' },
            { side: 'Kredit', role: 'Utang usaha' },
        ],
    },
    {
        id: 6,
        event: 'Penyesuaian stok',
        description: 'Selisih persediaan dari penyesuaian plus atau minus.',
        active: true,
        lines: [
            { side: 'Debit', role: 'Selisih persediaan' },
            { side: 'Kredit', role: 'Persediaan' },
        ],
    },
    {
        id: 7,
        event: 'Barang rusak',
        description: 'Mengakui kerugian barang rusak.',
        active: false,
        lines: [
            { side: 'Debit', role: 'Beban barang rusak' },
            { side: 'Kredit', role: 'Persediaan' },
        ],
    },
];

export const roleMappings: { role: string; hint: string; account?: string }[] = [
    { role: 'Kas/Bank penerimaan', hint: 'Penerimaan dari pelanggan', account: undefined },
    { role: 'Kas/Bank pembayaran', hint: 'Pembayaran ke pemasok', account: '1120' },
    { role: 'Piutang usaha', hint: 'Faktur penjualan', account: '1200' },
    { role: 'Persediaan', hint: 'Stok barang dagang', account: '1300' },
    { role: 'PPN masukan', hint: 'Pajak pembelian', account: '1400' },
    { role: 'Utang usaha', hint: 'Faktur pemasok', account: '2100' },
    { role: 'PPN keluaran', hint: 'Pajak penjualan', account: '2200' },
    { role: 'Barang diterima belum difaktur', hint: 'Penerimaan sebelum faktur', account: '2300' },
    { role: 'Pendapatan penjualan', hint: 'Faktur penjualan', account: '4100' },
    { role: 'HPP', hint: 'Harga pokok penjualan', account: '5100' },
    { role: 'Selisih persediaan', hint: 'Penyesuaian stok', account: '5200' },
    { role: 'Beban barang rusak', hint: 'Barang rusak', account: '5300' },
];

export interface LedgerRow {
    journal: Journal;
    memo: string;
    debit: number;
    credit: number;
    balance: number;
}

// Hanya jurnal berstatus Diposting yang masuk buku besar; saldo awal = mutasi sebelum `from`.
export function ledgerOf(code: string, from: string, to: string) {
    const normal = debitNormal(accountOf(code).type);
    const signed = (debit: number, credit: number) => (normal ? debit - credit : credit - debit);
    const lines = journals
        .filter((j) => j.status === 'Diposting')
        .flatMap((journal) => journal.lines.filter((l) => l.account === code).map((l) => ({ journal, ...l })))
        .sort((a, b) => a.journal.date.localeCompare(b.journal.date) || a.journal.id - b.journal.id);
    const opening = lines.filter((l) => l.journal.date < from).reduce((n, l) => n + signed(l.debit, l.credit), 0);
    let balance = opening;
    const rows: LedgerRow[] = lines
        .filter((l) => l.journal.date >= from && l.journal.date <= to)
        .map((l) => {
            balance += signed(l.debit, l.credit);
            return { journal: l.journal, memo: l.journal.memo, debit: l.debit, credit: l.credit, balance };
        });
    return { opening, rows, closing: balance };
}

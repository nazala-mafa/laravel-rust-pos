import {
    accountOf,
    accounts,
    debitNormal,
    journals,
    periods,
    postingEvents,
    roleMappings,
    type Account,
    type AccountType,
} from '../accounting/data';

export { today } from '../accounting/data';

// Data laporan dihitung dari jurnal contoh Akuntansi (hanya yang berstatus Diposting); belum dari server.
export const reportBase = '/app/laporan';
export const defaultRange = { from: '2026-12-01', to: '2026-12-31' };

const posted = journals.filter((j) => j.status === 'Diposting');
const lines = posted.flatMap((journal) => journal.lines.map((line) => ({ journal, ...line })));

export const natural = (account: Account, debit: number, credit: number) =>
    debitNormal(account.type) ? debit - credit : credit - debit;

// Mutasi akun pada rentang; `from` kosong berarti sejak awal.
export function movement(code: string, from: string, to: string) {
    const rows = lines.filter((l) => l.account === code && l.journal.date >= from && l.journal.date <= to);
    return { debit: rows.reduce((n, l) => n + l.debit, 0), credit: rows.reduce((n, l) => n + l.credit, 0) };
}

export const balanceAt = (code: string, to: string) => {
    const { debit, credit } = movement(code, '0000-00-00', to);
    return natural(accountOf(code), debit, credit);
};

const dayBefore = (date: string) => {
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
};

export interface TrialRow {
    account: Account;
    opening: number;
    debit: number;
    credit: number;
    closing: number;
}

export function trialBalance(from: string, to: string): TrialRow[] {
    return accounts
        .filter((a) => !a.header)
        .map((account) => {
            const opening = balanceAt(account.code, dayBefore(from));
            const { debit, credit } = movement(account.code, from, to);
            return { account, opening, debit, credit, closing: opening + natural(account, debit, credit) };
        })
        .filter((r) => r.opening || r.debit || r.credit);
}

// Saldo akun per kelompok untuk laba rugi: positif = nilai kelompoknya.
export function sectionRows(type: AccountType, from: string, to: string) {
    return accounts
        .filter((a) => !a.header && a.type === type)
        .map((account) => {
            const { debit, credit } = movement(account.code, from, to);
            return { account, amount: natural(account, debit, credit) };
        })
        .filter((r) => r.amount !== 0);
}

export const sum = (rows: { amount: number }[]) => rows.reduce((n, r) => n + r.amount, 0);

export function incomeStatement(from: string, to: string) {
    const revenue = sectionRows('Pendapatan', from, to);
    const cogs = sectionRows('HPP', from, to);
    const expenses = sectionRows('Beban', from, to);
    const gross = sum(revenue) - sum(cogs);
    return { revenue, cogs, expenses, gross, net: gross - sum(expenses) };
}

export function balanceSheet(to: string) {
    const at = (type: AccountType) =>
        accounts
            .filter((a) => !a.header && a.type === type)
            .map((account) => ({ account, amount: balanceAt(account.code, to) }))
            .filter((r) => r.amount !== 0);
    const assets = at('Aset');
    const liabilities = at('Kewajiban');
    const equity = at('Ekuitas');
    // Laba berjalan = seluruh laba rugi sampai tanggal ini yang belum ditutup ke laba ditahan.
    const profit = incomeStatement('0000-00-00', to).net;
    return { assets, liabilities, equity, profit, balanced: sum(assets) === sum(liabilities) + sum(equity) + profit };
}

const cashCodes = ['1110', '1120'];

export type CashActivity = 'Operasional' | 'Investasi' | 'Pendanaan';

// Kas masuk/keluar diklasifikasikan menurut akun lawannya: ekuitas = pendanaan, sisanya operasional.
export function cashFlow(from: string, to: string) {
    const items: { activity: CashActivity; label: string; amount: number }[] = [];
    for (const journal of posted.filter((j) => j.date >= from && j.date <= to)) {
        const cash = journal.lines
            .filter((l) => cashCodes.includes(l.account))
            .reduce((n, l) => n + l.debit - l.credit, 0);
        if (!cash) continue;
        const other = journal.lines.find((l) => !cashCodes.includes(l.account))!;
        items.push({
            activity: accountOf(other.account).type === 'Ekuitas' ? 'Pendanaan' : 'Operasional',
            label: journal.memo,
            amount: cash,
        });
    }
    const total = (activity: CashActivity) =>
        items.filter((i) => i.activity === activity).reduce((n, i) => n + i.amount, 0);
    const opening = cashCodes.reduce((n, c) => n + balanceAt(c, dayBefore(from)), 0);
    const net = items.reduce((n, i) => n + i.amount, 0);
    return { items, total, opening, net, closing: opening + net };
}

// Saldo buku pembantu contoh; selisih terhadap buku besar muncul bila belum sinkron.
export const reconciliation = [
    { name: 'Piutang usaha', code: '1200', subledger: 22200000, source: 'Piutang Penjualan' },
    { name: 'Utang usaha', code: '2100', subledger: 33280000, source: 'Utang Pembelian' },
    { name: 'Persediaan', code: '1300', subledger: 34250000, source: 'Saldo Stok' },
].map((r) => ({ ...r, ledger: balanceAt(r.code, '2026-12-31') }));

export interface Check {
    label: string;
    detail: string;
    ok: boolean;
}

export function closeChecks(periodId: number): Check[] {
    const period = periods.find((p) => p.id === periodId)!;
    const inRange = (date: string) => date >= period.start && date <= period.end;
    const drafts = journals.filter((j) => j.status === 'Draft' && inRange(j.date)).length;
    const events = postingEvents.filter((e) => e.status !== 'Berhasil' && inRange(e.date)).length;
    const gaps = period.status === 'Terbuka' && inRange('2026-12-31') ? reconciliation.filter((r) => r.ledger !== r.subledger).length : 0;
    const unmapped = roleMappings.filter((m) => !m.account).length;
    return [
        { label: 'Tidak ada jurnal draft', detail: `${drafts} jurnal draft di periode ini`, ok: drafts === 0 },
        { label: 'Semua peristiwa posting berhasil', detail: `${events} peristiwa gagal atau menunggu`, ok: events === 0 },
        { label: 'Buku pembantu sesuai buku besar', detail: `${gaps} akun kontrol berselisih`, ok: gaps === 0 },
        { label: 'Semua peran akun terpetakan', detail: `${unmapped} peran belum dipetakan`, ok: unmapped === 0 },
    ];
}

export interface AuditEntry {
    id: number;
    time: string;
    user: string;
    action: 'Membuat' | 'Memposting' | 'Membalik' | 'Menutup periode' | 'Mengubah pemetaan';
    target: string;
    journalId?: number;
}

export const auditTrail: AuditEntry[] = [
    { id: 1, time: '2026-12-01 09:12', user: 'Rina Wulandari', action: 'Memposting', target: 'JU-2026-0001 · Setoran modal awal', journalId: 1 },
    { id: 2, time: '2026-12-02 10:03', user: 'Sistem', action: 'Memposting', target: 'JU-2026-0002 · Penerimaan barang GR-0001', journalId: 2 },
    { id: 3, time: '2026-12-03 14:27', user: 'Sistem', action: 'Memposting', target: 'JU-2026-0003 · Faktur pemasok SI-0001', journalId: 3 },
    { id: 4, time: '2026-12-04 11:45', user: 'Sistem', action: 'Memposting', target: 'JU-2026-0004 · Penjualan INV-0001', journalId: 4 },
    { id: 5, time: '2026-12-05 16:20', user: 'Budi Santoso', action: 'Memposting', target: 'JU-2026-0007 · Penyesuaian stok', journalId: 7 },
    { id: 6, time: '2026-12-06 08:50', user: 'Rina Wulandari', action: 'Memposting', target: 'JU-2026-0008 · Bayar sewa toko Desember', journalId: 8 },
    { id: 7, time: '2026-12-06 09:05', user: 'Rina Wulandari', action: 'Membalik', target: 'JU-2026-0008 → JU-2026-0009', journalId: 9 },
    { id: 8, time: '2026-12-06 13:30', user: 'Budi Santoso', action: 'Mengubah pemetaan', target: 'Peran Kas/Bank pembayaran → 1120 · Bank BCA' },
    { id: 9, time: '2026-12-07 08:15', user: 'Rina Wulandari', action: 'Membuat', target: 'JU-2026-0010 · Bayar sewa toko Desember', journalId: 10 },
    { id: 10, time: '2026-12-01 17:40', user: 'Budi Santoso', action: 'Menutup periode', target: 'November 2026' },
];

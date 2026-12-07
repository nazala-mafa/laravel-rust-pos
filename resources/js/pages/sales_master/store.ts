import { useSyncExternalStore } from 'react';

import type { MasterRow } from '@/components/MasterCrud';

// Pratinjau: master disimpan di memori modul agar perubahan di halaman master langsung terbaca transaksi.
export function createStore(seed: MasterRow[]) {
    let rows = seed;
    const listeners = new Set<() => void>();
    return {
        get: () => rows,
        set(next: MasterRow[]) {
            rows = next;
            listeners.forEach((notify) => notify());
        },
        subscribe(notify: () => void) {
            listeners.add(notify);
            return () => listeners.delete(notify);
        },
    };
}

export type MasterStore = ReturnType<typeof createStore>;

export const useMaster = (store: MasterStore) => useSyncExternalStore(store.subscribe, store.get);

// Tambah cepat dari form transaksi: baris aktif baru dengan id berikutnya; mengembalikan namanya untuk langsung dipilih.
// `key` = field yang berisi nama opsi untuk langsung dipilih.
export function addRow(store: MasterStore, values: Record<string, string | number>, key = 'name') {
    store.set([
        ...store.get(),
        { id: Math.max(0, ...store.get().map((r) => r.id)) + 1, active: true, ...values } as MasterRow,
    ]);
    return String(values[key]).trim();
}

export const activeNames = (rows: MasterRow[]) => rows.filter((r) => r.active).map((r) => String(r.name));

export const priceListStore = createStore([
    { id: 1, active: true, name: 'Harga Eceran', validFrom: '2026-01-01', items: 128, discount: 0 },
    { id: 2, active: true, name: 'Harga Reseller', validFrom: '2026-01-01', items: 128, discount: 10 },
    { id: 3, active: true, name: 'Harga Grosir', validFrom: '2026-03-01', items: 96, discount: 20 },
    { id: 4, active: false, name: 'Promo Akhir Tahun 2025', validFrom: '2025-12-01', items: 40, discount: 15 },
]);

export const taxStore = createStore([
    { id: 1, active: true, name: 'PPN', rate: 11, mode: 'Belum termasuk pajak' },
    { id: 2, active: true, name: 'PPN Termasuk', rate: 11, mode: 'Sudah termasuk pajak' },
    { id: 3, active: true, name: 'Bebas Pajak', rate: 0, mode: 'Belum termasuk pajak' },
]);

export const termStore = createStore([
    { id: 1, active: true, name: 'Tunai', days: 0 },
    { id: 2, active: true, name: 'Net 7', days: 7 },
    { id: 3, active: true, name: 'Net 14', days: 14 },
    { id: 4, active: true, name: 'Net 30', days: 30 },
]);

export const paymentMethodStore = createStore([
    { id: 1, active: true, name: 'Tunai', kind: 'Kas', account: '1-1100 Kas' },
    { id: 2, active: true, name: 'Transfer BCA', kind: 'Bank', account: '1-1210 Bank BCA' },
    { id: 3, active: true, name: 'QRIS', kind: 'Bank', account: '1-1220 Bank Mandiri' },
]);

export const RESTOCK = 'Kembali ke stok';
export const DAMAGED = 'Jadi barang rusak';

export const returnReasonStore = createStore([
    { id: 1, active: true, name: 'Salah ukuran', restock: RESTOCK },
    { id: 2, active: true, name: 'Tidak sesuai pesanan', restock: RESTOCK },
    { id: 3, active: true, name: 'Cacat produksi', restock: DAMAGED },
]);

export const customerGroupStore = createStore([
    { id: 1, active: true, name: 'Umum', priceList: 'Harga Eceran' },
    { id: 2, active: true, name: 'Reseller', priceList: 'Harga Reseller' },
    { id: 3, active: true, name: 'Grosir', priceList: 'Harga Grosir' },
    { id: 4, active: true, name: 'Korporat', priceList: 'Harga Grosir' },
]);

export const salesRepStore = createStore([
    { id: 1, active: true, name: 'Andi Pratama', phone: '+62 812-1111-2222', area: 'Bandung' },
    { id: 2, active: true, name: 'Rina Wulandari', phone: '+62 813-3333-4444', area: 'Jakarta' },
    { id: 3, active: true, name: 'Dedi Kurniawan', phone: '+62 857-5555-6666', area: 'Surabaya' },
]);

export const channelStore = createStore([
    { id: 1, active: true, name: 'Toko Utama', kind: 'Toko', priceList: 'Harga Eceran' },
    { id: 2, active: true, name: 'Tokopedia', kind: 'Online', priceList: 'Harga Eceran' },
    { id: 3, active: true, name: 'Penjualan Grosir', kind: 'Grosir', priceList: 'Harga Grosir' },
]);

export const NO_GROUP = '—';

export const pricingRuleStore = createStore([
    {
        id: 1,
        active: true,
        name: 'Grosir 12+',
        type: 'Volume',
        minQty: 12,
        validFrom: '',
        validTo: '',
        group: NO_GROUP,
        discount: 5,
    },
    {
        id: 2,
        active: true,
        name: 'Promo Harbolnas',
        type: 'Periode',
        minQty: 0,
        validFrom: '2026-12-12',
        validTo: '2026-12-15',
        group: NO_GROUP,
        discount: 10,
    },
    {
        id: 3,
        active: true,
        name: 'Diskon Korporat',
        type: 'Kelompok',
        minQty: 0,
        validFrom: '',
        validTo: '',
        group: 'Korporat',
        discount: 3,
    },
    {
        id: 4,
        active: false,
        name: 'Cuci Gudang 2025',
        type: 'Periode',
        minQty: 0,
        validFrom: '2025-12-01',
        validTo: '2025-12-31',
        group: NO_GROUP,
        discount: 15,
    },
]);

export const discountTypeStore = createStore([
    { id: 1, active: true, name: 'Diskon Member', kind: 'Persen', value: 5 },
    { id: 2, active: true, name: 'Potongan Langsung', kind: 'Nominal', value: 10000 },
    { id: 3, active: true, name: 'Promo Gratis Ongkir', kind: 'Promo', value: 15000 },
]);

export const customerAddressStore = createStore([
    {
        id: 1,
        active: true,
        customer: 'Toko Maju Jaya',
        label: 'Kantor',
        kind: 'Tagih',
        address: 'Jl. Asia Afrika No. 88, Bandung',
    },
    {
        id: 2,
        active: true,
        customer: 'Toko Maju Jaya',
        label: 'Gudang',
        kind: 'Kirim',
        address: 'Jl. Soekarno-Hatta No. 10, Bandung',
    },
    {
        id: 3,
        active: true,
        customer: 'CV Sumber Rejeki',
        label: 'Pusat',
        kind: 'Tagih',
        address: 'Jl. Gatot Subroto Km 4, Tangerang',
    },
]);

export const NO_REP = '—';

export const commissionRuleStore = createStore([
    { id: 1, active: true, name: 'Komisi Andi', rep: 'Andi Pratama', basis: 'Omzet', rate: 2 },
    { id: 2, active: true, name: 'Komisi Rina', rep: 'Rina Wulandari', basis: 'Laba kotor', rate: 10 },
    { id: 3, active: true, name: 'Komisi Dedi', rep: 'Dedi Kurniawan', basis: 'Omzet', rate: 1.5 },
]);

export const loyaltyStore = createStore([
    { id: 1, active: true, name: 'Poin Reguler', spend: 10000, redeem: 500 },
    { id: 2, active: true, name: 'Poin Member Gold', spend: 5000, redeem: 750 },
]);

export const creditScoreStore = createStore([
    { id: 1, active: true, customer: 'Toko Maju Jaya', score: 82, risk: 'Rendah' },
    { id: 2, active: true, customer: 'CV Sumber Rejeki', score: 48, risk: 'Tinggi' },
    { id: 3, active: true, customer: 'PT Nusantara Retail', score: 71, risk: 'Sedang' },
]);

export const SEGMENT_METRICS = ['Jumlah transaksi ≥', 'Total belanja ≥', 'Tanpa transaksi ≥ (hari)'];

export const segmentStore = createStore([
    { id: 1, active: true, name: 'Pelanggan Setia', metric: SEGMENT_METRICS[0], threshold: 2 },
    { id: 2, active: true, name: 'Bernilai Tinggi', metric: SEGMENT_METRICS[1], threshold: 20000000 },
    { id: 3, active: true, name: 'Tidak Aktif', metric: SEGMENT_METRICS[2], threshold: 30 },
]);

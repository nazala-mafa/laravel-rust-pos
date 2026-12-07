// Data contoh untuk pratinjau; belum terhubung ke stock_movements.
export interface Damage {
    id: number;
    date: string;
    reference: string;
    sku: string;
    warehouse: string;
    quantity: number;
    cause: string;
    // Nilai kerugian = jumlah × avg_cost saat pencatatan.
    loss: number;
    note: string;
}

export const base = '/app/persediaan/barang-rusak';

export const skus = ['KPS-001-M · Kaos Polos M', 'JNS-014-32 · Celana Jeans 32', 'TAS-203 · Tas Ransel'];
export const warehouses = ['Gudang Utama', 'Gudang Cabang'];
export const causes = ['Pecah / patah', 'Cacat produksi', 'Kedaluwarsa', 'Terkena air', 'Lainnya'];

export const damages: Damage[] = [
    {
        id: 1,
        date: '2026-12-05',
        reference: 'RSK-0003',
        sku: skus[0],
        warehouse: 'Gudang Utama',
        quantity: 2,
        cause: 'Terkena air',
        loss: 70000,
        note: 'Atap bocor di rak B2',
    },
    {
        id: 2,
        date: '2026-12-03',
        reference: 'RSK-0002',
        sku: skus[2],
        warehouse: 'Gudang Cabang',
        quantity: 1,
        cause: 'Cacat produksi',
        loss: 85000.5,
        note: 'Resleting rusak',
    },
    {
        id: 3,
        date: '2026-12-01',
        reference: 'RSK-0001',
        sku: skus[1],
        warehouse: 'Gudang Utama',
        quantity: 3,
        cause: 'Pecah / patah',
        loss: 360000,
        note: '',
    },
];

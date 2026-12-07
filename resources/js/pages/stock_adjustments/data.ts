// Data contoh untuk pratinjau; belum terhubung ke stock_movements.
export interface Adjustment {
    id: number;
    date: string;
    reference: string;
    sku: string;
    warehouse: string;
    direction: 'Tambah (+)' | 'Kurangi (−)';
    quantity: number;
    unitCost: number | null;
    reason: string;
}

export const base = '/app/persediaan/penyesuaian-stok';

export const skus = ['KPS-001-M · Kaos Polos M', 'JNS-014-32 · Celana Jeans 32', 'TAS-203 · Tas Ransel'];
export const warehouses = ['Gudang Utama', 'Gudang Cabang'];
export const directions: Adjustment['direction'][] = ['Tambah (+)', 'Kurangi (−)'];

export const adjustments: Adjustment[] = [
    {
        id: 1,
        date: '2026-12-05',
        reference: 'ADJ-0003',
        sku: skus[0],
        warehouse: 'Gudang Utama',
        direction: 'Kurangi (−)',
        quantity: 2,
        unitCost: null,
        reason: 'Koreksi barang rusak',
    },
    {
        id: 2,
        date: '2026-12-03',
        reference: 'ADJ-0002',
        sku: skus[2],
        warehouse: 'Gudang Cabang',
        direction: 'Tambah (+)',
        quantity: 5,
        unitCost: 85000,
        reason: 'Barang hilang di gudang',
    },
    {
        id: 3,
        date: '2026-12-01',
        reference: 'ADJ-0001',
        sku: skus[1],
        warehouse: 'Gudang Utama',
        direction: 'Tambah (+)',
        quantity: 10,
        unitCost: 120000.5,
        reason: 'Saldo awal periode',
    },
];

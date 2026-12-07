// Pratinjau UI dengan data contoh; belum terhubung ke stock_balances.
export type Status = 'Aman' | 'Menipis' | 'Habis' | 'Dihitung ulang';

export interface Balance {
    id: number;
    sku: string;
    product: string;
    warehouse: string;
    unit: string;
    quantity: number;
    minimum: number;
    recalculating: boolean;
}

export const balances: Balance[] = [
    {
        id: 1,
        sku: 'KPS-001-M',
        product: 'Kaos Polos M',
        warehouse: 'Gudang Utama',
        unit: 'pcs',
        quantity: 120,
        minimum: 30,
        recalculating: false,
    },
    {
        id: 2,
        sku: 'KPS-001-L',
        product: 'Kaos Polos L',
        warehouse: 'Gudang Utama',
        unit: 'pcs',
        quantity: 18,
        minimum: 30,
        recalculating: false,
    },
    {
        id: 3,
        sku: 'JNS-014-32',
        product: 'Celana Jeans 32',
        warehouse: 'Gudang Utama',
        unit: 'pcs',
        quantity: 45,
        minimum: 20,
        recalculating: true,
    },
    {
        id: 4,
        sku: 'JNS-014-32',
        product: 'Celana Jeans 32',
        warehouse: 'Gudang Cabang',
        unit: 'pcs',
        quantity: 12,
        minimum: 10,
        recalculating: false,
    },
    {
        id: 5,
        sku: 'TAS-203',
        product: 'Tas Ransel',
        warehouse: 'Gudang Cabang',
        unit: 'pcs',
        quantity: 0,
        minimum: 5,
        recalculating: false,
    },
    {
        id: 6,
        sku: 'KRD-500',
        product: 'Kardus 50x40',
        warehouse: 'Gudang Utama',
        unit: 'lembar',
        quantity: 1500.5,
        minimum: 200,
        recalculating: false,
    },
];

export function statusOf(row: Balance): Status {
    if (row.recalculating) return 'Dihitung ulang';
    if (row.quantity <= 0) return 'Habis';
    if (row.quantity < row.minimum) return 'Menipis';
    return 'Aman';
}

// Data contoh untuk pratinjau; belum terhubung ke tabel parties.
export interface Customer {
    id: number;
    code: string;
    name: string;
    group: string;
    term: string;
    phone: string;
    email: string;
    address: string;
    // Program Loyalti (kosong = tidak ikut) dan saldo poin saat ini.
    loyalty: string;
    points: number;
    creditLimit: number;
    // Saldo subledger piutang saat ini.
    receivable: number;
    active: boolean;
}

export const base = '/app/penjualan/pelanggan';

export const customers: Customer[] = [
    {
        id: 1,
        code: 'CUST-0001',
        name: 'Budi Santoso',
        group: 'Umum',
        term: 'Tunai',
        phone: '+62 812-3456-7890',
        email: 'budi@contoh.id',
        address: 'Jl. Melati No. 12, Bandung',
        loyalty: 'Poin Reguler',
        points: 120,
        creditLimit: 0,
        receivable: 0,
        active: true,
    },
    {
        id: 2,
        code: 'CUST-0002',
        name: 'Toko Maju Jaya',
        group: 'Reseller',
        term: 'Net 14',
        phone: '+62 227-6543-21',
        email: 'maju@contoh.id',
        address: 'Jl. Asia Afrika No. 88, Bandung',
        loyalty: 'Poin Member Gold',
        points: 300,
        creditLimit: 10000000,
        receivable: 6500000,
        active: true,
    },
    {
        id: 3,
        code: 'CUST-0003',
        name: 'CV Sumber Rejeki',
        group: 'Grosir',
        term: 'Net 30',
        phone: '+62 215-5501-23',
        email: 'rejeki@contoh.id',
        address: 'Jl. Gatot Subroto Km 4, Tangerang',
        loyalty: '',
        points: 0,
        creditLimit: 50000000,
        receivable: 51250000.5,
        active: true,
    },
    {
        id: 4,
        code: 'CUST-0004',
        name: 'PT Nusantara Retail',
        group: 'Korporat',
        term: 'Net 30',
        phone: '+62 215-7890-00',
        email: 'ap@nusantara.example',
        address: 'Jl. Sudirman Kav. 21, Jakarta',
        loyalty: '',
        points: 0,
        creditLimit: 150000000,
        receivable: 32000000,
        active: true,
    },
    {
        id: 5,
        code: 'CUST-0005',
        name: 'Siti Rahma',
        group: 'Umum',
        term: 'Tunai',
        phone: '+62 857-1122-3344',
        email: 'siti@contoh.id',
        address: 'Jl. Kenanga No. 5, Cimahi',
        loyalty: 'Poin Reguler',
        points: 40,
        creditLimit: 0,
        receivable: 0,
        active: false,
    },
];

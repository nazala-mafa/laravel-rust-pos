// Sumber tunggal navigasi. Struktur mengikuti docs/requirements/04-ia-struktur-menu.md.
export type Menu = {
    label: string;
    href: string;
    description: string;
    phase?: string;
    features: string[];
    // Menu yang sudah punya halaman nyata; sisanya dirender sebagai prototipe UI.
    built?: boolean;
};

export type Group = { title: string; menus: Menu[] };
export type Module = { label: string; href: string; groups: Group[] };

const app = (module: string, menu: string) => `/app/${module}/${menu}`;

export const modules: Module[] = [
    {
        label: 'Beranda',
        href: '/app/dashboard',
        groups: [
            {
                title: 'Menu',
                menus: [
                    {
                        label: 'Dashboard',
                        href: '/app/dashboard',
                        description: 'Ringkasan penjualan, piutang, stok menipis, dan peristiwa posting gagal.',
                        features: ['Ringkasan penjualan', 'Piutang', 'Stok menipis', 'Posting gagal'],
                    },
                    {
                        label: 'Desain Sistem',
                        href: '/app/desain-sistem',
                        description: 'Pratinjau seluruh desain sistem UI/UX aplikasi.',
                        features: ['Warna', 'Tipografi', 'Komponen', 'Interaksi'],
                        built: true,
                    },
                ],
            },
        ],
    },
    {
        label: 'Akuntansi',
        href: app('akuntansi', 'jurnal'),
        groups: [
            {
                title: 'Transaksi',
                menus: [
                    {
                        label: 'Jurnal',
                        href: app('akuntansi', 'jurnal'),
                        description: 'Jurnal manual dan otomatis beserta status posting.',
                        features: ['Filter status', 'Buat jurnal manual', 'Posting', 'Balik jurnal', 'Telusur sumber'],
                    },
                    {
                        label: 'Peristiwa Posting',
                        href: app('akuntansi', 'peristiwa-posting'),
                        description: 'Peristiwa bisnis yang dikirim modul operasional ke posting engine.',
                        features: ['Lihat alasan gagal', 'Proses ulang'],
                    },
                ],
            },
            {
                title: 'Master Data',
                menus: [
                    {
                        label: 'Chart of Accounts',
                        href: app('akuntansi', 'chart-of-accounts'),
                        description: 'Pohon akun hierarkis.',
                        features: ['Tambah akun', 'Ubah akun', 'Nonaktifkan akun', 'Atur kelompok akun'],
                    },
                    {
                        label: 'Periode Akuntansi',
                        href: app('akuntansi', 'periode-akuntansi'),
                        description: 'Buka, tutup, kunci, dan buka kembali periode.',
                        features: ['Buka', 'Tutup', 'Kunci', 'Buka kembali'],
                    },
                    {
                        label: 'Aturan Posting',
                        href: app('akuntansi', 'aturan-posting'),
                        description: 'Aturan posting dan baris aturan per peristiwa bisnis.',
                        features: ['Kelola aturan', 'Kelola baris aturan'],
                    },
                    {
                        label: 'Pemetaan Akun',
                        href: app('akuntansi', 'pemetaan-akun'),
                        description: 'Peran akun ke akun COA.',
                        features: ['Pilih akun per peran'],
                    },
                ],
            },
            {
                title: 'Laporan',
                menus: [
                    {
                        label: 'Buku Besar',
                        href: app('akuntansi', 'buku-besar'),
                        description: 'Saldo awal, mutasi, dan saldo akhir per akun.',
                        features: ['Filter rentang tanggal', 'Buka baris ke jurnal'],
                    },
                ],
            },
        ],
    },
    {
        label: 'Persediaan',
        href: '/products',
        groups: [
            {
                title: 'Transaksi',
                menus: [
                    {
                        label: 'Penyesuaian Stok',
                        href: app('persediaan', 'penyesuaian-stok'),
                        description: 'Penyesuaian stok plus dan minus.',
                        features: ['Penyesuaian plus/minus', 'Biaya manual opsional', 'Transaksi mundur'],
                        built: true,
                    },
                    {
                        label: 'Barang Rusak',
                        href: app('persediaan', 'barang-rusak'),
                        description: 'Pencatatan barang rusak.',
                        features: ['Catat barang rusak'],
                        built: true,
                    },
                ],
            },
            {
                title: 'Master Data',
                menus: [
                    {
                        label: 'Produk',
                        href: '/products',
                        description: 'Daftar produk dan SKU.',
                        features: ['Banyak SKU', 'Stok minimum', 'Kategori', 'Gambar'],
                        built: true,
                    },
                    {
                        label: 'Kategori Produk',
                        href: '/product-categories',
                        description: 'Kategori produk dengan slug otomatis.',
                        features: ['Tambah', 'Ubah', 'Hapus'],
                        built: true,
                    },
                    {
                        label: 'Satuan',
                        href: '/units',
                        description: 'Satuan dasar dan konversi.',
                        features: ['Satuan dasar', 'Faktor konversi'],
                        built: true,
                    },
                    {
                        label: 'Gudang',
                        href: '/warehouses',
                        description: 'Lokasi penyimpanan stok.',
                        features: ['Tambah', 'Ubah'],
                        built: true,
                    },
                ],
            },
            {
                title: 'Laporan',
                menus: [
                    {
                        label: 'Saldo Stok',
                        href: app('persediaan', 'saldo-stok'),
                        description: 'Saldo per SKU dan gudang.',
                        features: ['Penanda stok menipis', 'Penanda sedang dihitung ulang', 'Detail pergerakan stok'],
                        built: true,
                    },
                    {
                        label: 'Rekonsiliasi Persediaan',
                        href: app('persediaan', 'rekonsiliasi'),
                        description: 'Selisih ledger, saldo, dan buku besar.',
                        features: ['Selisih per periode'],
                        built: true,
                    },
                ],
            },
        ],
    },
    {
        label: 'Penjualan',
        href: app('penjualan', 'penjualan'),
        groups: [
            {
                title: 'Transaksi',
                menus: [
                    {
                        label: 'Penjualan',
                        href: app('penjualan', 'penjualan'),
                        description: 'Faktur penjualan.',
                        features: ['Pilih SKU', 'Harga dari Price List', 'Diskon dan pajak', 'Cetak faktur'],
                        built: true,
                    },
                    {
                        label: 'Pembayaran',
                        href: app('penjualan', 'pembayaran'),
                        description: 'Pembayaran dari pelanggan.',
                        features: ['Catat pembayaran', 'Pilih metode bayar'],
                        built: true,
                    },
                    {
                        label: 'Retur Penjualan',
                        href: app('penjualan', 'retur-penjualan'),
                        description: 'Retur dengan stok kembali.',
                        features: ['Pilih alasan retur'],
                        built: true,
                    },
                    {
                        label: 'Piutang',
                        href: app('penjualan', 'piutang'),
                        description: 'Piutang per pelanggan.',
                        features: ['Peringatan Credit Limit'],
                        built: true,
                    },
                ],
            },
            {
                title: 'Master Data',
                menus: [
                    {
                        label: 'Pelanggan',
                        href: app('penjualan', 'pelanggan'),
                        description: 'Pelanggan, kelompok pelanggan, dan Credit Limit.',
                        features: ['Kelola pelanggan', 'Kelompok pelanggan', 'Credit Limit'],
                        built: true,
                    },
                    {
                        label: 'Harga dan Pajak',
                        href: app('penjualan', 'harga-dan-pajak'),
                        description: 'Price Lists, Sales Taxes, dan Payment Terms.',
                        features: ['Price List + item', 'Pajak penjualan', 'Tempo bayar'],
                        built: true,
                    },
                    {
                        label: 'Pembayaran dan Retur',
                        href: app('penjualan', 'pembayaran-dan-retur'),
                        description: 'Metode pembayaran dan alasan retur.',
                        features: ['Payment Methods', 'Sales Return Reasons'],
                        built: true,
                    },
                    {
                        label: 'Aturan Harga',
                        href: app('penjualan', 'aturan-harga'),
                        description: 'Pricing Rules: volume, periode, kelompok.',
                        phase: '3b.2',
                        features: ['Aturan volume', 'Aturan periode', 'Aturan kelompok'],
                        built: true,
                    },
                    {
                        label: 'Jenis Diskon',
                        href: app('penjualan', 'jenis-diskon'),
                        description: 'Discount Types: persen, nominal, promo.',
                        phase: '3b.2',
                        features: ['Persen', 'Nominal', 'Promo'],
                        built: true,
                    },
                    {
                        label: 'Sales Representative',
                        href: app('penjualan', 'sales-representative'),
                        description: 'Daftar salesperson.',
                        phase: '3b.2',
                        features: ['Kelola salesperson'],
                        built: true,
                    },
                    {
                        label: 'Kanal Penjualan',
                        href: app('penjualan', 'kanal-penjualan'),
                        description: 'Toko, online, grosir.',
                        phase: '3b.2',
                        features: ['Kelola kanal'],
                        built: true,
                    },
                    {
                        label: 'Alamat Pelanggan',
                        href: app('penjualan', 'alamat-pelanggan'),
                        description: 'Banyak alamat tagih dan kirim.',
                        phase: '3b.2',
                        features: ['Alamat tagih', 'Alamat kirim'],
                        built: true,
                    },
                    {
                        label: 'Segmentasi Pelanggan',
                        href: app('penjualan', 'segmentasi-pelanggan'),
                        description: 'Segmen untuk analitik.',
                        phase: '3b.3',
                        features: ['Kelola segmen'],
                        built: true,
                    },
                    {
                        label: 'Loyalti',
                        href: app('penjualan', 'loyalti'),
                        description: 'Poin dan program loyalitas.',
                        phase: '3b.3',
                        features: ['Poin', 'Program loyalitas'],
                        built: true,
                    },
                    {
                        label: 'Aturan Komisi',
                        href: app('penjualan', 'aturan-komisi'),
                        description: 'Komisi sales; bergantung pada Sales Representative.',
                        phase: '3b.3',
                        features: ['Kelola aturan komisi'],
                        built: true,
                    },
                    {
                        label: 'Skor Kredit',
                        href: app('penjualan', 'skor-kredit'),
                        description: 'Penilaian risiko kredit pelanggan.',
                        phase: '3b.3',
                        features: ['Skor per pelanggan'],
                        built: true,
                    },
                ],
            },
        ],
    },
    {
        label: 'Pembelian',
        href: app('pembelian', 'penerimaan-barang'),
        groups: [
            {
                title: 'Transaksi',
                menus: [
                    {
                        label: 'Penerimaan Barang',
                        href: app('pembelian', 'penerimaan-barang'),
                        description: 'Penerimaan barang dari pemasok.',
                        features: ['Biaya masuk eksplisit', 'Stok bertambah'],
                    },
                    {
                        label: 'Faktur Pemasok',
                        href: app('pembelian', 'faktur-pemasok'),
                        description: 'Faktur dari pemasok.',
                        features: ['Catat faktur'],
                    },
                    {
                        label: 'Pembayaran Pemasok',
                        href: app('pembelian', 'pembayaran-pemasok'),
                        description: 'Pembayaran ke pemasok.',
                        features: ['Catat pembayaran'],
                    },
                    {
                        label: 'Utang',
                        href: app('pembelian', 'utang'),
                        description: 'Utang per pemasok.',
                        features: ['Ringkasan per pemasok'],
                    },
                ],
            },
            {
                title: 'Master Data',
                menus: [
                    {
                        label: 'Pemasok',
                        href: app('pembelian', 'pemasok'),
                        description: 'Daftar pemasok.',
                        features: ['Kelola pemasok'],
                    },
                ],
            },
        ],
    },
    {
        label: 'Laporan & Kontrol',
        href: app('laporan', 'neraca-saldo'),
        groups: [
            {
                title: 'Laporan',
                menus: [
                    {
                        label: 'Neraca Saldo',
                        href: app('laporan', 'neraca-saldo'),
                        description: 'Neraca saldo per tanggal.',
                        features: ['Pilih periode', 'Ekspor'],
                    },
                    {
                        label: 'Laba Rugi',
                        href: app('laporan', 'laba-rugi'),
                        description: 'Laporan laba rugi.',
                        features: ['Pilih periode', 'Ekspor'],
                    },
                    {
                        label: 'Neraca',
                        href: app('laporan', 'neraca'),
                        description: 'Laporan posisi keuangan.',
                        features: ['Pilih tanggal', 'Ekspor'],
                    },
                    {
                        label: 'Arus Kas',
                        href: app('laporan', 'arus-kas'),
                        description: 'Laporan arus kas.',
                        features: ['Pilih periode', 'Ekspor'],
                    },
                    {
                        label: 'Rekonsiliasi',
                        href: app('laporan', 'rekonsiliasi'),
                        description: 'Selisih piutang, utang, dan persediaan terhadap buku besar.',
                        features: ['Selisih per periode'],
                    },
                ],
            },
            {
                title: 'Kontrol',
                menus: [
                    {
                        label: 'Tutup Periode',
                        href: app('laporan', 'tutup-periode'),
                        description: 'Pemeriksaan sebelum tutup dan penutupan dengan otorisasi.',
                        features: ['Pemeriksaan pra-tutup', 'Tutup dengan otorisasi'],
                    },
                    {
                        label: 'Audit Trail',
                        href: app('laporan', 'audit-trail'),
                        description: 'Siapa, kapan, dan apa; telusur jurnal ke sumber.',
                        features: ['Filter pengguna', 'Telusur ke sumber'],
                    },
                ],
            },
        ],
    },
    {
        label: 'Pengaturan',
        href: '/users',
        groups: [
            {
                title: 'Akses',
                menus: [
                    {
                        label: 'Pengguna',
                        href: '/users',
                        description: 'Daftar pengguna.',
                        features: ['Tambah', 'Ubah', 'Lihat'],
                        built: true,
                    },
                    {
                        label: 'Peran dan Izin',
                        href: app('pengaturan', 'peran-dan-izin'),
                        description: 'Izin per peran.',
                        features: ['Atur izin per peran'],
                    },
                ],
            },
            {
                title: 'Akun',
                menus: [
                    {
                        label: 'Profil',
                        href: app('pengaturan', 'profil'),
                        description: 'Ubah profil dan kata sandi sendiri.',
                        features: ['Ubah profil', 'Ubah kata sandi'],
                    },
                ],
            },
        ],
    },
];

export const isActive = (url: string, href: string) => {
    const path = url.split('?')[0];
    return path === href || path.startsWith(`${href}/`);
};

export function findCurrent(url: string) {
    for (const module of modules) {
        for (const group of module.groups) {
            for (const menu of group.menus) {
                if (isActive(url, menu.href)) {
                    return { module, group, menu };
                }
            }
        }
    }
    return { module: modules[0], group: modules[0].groups[0], menu: modules[0].groups[0].menus[0] };
}

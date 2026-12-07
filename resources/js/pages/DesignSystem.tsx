import type { ReactNode } from 'react';
import { toast } from 'sonner';

import DataTable, { type Column, type Paginator } from '@/components/DataTable';
import PageHeader from '@/components/PageHeader';
import Dropdown, { DropdownCheckbox, DropdownItem } from '@/components/Dropdown';
import Field from '@/components/Field';
import FormActions from '@/components/FormActions';
import FormLayout from '@/components/FormLayout';
import FormPanel from '@/components/FormPanel';
import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../layouts/AuthLayout';

const colors = [
    {
        name: 'Primer',
        token: 'teal-700',
        hex: '#0F766E',
        use: 'Logo, tombol utama, tautan, fokus',
        bg: 'bg-teal-700',
        fg: 'text-white',
    },
    {
        name: 'Primer tua',
        token: 'teal-800',
        hex: '#115E59',
        use: 'Hover/tekan primer, judul bermerek',
        bg: 'bg-teal-800',
        fg: 'text-white',
    },
    {
        name: 'Tint',
        token: 'teal-50',
        hex: '#F0FDFA',
        use: 'Latar hover dan menu aktif',
        bg: 'bg-teal-50',
        fg: 'text-teal-800',
    },
    {
        name: 'Aksen',
        token: 'amber-500',
        hex: '#F59E0B',
        use: 'Sorotan tunggal, teks di atasnya #14201F',
        bg: 'bg-amber-500',
        fg: 'text-gray-900',
    },
    { name: 'Teks', token: 'gray-900', hex: '#111827', use: 'Isi dan judul', bg: 'bg-gray-900', fg: 'text-white' },
    {
        name: 'Teks redam',
        token: 'gray-500',
        hex: '#6B7280',
        use: 'Keterangan, label, placeholder',
        bg: 'bg-gray-500',
        fg: 'text-white',
    },
    {
        name: 'Garis',
        token: 'gray-200',
        hex: '#E5E7EB',
        use: 'Border kartu, tabel, kontrol',
        bg: 'bg-gray-200',
        fg: 'text-gray-900',
    },
    {
        name: 'Latar',
        token: 'gray-50',
        hex: '#F9FAFB',
        use: 'Latar halaman',
        bg: 'bg-gray-50 border',
        fg: 'text-gray-900',
    },
    {
        name: 'Bahaya',
        token: 'red-600',
        hex: '#DC2626',
        use: 'Hapus, galat validasi',
        bg: 'bg-red-600',
        fg: 'text-white',
    },
];

const widths = [
    { name: 'sm', px: 576, use: 'Tersedia' },
    { name: 'md', px: 768, use: 'Detail' },
    { name: 'lg', px: 1024, use: 'Tersedia' },
    { name: 'xl', px: 1280, use: 'Form tambah/ubah (dua panel)' },
    { name: '2xl', px: 1536, use: 'Default, tabel data' },
];

interface Sample {
    id: number;
    name: string;
    price: string;
    stock: number;
}

const samples: Sample[] = [
    { id: 1, name: 'Kopi susu', price: '18000.00', stock: 120 },
    { id: 2, name: 'Teh tarik', price: '15500.50', stock: 80 },
    { id: 3, name: 'Roti bakar', price: '22000.00', stock: 35 },
];

const samplePage: Paginator<Sample> = {
    data: samples,
    links: [
        { url: null, label: '&laquo; Previous', active: false },
        { url: '#', label: '1', active: true },
        { url: '#', label: 'Next &raquo;', active: false },
    ],
    from: 1,
    to: 3,
    total: 3,
    per_page: 10,
};

const sampleColumns: Column<Sample>[] = [
    { key: 'name', label: 'Nama' },
    { key: 'price', label: 'Harga', render: (row) => formatDecimal(row.price) },
    { key: 'stock', label: 'Stok' },
];

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
    return (
        <section className="mb-10">
            <h2 className="text-lg font-semibold">{title}</h2>
            {description && <p className="mt-1 mb-4 text-sm text-gray-500">{description}</p>}
            {!description && <div className="mb-4" />}
            {children}
        </section>
    );
}

function Card({ label, children }: { label?: string; children: ReactNode }) {
    return (
        <div className="rounded-md border border-line bg-surface p-4">
            {label && <p className="mb-3 text-xs font-medium text-gray-500">{label}</p>}
            {children}
        </div>
    );
}

export default function DesignSystem() {
    return (
        <div className="p-6">
            <div className="mb-8">
                <PageHeader
                    title="Desain Sistem"
                    description="Pratinjau hidup seluruh elemen UI/UX Selaras POS dengan komponen yang sama seperti aplikasi."
                />
            </div>

            <Section title="Merek" description="Logo dan simbol. Ruang sempit memakai simbol saja.">
                <div className="flex flex-wrap items-center gap-6">
                    <Card label="Logo">
                        <Logo className="h-10" />
                    </Card>
                    <Card label="Simbol">
                        <Logo variant="mark" className="h-10" />
                    </Card>
                </div>
            </Section>

            <Section title="Warna" description="Teal sebagai warna merek; aksen amber hanya untuk satu sorotan.">
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
                    {colors.map((color) => (
                        <div key={color.token} className="overflow-hidden rounded-md border border-line bg-surface">
                            <div className={`${color.bg} ${color.fg} flex h-16 items-end p-2 text-xs font-medium`}>
                                {color.hex}
                            </div>
                            <div className="p-2">
                                <p className="text-sm font-medium">{color.name}</p>
                                <p className="text-xs text-gray-500">{color.token}</p>
                                <p className="mt-1 text-xs text-gray-500">{color.use}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </Section>

            <Section title="Tipografi" description="Instrument Sans. Huruf kapital hanya di awal kata pertama.">
                <Card>
                    <p className="text-2xl font-semibold">Judul halaman — text-2xl semibold</p>
                    <p className="mt-2 text-lg font-semibold">Judul bagian — text-lg semibold</p>
                    <p className="mt-2 text-sm">Isi teks — text-sm regular, tinggi baris 1,5</p>
                    <p className="mt-2 text-xs font-medium text-gray-500">Label kecil dan keterangan — text-xs</p>
                    <p className="mt-2 text-sm">
                        Angka uang: <span className="font-medium">{formatDecimal('1500.00')}</span> dan{' '}
                        <span className="font-medium">{formatDecimal('1500.50')}</span> (pecahan hanya muncul jika bukan
                        nol)
                    </p>
                </Card>
            </Section>

            <Section
                title="Mode gelap"
                description="Tombol ada di header. Pilihan tersimpan; tanpa pilihan mengikuti sistem. Palet dibalik lewat variabel warna di .dark (app.css)."
            >
                <Card>
                    <div className="flex items-center gap-3 text-sm">
                        <ThemeToggle />
                        Coba beralih terang/gelap dan lihat seluruh halaman ini berubah.
                    </div>
                </Card>
            </Section>

            <Section title="Lebar konten" description="Lima tingkat, rata kiri. Atur lewat prop width pada AuthLayout.">
                <div className="space-y-2">
                    {widths.map((w) => (
                        <div key={w.name} className="flex items-center gap-3 text-sm">
                            <span className="w-10 font-medium">{w.name}</span>
                            <div className="h-6 rounded bg-teal-700" style={{ width: `${(w.px / 1536) * 60}%` }} />
                            <span className="text-gray-500">
                                {w.px}px — {w.use}
                            </span>
                        </div>
                    ))}
                </div>
            </Section>

            <Section title="Interaksi hover" description="Satu standar: latar teal-50 dan teks teal-800.">
                <div className="grid gap-4 md:grid-cols-3">
                    <Card label="hover-tint — tombol, link, menu">
                        <button type="button" className="hover-tint rounded px-3 py-1.5 text-sm">
                            Arahkan kursor ke sini
                        </button>
                    </Card>
                    <Card label="control — tombol/pemilih berbingkai">
                        <button type="button" className="control">
                            Tombol berbingkai
                        </button>
                    </Card>
                    <Card label="hover-row — baris tabel (latar saja)">
                        <div className="hover-row rounded border border-line px-3 py-2 text-sm">Baris contoh</div>
                    </Card>
                </div>
            </Section>

            <Section
                title="Tombol dan aksi"
                description="Aksi destruktif memakai teks merah dan selalu minta konfirmasi."
            >
                <Card>
                    <div className="flex flex-wrap items-center gap-3">
                        <button type="button" className="btn-primary">
                            Aksi utama
                        </button>
                        <button type="button" className="control">
                            Sekunder
                        </button>
                        <button type="button" className="hover-tint rounded px-3 py-1.5 text-sm">
                            Ubah
                        </button>
                        <button type="button" className="rounded px-3 py-1.5 text-sm text-red-600 hover:bg-red-50">
                            Hapus
                        </button>
                    </div>
                </Card>
            </Section>

            <Section
                title="Form"
                description="Dua panel ala editor WordPress: isi form di kiri, panel samping (aksi, kategori, dll.) di kanan via FormLayout, FormPanel, FormActions (Batal kiri, simpan kanan). Kategori memakai CategoryPicker dengan tambah cepat lewat Modal."
            >
                <FormLayout
                    main={
                        <>
                            <Field name="nama" label="Teks" placeholder="Nama produk" />
                            <Field name="password" label="Kata sandi" type="password" defaultValue="rahasia123" />
                            <Field name="harga" label="Angka (pemisah ribuan)" type="number" defaultValue="1500000" />
                            <Field
                                name="telepon"
                                label="Telepon (prefix +62)"
                                type="tel"
                                defaultValue="0812-3456-7890"
                            />
                            <Field name="galat" label="Dengan galat" defaultValue="" error="Kolom ini wajib diisi." />
                        </>
                    }
                    aside={
                        <>
                            <FormActions submit="Simpan" processing={false} cancelHref="#" />
                            <FormPanel title="Kategori">
                                <label className="flex items-center gap-2">
                                    <input type="checkbox" defaultChecked /> Minuman
                                </label>
                                <label className="flex items-center gap-2">
                                    <input type="checkbox" /> Makanan
                                </label>
                                <span className="text-sm text-teal-700">+ Tambah kategori (popup)</span>
                            </FormPanel>
                        </>
                    }
                />
            </Section>

            <Section
                title="Dropdown dan pilihan"
                description="Menutup saat klik di luar atau tekan Esc. Pilihan/centang ditandai lewat latar, bukan kotak centang."
            >
                <Card>
                    <div className="flex flex-wrap items-start gap-3">
                        <Dropdown label="Menu aksi" align="left">
                            <DropdownItem>Satu</DropdownItem>
                            <DropdownItem>Dua</DropdownItem>
                        </Dropdown>
                        <Dropdown label="Pilih kolom" align="left" width="w-48">
                            <DropdownCheckbox label="Nama" defaultChecked />
                            <DropdownCheckbox label="Harga" defaultChecked />
                            <DropdownCheckbox label="Stok" />
                        </Dropdown>
                        <Dropdown label="25" align="left" width="w-24">
                            <DropdownItem>10</DropdownItem>
                            <DropdownItem selected>25</DropdownItem>
                            <DropdownItem>50</DropdownItem>
                        </Dropdown>
                    </div>
                </Card>
            </Section>

            <Section title="Toast" description="Setiap mutasi berakhir dengan toast (sonner, kanan atas).">
                <Card>
                    <div className="flex gap-3">
                        <button type="button" className="control" onClick={() => toast.success('Produk dibuat.')}>
                            Toast sukses
                        </button>
                        <button type="button" className="control" onClick={() => toast.error('Gagal menyimpan.')}>
                            Toast galat
                        </button>
                    </div>
                </Card>
            </Section>

            <Section
                title="Tabel data"
                description="Cari, urut kolom, tampilkan/sembunyikan kolom, ekspor CSV/Excel, jumlah baris, dan paginasi."
            >
                <DataTable
                    columns={sampleColumns}
                    paginator={samplePage}
                    rowKey={(row) => row.id}
                    exportName="contoh"
                />
            </Section>
        </div>
    );
}

DesignSystem.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;

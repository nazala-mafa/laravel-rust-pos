import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';

import AppearanceSettings from '@/components/AppearanceSettings';
import Avatar from '@/components/Avatar';
import Badge from '@/components/Badge';
import ConfirmDialog from '@/components/ConfirmDialog';
import DateRangePicker, { type DateRange } from '@/components/DateRangePicker';
import Icon, { type IconName } from '@/components/Icon';
import ImageInput from '@/components/ImageInput';
import Modal from '@/components/Modal';
import PasswordStrength from '@/components/PasswordStrength';
import ProductCatalog, { type CatalogItem } from '@/components/ProductCatalog';
import QuickAddModal from '@/components/QuickAddModal';
import QuickSelect from '@/components/QuickSelect';
import SearchableSelect from '@/components/SearchableSelect';
import SkuRepeater from '@/components/SkuRepeater';
import Tabs from '@/components/Tabs';
import UserMenu from '@/components/UserMenu';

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
        token: '--color-primary · teal-700',
        hex: '#0F766E',
        use: 'Logo, tombol utama, tautan, fokus',
        bg: 'bg-teal-700',
        fg: 'text-white',
    },
    {
        name: 'Primer tua',
        token: '--color-primary-hover · teal-800',
        hex: '#115E59',
        use: 'Hover/tekan primer, judul bermerek',
        bg: 'bg-teal-800',
        fg: 'text-white',
    },
    {
        name: 'Tint',
        token: '--color-primary-tint · teal-50',
        hex: '#F0FDFA',
        use: 'Latar hover dan menu aktif',
        bg: 'bg-teal-50',
        fg: 'text-teal-800',
    },
    {
        name: 'Aksen',
        token: '--color-accent · amber-500',
        hex: '#F59E0B',
        use: 'Sorotan tunggal, teks di atasnya #14201F',
        bg: 'bg-amber-500',
        fg: 'text-gray-900',
    },
    {
        name: 'Teks',
        token: '--color-text · gray-900',
        hex: '#111827',
        use: 'Isi dan judul',
        bg: 'bg-gray-900',
        fg: 'text-white',
    },
    {
        name: 'Teks redam',
        token: '--color-text-muted · gray-500',
        hex: '#6B7280',
        use: 'Keterangan, label, placeholder',
        bg: 'bg-gray-500',
        fg: 'text-white',
    },
    {
        name: 'Garis',
        token: '--color-line · gray-200',
        hex: '#E5E7EB',
        use: 'Border kartu, tabel, kontrol',
        bg: 'bg-gray-200',
        fg: 'text-gray-900',
    },
    {
        name: 'Latar',
        token: '--color-surface-muted · gray-50',
        hex: '#F9FAFB',
        use: 'Latar halaman',
        bg: 'bg-gray-50 border',
        fg: 'text-gray-900',
    },
    {
        name: 'Bahaya',
        token: '--color-danger · red-600',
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

const iconNames: IconName[] = [
    'search',
    'x',
    'chevronDown',
    'chevronLeft',
    'chevronRight',
    'arrowUp',
    'arrowDown',
    'arrowUpDown',
    'download',
    'columns',
    'list',
    'calendar',
    'settings',
    'check',
    'eye',
    'pencil',
    'trash',
    'inbox',
    'file',
    'sheet',
    'user',
    'logout',
];

const sampleUser = {
    name: 'Siti Rahma',
    email: 'siti@example.com',
    avatar: null,
};
const sampleOptions = ['Tunai', 'Transfer bank', 'QRIS'];
const sampleCatalog: CatalogItem[] = samples.map((s) => ({
    sku: s.name,
    image: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22%3E%3Crect width=%2260%22 height=%2260%22 fill=%22%23ccfbf1%22/%3E%3C/svg%3E',
    price: Number(s.price),
}));

const groups = [
    {
        title: 'Fondasi',
        items: [
            'Merek',
            'Warna',
            'Tipografi',
            'Ikon',
            'Lebar konten',
            'Mode gelap',
            'Personalisasi tampilan',
            'Interaksi hover',
        ],
    },
    {
        title: 'Aksi dan umpan balik',
        items: ['Tombol dan aksi', 'Toast', 'Modal dan konfirmasi'],
    },
    { title: 'Navigasi dan menu', items: ['Tab', 'Dropdown dan pilihan', 'Menu akun'] },
    { title: 'Form dan input', items: ['Form', 'Pilihan dengan pencarian', 'Tanggal', 'Baris berulang'] },
    { title: 'Data dan daftar', items: ['Lencana dan avatar', 'Tabel data', 'Katalog produk'] },
];

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function Group({ title, description, children }: { title: string; description: string; children: ReactNode }) {
    return (
        <div id={slug(title)} className="mb-14 scroll-mt-6">
            <div className="mb-6 border-b border-line pb-2">
                <h2 className="text-xl font-semibold text-teal-800">{title}</h2>
                <p className="text-sm text-gray-500">{description}</p>
            </div>
            {children}
        </div>
    );
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
    return (
        <section id={slug(title)} className="mb-10 scroll-mt-6">
            <h3 className="text-base font-semibold">{title}</h3>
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
    const [tab, setTab] = useState('Umum');
    const [range, setRange] = useState<DateRange>({ from: '', to: '' });
    const [payment, setPayment] = useState('Tunai');
    const [searchable, setSearchable] = useState('');
    const [modal, setModal] = useState(false);
    const [confirm, setConfirm] = useState(false);
    const [quickAdd, setQuickAdd] = useState(false);
    const [password, setPassword] = useState('');

    return (
        <div className="p-6">
            <div className="mb-8">
                <PageHeader
                    title="Desain Sistem"
                    description="Pratinjau hidup seluruh elemen UI/UX Selaras POS dengan komponen yang sama seperti aplikasi."
                />
            </div>

            <div className="flex items-start gap-8">
                <div className="min-w-0 flex-1">
                    <Group title="Fondasi" description="Merek, warna, tipografi, dan standar visual dasar.">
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

                        <Section
                            title="Warna"
                            description="Komponen membaca token semantik (--color-*) yang bersumber dari palet (--palette-*) di app.css; tanpa hex di komponen. Teal bawaan, aksen amber hanya satu sorotan."
                        >
                            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
                                {colors.map((color) => (
                                    <div
                                        key={color.token}
                                        className="overflow-hidden rounded-md border border-line bg-surface"
                                    >
                                        <div
                                            className={`${color.bg} ${color.fg} flex h-16 items-end p-2 text-xs font-medium`}
                                        >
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

                        <Section
                            title="Tipografi"
                            description="Instrument Sans. Huruf kapital hanya di awal kata pertama."
                        >
                            <Card>
                                <p className="text-2xl font-semibold">Judul halaman — text-2xl semibold</p>
                                <p className="mt-2 text-lg font-semibold">Judul bagian — text-lg semibold</p>
                                <p className="mt-2 text-sm">Isi teks — text-sm regular, tinggi baris 1,5</p>
                                <p className="mt-2 text-xs font-medium text-gray-500">
                                    Label kecil dan keterangan — text-xs
                                </p>
                                <p className="mt-2 text-sm">
                                    Angka uang: <span className="font-medium">{formatDecimal('1500.00')}</span> dan{' '}
                                    <span className="font-medium">{formatDecimal('1500.50')}</span> (pecahan hanya
                                    muncul jika bukan nol)
                                </p>
                            </Card>
                        </Section>

                        <Section title="Ikon" description="Satu set ikon garis lewat Icon; warna mengikuti teks.">
                            <Card>
                                <div className="flex flex-wrap gap-4">
                                    {iconNames.map((name) => (
                                        <div
                                            key={name}
                                            className="flex w-20 flex-col items-center gap-1 text-xs text-gray-500"
                                        >
                                            <Icon name={name} className="size-5 text-gray-900" />
                                            {name}
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </Section>

                        <Section
                            title="Lebar konten"
                            description="Lima tingkat, rata kiri. Atur lewat prop width pada AuthLayout."
                        >
                            <div className="space-y-2">
                                {widths.map((w) => (
                                    <div key={w.name} className="flex items-center gap-3 text-sm">
                                        <span className="w-10 font-medium">{w.name}</span>
                                        <div
                                            className="h-6 rounded bg-teal-700"
                                            style={{ width: `${(w.px / 1536) * 60}%` }}
                                        />
                                        <span className="text-gray-500">
                                            {w.px}px — {w.use}
                                        </span>
                                    </div>
                                ))}
                            </div>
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

                        <Section
                            title="Personalisasi tampilan"
                            description="AppearanceSettings (Pengaturan > Tampilan): font, palet, ukuran, kepadatan, dan mode menimpa token di app.css, tersimpan di peramban. Mencoba di sini mengubah seluruh aplikasi."
                        >
                            <AppearanceSettings />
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
                                    <div className="hover-row rounded border border-line px-3 py-2 text-sm">
                                        Baris contoh
                                    </div>
                                </Card>
                            </div>
                        </Section>
                    </Group>

                    <Group
                        title="Aksi dan umpan balik"
                        description="Tombol, status, dan respons terhadap tindakan pengguna."
                    >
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
                                    <button
                                        type="button"
                                        className="rounded px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </Card>
                        </Section>

                        <Section title="Toast" description="Setiap mutasi berakhir dengan toast (sonner, kanan atas).">
                            <Card>
                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        className="control"
                                        onClick={() => toast.success('Produk dibuat.')}
                                    >
                                        Toast sukses
                                    </button>
                                    <button
                                        type="button"
                                        className="control"
                                        onClick={() => toast.error('Gagal menyimpan.')}
                                    >
                                        Toast galat
                                    </button>
                                </div>
                            </Card>
                        </Section>

                        <Section
                            title="Modal dan konfirmasi"
                            description="Modal dirender lewat portal; ConfirmDialog untuk aksi destruktif."
                        >
                            <Card>
                                <div className="flex gap-3">
                                    <button type="button" className="control" onClick={() => setModal(true)}>
                                        Buka Modal
                                    </button>
                                    <button type="button" className="control" onClick={() => setConfirm(true)}>
                                        Buka ConfirmDialog
                                    </button>
                                </div>
                                <Modal open={modal} title="Contoh modal" onClose={() => setModal(false)}>
                                    <p className="text-sm text-gray-600">Isi modal bebas.</p>
                                </Modal>
                                <ConfirmDialog
                                    open={confirm}
                                    title="Hapus data?"
                                    onClose={() => setConfirm(false)}
                                    onConfirm={() => {
                                        setConfirm(false);
                                        toast.success('Data dihapus.');
                                    }}
                                >
                                    Tindakan ini tidak dapat dibatalkan.
                                </ConfirmDialog>
                            </Card>
                        </Section>
                    </Group>

                    <Group title="Navigasi dan menu" description="Berpindah bagian dan memilih aksi dari menu.">
                        <Section title="Tab" description="Tabs untuk memisahkan isi satu halaman.">
                            <Card>
                                <Tabs tabs={['Umum', 'Harga', 'Stok']} active={tab} onChange={setTab} />
                                <p className="text-sm text-gray-500">Isi tab: {tab}</p>
                            </Card>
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

                        <Section title="Menu akun" description="UserMenu: avatar sebagai pemicu popup akun.">
                            <Card>
                                <UserMenu user={sampleUser} />
                            </Card>
                        </Section>
                    </Group>

                    <Group title="Form dan input" description="Tata letak form dan seluruh jenis isian.">
                        <Section
                            title="Form"
                            description="Dua panel ala editor WordPress: isi form di kiri, panel samping (aksi, kategori, dll.) di kanan via FormLayout, FormPanel, FormActions (Batal kiri, simpan kanan). Kategori memakai CategoryPicker dengan tambah cepat lewat Modal."
                        >
                            <FormLayout
                                main={
                                    <>
                                        <Field name="nama" label="Teks" placeholder="Nama produk" />
                                        <Field
                                            name="password"
                                            label="Kata sandi"
                                            type="password"
                                            defaultValue="rahasia123"
                                        />
                                        <Field
                                            name="harga"
                                            label="Angka (pemisah ribuan)"
                                            type="number"
                                            defaultValue="1500000"
                                        />
                                        <Field
                                            name="telepon"
                                            label="Telepon (prefix +62)"
                                            type="tel"
                                            defaultValue="0812-3456-7890"
                                        />
                                        <Field
                                            name="sandi_baru"
                                            label="Kata sandi + indikator kekuatan"
                                            type="password"
                                            value={password}
                                            onChange={(event) => setPassword(event.target.value)}
                                        />
                                        <PasswordStrength password={password} />
                                        <Field
                                            name="galat"
                                            label="Dengan galat"
                                            defaultValue=""
                                            error="Kolom ini wajib diisi."
                                        />
                                    </>
                                }
                                aside={
                                    <>
                                        <FormActions submit="Simpan" processing={false} cancelHref="#" />
                                        <ImageInput alt="Contoh" />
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
                            title="Pilihan dengan pencarian"
                            description="SearchableSelect (ketik untuk menyaring) dan QuickSelect (plus tambah cepat via QuickAddModal) untuk select di form transaksi."
                        >
                            <Card>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <SearchableSelect
                                        options={sampleOptions}
                                        value={searchable}
                                        onChange={setSearchable}
                                    />
                                    <QuickSelect
                                        options={sampleOptions}
                                        value={payment}
                                        onChange={setPayment}
                                        noun="metode pembayaran"
                                        onCreate={(values) => values.name}
                                    />
                                </div>
                                <button type="button" className="control mt-4" onClick={() => setQuickAdd(true)}>
                                    Buka QuickAddModal
                                </button>
                                <QuickAddModal
                                    open={quickAdd}
                                    title="Tambah pelanggan"
                                    fields={[
                                        { name: 'name', label: 'Nama' },
                                        { name: 'phone', label: 'Telepon', type: 'tel' },
                                    ]}
                                    onSave={() => toast.success('Pelanggan dibuat.')}
                                    onClose={() => setQuickAdd(false)}
                                />
                            </Card>
                        </Section>

                        <Section
                            title="Tanggal"
                            description="DateRangePicker: klik pertama awal, klik kedua akhir rentang."
                        >
                            <Card>
                                <DateRangePicker value={range} onChange={setRange} clearable />
                            </Card>
                        </Section>

                        <Section
                            title="Baris berulang"
                            description="SkuRepeater: baris isian yang bisa ditambah, mis. SKU produk."
                        >
                            <Card>
                                <SkuRepeater units={[{ id: 1, name: 'pcs' }]} errors={{}} />
                            </Card>
                        </Section>
                    </Group>

                    <Group title="Data dan daftar" description="Menampilkan, mencari, dan memilih data.">
                        <Section
                            title="Lencana dan avatar"
                            description="Badge untuk status; Avatar menampilkan foto atau inisial."
                        >
                            <Card>
                                <div className="flex flex-wrap items-center gap-3">
                                    <Badge tone="teal">Aktif</Badge>
                                    <Badge tone="gray">Nonaktif</Badge>
                                    <Badge tone="amber">Menunggu</Badge>
                                    <Badge tone="red">Ditolak</Badge>
                                    <Avatar user={sampleUser} />
                                    <Avatar user={sampleUser} className="size-12 text-lg" />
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

                        <Section
                            title="Katalog produk"
                            description="ProductCatalog: katalog gambar dengan pencarian untuk memilih produk."
                        >
                            <Card>
                                <ProductCatalog
                                    items={sampleCatalog}
                                    pageSize={8}
                                    onPick={(sku) => toast.success(sku)}
                                />
                            </Card>
                        </Section>
                    </Group>
                </div>

                <nav aria-label="Daftar isi" className="sticky top-6 hidden w-52 shrink-0 text-sm lg:block">
                    <p className="mb-2 text-xs font-medium text-gray-500">Daftar isi</p>
                    <ul className="space-y-3">
                        {groups.map((group) => (
                            <li key={group.title}>
                                <a
                                    href={`#${slug(group.title)}`}
                                    className="hover-tint block rounded px-2 py-1 font-medium"
                                >
                                    {group.title}
                                </a>
                                <ul className="mt-1 border-l border-line pl-2">
                                    {group.items.map((item) => (
                                        <li key={item}>
                                            <a
                                                href={`#${slug(item)}`}
                                                className="hover-tint block rounded px-2 py-0.5 text-gray-500"
                                            >
                                                {item}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </div>
    );
}

DesignSystem.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;

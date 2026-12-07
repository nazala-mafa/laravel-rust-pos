import { useState, type ReactNode } from 'react';

import MasterCrud from '@/components/MasterCrud';
import PageHeader from '@/components/PageHeader';
import Tabs from '@/components/Tabs';

import AuthLayout from '../../layouts/AuthLayout';

const tabs = ['Metode Pembayaran', 'Alasan Retur'];

export default function Index() {
    const [tab, setTab] = useState(tabs[0]);

    return (
        <div className="w-full p-6">
            <PageHeader
                title="Pembayaran dan Retur"
                description="Kelola metode pembayaran dan alasan retur penjualan."
            />

            <Tabs tabs={tabs} active={tab} onChange={setTab} />

            {tab === tabs[0] ? (
                <MasterCrud
                    key={tab}
                    noun="metode pembayaran"
                    exportName="metode-pembayaran"
                    fields={[
                        { name: 'name', label: 'Nama' },
                        { name: 'kind', label: 'Jenis', type: 'select', options: ['Kas', 'Bank'] },
                        { name: 'account', label: 'Akun COA' },
                    ]}
                    initialRows={[
                        { id: 1, active: true, name: 'Tunai', kind: 'Kas', account: '1-1100 Kas' },
                        { id: 2, active: true, name: 'Transfer BCA', kind: 'Bank', account: '1-1210 Bank BCA' },
                        { id: 3, active: true, name: 'QRIS', kind: 'Bank', account: '1-1220 Bank Mandiri' },
                    ]}
                />
            ) : (
                <MasterCrud
                    key={tab}
                    noun="alasan retur"
                    exportName="alasan-retur"
                    fields={[
                        { name: 'name', label: 'Nama' },
                        {
                            name: 'restock',
                            label: 'Stok',
                            type: 'select',
                            options: ['Kembali ke stok', 'Jadi barang rusak'],
                        },
                    ]}
                    initialRows={[
                        { id: 1, active: true, name: 'Salah ukuran', restock: 'Kembali ke stok' },
                        { id: 2, active: true, name: 'Tidak sesuai pesanan', restock: 'Kembali ke stok' },
                        { id: 3, active: true, name: 'Cacat produksi', restock: 'Jadi barang rusak' },
                    ]}
                />
            )}
        </div>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout>{page}</AuthLayout>;

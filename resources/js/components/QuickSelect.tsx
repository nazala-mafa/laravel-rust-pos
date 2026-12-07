import { useState } from 'react';
import { toast } from 'sonner';

import QuickAddModal, { type QuickField } from '@/components/QuickAddModal';
import SearchableSelect from '@/components/SearchableSelect';

interface Props {
    options: string[];
    value: string;
    onChange: (value: string) => void;
    // Kata benda tunggal huruf kecil, mis. "metode pembayaran" → "Tambah metode pembayaran".
    noun: string;
    // Kolom isian tambah cepat; default hanya nama.
    fields?: QuickField[];
    // Menyimpan data baru dan mengembalikan nilai opsi yang langsung dipilih.
    onCreate: (values: Record<string, string>) => string;
    className?: string;
    clearable?: boolean;
    emptyLabel?: string;
}

const nameOnly: QuickField[] = [{ name: 'name', label: 'Nama' }];

// Pilihan dengan tombol tambah cepat: setiap select di form memakai ini agar opsi baru bisa dibuat tanpa pindah halaman.
export default function QuickSelect({
    options,
    value,
    onChange,
    noun,
    fields = nameOnly,
    onCreate,
    className = 'w-full',
    clearable,
    emptyLabel,
}: Props) {
    const [open, setOpen] = useState(false);
    const capitalized = noun.charAt(0).toUpperCase() + noun.slice(1);

    return (
        <>
            <SearchableSelect
                options={options}
                value={value}
                onChange={onChange}
                createLabel={`Tambah ${noun}`}
                onCreate={() => setOpen(true)}
                className={className}
                clearable={clearable}
                emptyLabel={emptyLabel}
            />
            <QuickAddModal
                open={open}
                title={`Tambah ${noun}`}
                fields={fields}
                onClose={() => setOpen(false)}
                onSave={(values) => {
                    onChange(onCreate(values));
                    toast.success(`${capitalized} ditambahkan.`);
                }}
            />
        </>
    );
}

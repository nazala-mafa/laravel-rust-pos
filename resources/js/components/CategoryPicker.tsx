import { useForm } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import Field from '@/components/Field';
import FormPanel from '@/components/FormPanel';
import Modal from '@/components/Modal';

interface Category {
    id: number;
    name: string;
}

interface Props {
    categories: Category[];
    selected?: Category[];
    error?: string;
}

// Daftar centang kategori + tambah cepat lewat popup; kategori baru otomatis tercentang.
export default function CategoryPicker({ categories, selected = [], error }: Props) {
    const [checked, setChecked] = useState(() => new Set(selected.map((c) => c.id)));
    const [open, setOpen] = useState(false);
    const known = useRef(new Set(categories.map((c) => c.id)));
    const form = useForm({ name: '' });

    useEffect(() => {
        const added = categories.filter((c) => !known.current.has(c.id));
        if (added.length === 0) return;

        added.forEach((c) => known.current.add(c.id));
        setChecked((current) => new Set([...current, ...added.map((c) => c.id)]));
    }, [categories]);

    const toggle = (id: number) =>
        setChecked((current) => {
            const next = new Set(current);
            if (!next.delete(id)) next.add(id);
            return next;
        });

    const close = () => {
        setOpen(false);
        form.reset();
        form.clearErrors();
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        // Modal ada di dalam pohon React form produk; cegah submit menggelembung ke sana.
        event.stopPropagation();

        form.post('/product-categories', {
            errorBag: 'category',
            preserveState: true,
            preserveScroll: true,
            onSuccess: close,
        });
    };

    return (
        <FormPanel title="Kategori">
            <div className="flex max-h-56 flex-col gap-1 overflow-y-auto">
                {categories.map((category) => (
                    <label key={category.id} className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            name="category_ids[]"
                            value={category.id}
                            checked={checked.has(category.id)}
                            onChange={() => toggle(category.id)}
                        />
                        {category.name}
                    </label>
                ))}
            </div>
            {error && <span className="text-sm text-red-600">{error}</span>}
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="hover-tint rounded px-1 py-1 text-left text-sm text-teal-700"
            >
                + Tambah kategori
            </button>

            <Modal open={open} title="Tambah kategori" onClose={close}>
                <form onSubmit={submit} className="flex flex-col gap-4">
                    <Field
                        name="name"
                        label="Nama"
                        autoFocus
                        value={form.data.name}
                        onChange={(event) => form.setData('name', event.target.value)}
                        error={form.errors.name}
                    />
                    <div className="flex justify-between gap-2">
                        <button type="button" onClick={close} className="control">
                            Batal
                        </button>
                        <button type="submit" disabled={form.processing} className="btn-primary">
                            Simpan
                        </button>
                    </div>
                </form>
            </Modal>
        </FormPanel>
    );
}

import { useState } from 'react';

import Modal from '@/components/Modal';
import PhoneInput from '@/components/PhoneInput';

export interface QuickField {
    name: string;
    label: string;
    type?: 'text' | 'number' | 'tel' | 'select';
    options?: string[];
    required?: boolean;
}

interface Props {
    open: boolean;
    title: string;
    fields: QuickField[];
    onSave: (values: Record<string, string>) => void;
    onClose: () => void;
}

// Tambah cepat dari dalam form lain: hanya data minimum. Modal dirender lewat portal, tetapi event React tetap
// naik ke <form> pemanggil, jadi tidak memakai <form> sendiri; Enter ditangani manual.
export default function QuickAddModal({ open, title, fields, onSave, onClose }: Props) {
    const [values, setValues] = useState<Record<string, string>>({});
    const [error, setError] = useState<string>();

    const close = () => {
        setValues({});
        setError(undefined);
        onClose();
    };

    const save = () => {
        if (fields.some((f) => f.type !== 'select' && f.required !== false && !values[f.name]?.trim())) {
            setError('Lengkapi semua kolom.');
            return;
        }
        onSave(values);
        close();
    };

    return (
        <Modal open={open} title={title} onClose={close}>
            <div
                className="flex flex-col gap-3"
                onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                        event.preventDefault();
                        save();
                    }
                }}
            >
                {fields.map((field, i) => (
                    <label key={field.name} className="flex flex-col gap-1 text-sm">
                        {field.label}
                        {field.type === 'tel' ? (
                            <PhoneInput
                                autoFocus={i === 0}
                                onValueChange={(value) => setValues({ ...values, [field.name]: value })}
                            />
                        ) : field.type === 'select' ? (
                            <select
                                value={values[field.name] ?? field.options?.[0] ?? ''}
                                onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
                                className="rounded border px-3 py-2"
                            >
                                {field.options?.map((option) => (
                                    <option key={option}>{option}</option>
                                ))}
                            </select>
                        ) : (
                            <input
                                autoFocus={i === 0}
                                type={field.type ?? 'text'}
                                value={values[field.name] ?? ''}
                                onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
                                className="rounded border px-3 py-2"
                            />
                        )}
                    </label>
                ))}
                {error && <span className="text-sm text-red-600">{error}</span>}
                <div className="flex justify-end gap-2">
                    <button type="button" onClick={close} className="control">
                        Batal
                    </button>
                    <button type="button" onClick={save} className="btn-primary">
                        Simpan
                    </button>
                </div>
            </div>
        </Modal>
    );
}

import Modal from '@/components/Modal';
import type { ReactNode } from 'react';

interface Props {
    open: boolean;
    title: string;
    children: ReactNode;
    confirmLabel?: string;
    processing?: boolean;
    onConfirm: () => void;
    onClose: () => void;
}

export default function ConfirmDialog({
    open,
    title,
    children,
    confirmLabel = 'Hapus',
    processing = false,
    onConfirm,
    onClose,
}: Props) {
    return (
        <Modal open={open} title={title} onClose={onClose}>
            <p className="text-sm text-gray-600">{children}</p>
            <div className="mt-4 flex justify-end gap-2">
                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-sm border px-3 py-2 text-sm transition-colors hover:bg-gray-50"
                >
                    Batal
                </button>
                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={processing}
                    autoFocus
                    className="rounded-sm bg-red-600 px-3 py-2 text-sm text-white transition-colors hover:bg-red-700 disabled:opacity-60"
                >
                    {confirmLabel}
                </button>
            </div>
        </Modal>
    );
}

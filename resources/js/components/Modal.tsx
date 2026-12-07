import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface Props {
    open: boolean;
    title: string;
    onClose: () => void;
    children: ReactNode;
}

// Dirender ke body (portal) agar tidak bersarang di dalam <form> pemanggil; tutup lewat Esc, klik latar, atau tombol Batal.
export default function Modal({ open, title, onClose, children }: Props) {
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKeyDown);

        return () => document.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-24"
            onMouseDown={(event) => event.target === event.currentTarget && onClose()}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className="w-full max-w-sm rounded-lg border bg-surface shadow-lg"
            >
                <h2 className="border-b px-4 py-2.5 text-sm font-medium">{title}</h2>
                <div className="p-4">{children}</div>
            </div>
        </div>,
        document.body,
    );
}

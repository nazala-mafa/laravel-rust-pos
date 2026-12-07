import type { ReactNode } from 'react';

import { formatDecimal } from '@/lib/number';

export const Printable = ({ children }: { children: ReactNode }) => (
    <div className="rounded-lg border bg-surface p-6">{children}</div>
);

export const Heading = ({ children }: { children: ReactNode }) => (
    <tr>
        <td colSpan={2} className="pt-4 pb-1 font-medium">
            {children}
        </td>
    </tr>
);

export const Line = ({ label, amount, indent = true }: { label: string; amount: number; indent?: boolean }) => (
    <tr>
        <td className={`py-1 ${indent ? 'pl-4' : ''}`}>{label}</td>
        <td className="py-1 text-right tabular-nums">{formatDecimal(amount)}</td>
    </tr>
);

export const Total = ({ label, amount }: { label: string; amount: number }) => (
    <tr className="border-t font-medium">
        <td className="py-1.5">{label}</td>
        <td className="py-1.5 text-right tabular-nums">{formatDecimal(amount)}</td>
    </tr>
);

export const PrintButton = () => (
    <button type="button" onClick={() => window.print()} className="control">
        Cetak
    </button>
);

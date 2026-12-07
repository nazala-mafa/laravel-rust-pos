import type { ReactNode } from 'react';

const tones = {
    teal: 'bg-teal-50 text-teal-800',
    gray: 'bg-gray-100 text-gray-500',
    red: 'bg-red-50 text-red-600',
    amber: 'bg-amber-50 text-amber-800',
};

export default function Badge({ tone = 'gray', children }: { tone?: keyof typeof tones; children: ReactNode }) {
    return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

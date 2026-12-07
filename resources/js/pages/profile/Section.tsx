import type { ReactNode } from 'react';

export default function Section({
    title,
    description,
    children,
    tone,
}: {
    title: string;
    description?: string;
    children: ReactNode;
    tone?: 'danger';
}) {
    return (
        <section
            className={`flex flex-col gap-4 rounded-lg border bg-surface p-4 ${tone === 'danger' ? 'border-red-300' : ''}`}
        >
            <div>
                <h2 className={`font-medium ${tone === 'danger' ? 'text-red-600' : ''}`}>{title}</h2>
                {description && <p className="text-sm text-gray-500">{description}</p>}
            </div>
            {children}
        </section>
    );
}

import type { ReactNode } from 'react';

interface Props {
    title: string;
    children: ReactNode;
}

export default function FormPanel({ title, children }: Props) {
    return (
        <section className="rounded-lg border bg-surface">
            <h2 className="border-b px-4 py-2.5 text-sm font-medium">{title}</h2>
            <div className="flex flex-col gap-2 p-4">{children}</div>
        </section>
    );
}

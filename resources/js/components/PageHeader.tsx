import type { ReactNode } from 'react';

type Props = {
    title: string;
    description: string;
    actions?: ReactNode;
};

export default function PageHeader({ title, description, actions }: Props) {
    return (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
                <h1 className="text-2xl font-semibold">{title}</h1>
                <p className="text-sm text-gray-500">{description}</p>
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
    );
}

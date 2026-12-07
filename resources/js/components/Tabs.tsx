interface Props {
    tabs: string[];
    active: string;
    onChange: (tab: string) => void;
}

export default function Tabs({ tabs, active, onChange }: Props) {
    return (
        <div role="tablist" className="mb-4 flex gap-1 border-b border-line">
            {tabs.map((tab) => (
                <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={tab === active}
                    onClick={() => onChange(tab)}
                    className={`-mb-px border-b-2 px-3 py-2 text-sm transition-colors ${
                        tab === active
                            ? 'border-teal-700 font-medium text-teal-800'
                            : 'border-transparent text-gray-500 hover:text-gray-900'
                    }`}
                >
                    {tab}
                </button>
            ))}
        </div>
    );
}

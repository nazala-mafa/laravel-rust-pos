import { useState, type ReactNode } from 'react';

import DateRangePicker from '@/components/DateRangePicker';
import PageHeader from '@/components/PageHeader';

import AuthLayout from '../../layouts/AuthLayout';
import { cashFlow, defaultRange, type CashActivity } from '../reports/data';
import { Heading, Line, PrintButton, Printable, Total } from '../reports/Statement';

const activities: CashActivity[] = ['Operasional', 'Investasi', 'Pendanaan'];

export default function Index() {
    const [range, setRange] = useState(defaultRange);
    const { items, total, opening, net, closing } = cashFlow(range.from, range.to);

    return (
        <div className="p-6">
            <PageHeader
                title="Arus Kas"
                description="Kas masuk dan keluar dari akun kas dan bank, dikelompokkan menurut aktivitas."
                actions={<PrintButton />}
            />
            <div className="mb-4 flex flex-col gap-1">
                Periode
                <DateRangePicker value={range} onChange={setRange} />
            </div>
            <Printable>
                <table className="w-full text-sm">
                    <tbody>
                        {activities.map((activity) => (
                            <FragmentRows key={activity} activity={activity} items={items} total={total(activity)} />
                        ))}
                        <Total label="Kenaikan (penurunan) kas bersih" amount={net} />
                        <Line label="Kas awal periode" amount={opening} indent={false} />
                        <Total label="Kas akhir periode" amount={closing} />
                    </tbody>
                </table>
            </Printable>
        </div>
    );
}

function FragmentRows({
    activity,
    items,
    total,
}: {
    activity: CashActivity;
    items: { activity: CashActivity; label: string; amount: number }[];
    total: number;
}) {
    const rows = items.filter((i) => i.activity === activity);
    return (
        <>
            <Heading>Aktivitas {activity.toLowerCase()}</Heading>
            {rows.length === 0 && (
                <tr>
                    <td className="py-1 pl-4 text-gray-500" colSpan={2}>
                        Tidak ada transaksi.
                    </td>
                </tr>
            )}
            {rows.map((row, index) => (
                <Line key={index} label={row.label} amount={row.amount} />
            ))}
            <Total label={`Kas bersih dari aktivitas ${activity.toLowerCase()}`} amount={total} />
        </>
    );
}

Index.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;

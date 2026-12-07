import { router } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { toast } from 'sonner';

import Field from '@/components/Field';
import FormActions from '@/components/FormActions';
import FormLayout from '@/components/FormLayout';
import FormPanel from '@/components/FormPanel';
import PageHeader from '@/components/PageHeader';
import QuickSelect from '@/components/QuickSelect';
import SearchableSelect from '@/components/SearchableSelect';
import { formatDecimal } from '@/lib/number';

import AuthLayout from '../../layouts/AuthLayout';
import { methods } from '../sales/data';
import { addRow, paymentMethodStore } from '../sales_master/store';
import { outstandingOf, paymentBase as base, supplierInvoices, today } from '../purchases/data';

const open = supplierInvoices.filter((i) => outstandingOf(i) > 0);
const label = (number: string) => `${number} · ${open.find((i) => i.number === number)!.supplier}`;

// Pratinjau: belum mengirim ke server, hanya menampilkan toast lalu kembali ke daftar.
export default function Create() {
    const [number, setNumber] = useState(open[0].number);
    const [method, setMethod] = useState(methods()[0]);
    const [error, setError] = useState<string>();
    const invoice = open.find((i) => i.number === number)!;
    const outstanding = outstandingOf(invoice);

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const amount = Number(new FormData(event.currentTarget).get('amount') || 0);
        if (amount <= 0) return setError('Jumlah harus lebih dari 0.');
        if (amount > outstanding) return setError('Jumlah melebihi sisa utang.');
        toast.success('Pembayaran pemasok dicatat.');
        router.visit(base);
    };

    return (
        <div className="p-6">
            <PageHeader
                title="Pembayaran baru"
                description="Catat pembayaran ke pemasok; utang faktur berkurang sebesar jumlah ini."
            />
            <form onSubmit={onSubmit}>
                <FormLayout
                    main={
                        <>
                            <div className="flex flex-col gap-1">
                                Faktur pemasok
                                <SearchableSelect
                                    options={open.map((i) => label(i.number))}
                                    value={label(number)}
                                    onChange={(value) => setNumber(value.split(' · ')[0])}
                                    className="w-full"
                                />
                                <span className="text-sm text-gray-500">Sisa utang {formatDecimal(outstanding)}</span>
                            </div>
                            <div className="flex flex-col gap-1">
                                Metode pembayaran
                                <QuickSelect
                                    options={methods()}
                                    value={method}
                                    onChange={setMethod}
                                    noun="metode pembayaran"
                                    onCreate={({ name }) =>
                                        addRow(paymentMethodStore, {
                                            name,
                                            kind: 'Bank',
                                            account: '',
                                        })
                                    }
                                />
                            </div>
                            <Field
                                key={number}
                                name="amount"
                                label="Jumlah"
                                type="number"
                                defaultValue={outstanding}
                                error={error}
                            />
                        </>
                    }
                    aside={
                        <>
                            <FormPanel title="Transaksi">
                                <Field name="date" label="Tanggal bayar" type="date" defaultValue={today} required />
                                <p className="text-sm text-gray-500">
                                    Dijurnal ke akun kas atau bank sesuai metode, mengurangi utang usaha.
                                </p>
                            </FormPanel>
                            <FormActions submit="Simpan" processing={false} cancelHref={base} />
                        </>
                    }
                />
            </form>
        </div>
    );
}

Create.layout = (page: ReactNode) => <AuthLayout width="xl">{page}</AuthLayout>;

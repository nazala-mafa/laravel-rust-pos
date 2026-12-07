import { Link } from '@inertiajs/react';

import FormPanel from '@/components/FormPanel';

interface Props {
    submit: string;
    processing: boolean;
    cancelHref: string;
}

export default function FormActions({ submit, processing, cancelHref }: Props) {
    return (
        <FormPanel title="Aksi">
            <div className="grid grid-cols-2 gap-2">
                <Link href={cancelHref} className="control justify-center">
                    Batal
                </Link>
                <button type="submit" disabled={processing} className="btn-primary text-center">
                    {submit}
                </button>
            </div>
        </FormPanel>
    );
}

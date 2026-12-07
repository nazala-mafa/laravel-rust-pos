import type { ReactNode } from 'react';

interface Props {
    main: ReactNode;
    aside: ReactNode;
    // Konten lebar (mis. grid kartu) yang tampil di bawah kotak utama, di luar kotaknya.
    below?: ReactNode;
}

// Form dua panel ala editor WordPress: isi di kiri, panel samping (aksi, kategori, dll.) di kanan.
export default function FormLayout({ main, aside, below }: Props) {
    return (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div className="flex min-w-0 flex-col gap-4">
                <div className="flex flex-col gap-4 rounded-lg border bg-surface p-4">{main}</div>
                {below}
            </div>
            <aside className="flex flex-col gap-4 lg:sticky lg:top-4">{aside}</aside>
        </div>
    );
}

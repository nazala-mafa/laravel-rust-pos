import { useEffect, useState } from 'react';

import FormPanel from '@/components/FormPanel';

interface Props {
    current?: string | null;
    alt: string;
    error?: string;
}

// Input gambar dengan pratinjau; gambar yang sudah tersimpan bisa ditandai untuk dihapus.
export default function ImageInput({ current, alt, error }: Props) {
    const [preview, setPreview] = useState<string | null>(null);

    useEffect(
        () => () => {
            if (preview) URL.revokeObjectURL(preview);
        },
        [preview],
    );

    const src = preview ?? (current ? `/storage/${current}` : null);

    return (
        <FormPanel title="Gambar">
            {src && <img src={src} alt={alt} className="w-full rounded border object-cover" />}
            {current && !preview && (
                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="remove_image" value="1" />
                    Hapus gambar
                </label>
            )}
            <input
                type="file"
                name="image"
                accept="image/jpeg,image/png,image/gif,image/bmp,image/webp"
                onChange={(event) => {
                    const file = event.target.files?.[0];
                    setPreview(file ? URL.createObjectURL(file) : null);
                }}
            />
            <span className="text-xs text-gray-500">JPEG, PNG, GIF, BMP, atau WebP, maks. 2 MB.</span>
            {error && <span className="text-sm text-red-600">{error}</span>}
        </FormPanel>
    );
}

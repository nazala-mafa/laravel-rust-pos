import { router } from '@inertiajs/react';
import { useEffect } from 'react';

// Meminta konfirmasi saat pengguna meninggalkan halaman dengan perubahan yang belum disimpan.
export function useUnsavedChanges(dirty: boolean) {
    useEffect(() => {
        if (!dirty) return;

        const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
        window.addEventListener('beforeunload', onBeforeUnload);

        const removeListener = router.on('before', (event) => {
            if (event.detail.visit.method !== 'get') return;

            return window.confirm('Perubahan belum disimpan. Tetap tinggalkan halaman ini?');
        });

        return () => {
            window.removeEventListener('beforeunload', onBeforeUnload);
            removeListener();
        };
    }, [dirty]);
}

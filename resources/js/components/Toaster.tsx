import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { Toaster as Sonner, toast } from 'sonner';

export default function Toaster() {
    useEffect(
        () =>
            router.on('navigate', (event) => {
                const { status, error } = event.detail.page.props as { status?: string; error?: string };

                if (status) toast.success(status);
                if (error) toast.error(error);
            }),
        [],
    );

    return <Sonner richColors position="top-right" />;
}

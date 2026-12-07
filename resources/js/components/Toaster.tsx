import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { Toaster as Sonner, toast } from 'sonner';

import { useTheme } from '@/lib/theme';

export default function Toaster() {
    const { theme } = useTheme();

    useEffect(
        () =>
            router.on('navigate', (event) => {
                const { status, error } = event.detail.page.props as { status?: string; error?: string };

                if (status) toast.success(status);
                if (error) toast.error(error);
            }),
        [],
    );

    return <Sonner richColors theme={theme} position="top-right" />;
}

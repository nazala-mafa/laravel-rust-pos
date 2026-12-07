type Props = {
    variant?: 'full' | 'mark';
    className?: string;
};

export default function Logo({ variant = 'full', className = 'h-8' }: Props) {
    if (variant === 'mark') {
        return <img src="/brand/mark.png" alt="Selaras POS" className={`w-auto ${className}`} />;
    }

    return (
        <>
            <img src="/brand/logo-light.png" alt="Selaras POS" className={`w-auto dark:hidden ${className}`} />
            <img src="/brand/logo-dark.png" alt="Selaras POS" className={`hidden w-auto dark:block ${className}`} />
        </>
    );
}

type Props = {
    variant?: 'full' | 'mark';
    className?: string;
};

export default function Logo({ variant = 'full', className = 'h-8' }: Props) {
    const src = variant === 'full' ? '/brand/logo-light.png' : '/brand/mark.png';

    return <img src={src} alt="Selaras POS" className={`w-auto ${className}`} />;
}

const levels = [
    { label: 'Sangat lemah', bar: 'bg-red-500' },
    { label: 'Lemah', bar: 'bg-red-500' },
    { label: 'Cukup', bar: 'bg-amber-500' },
    { label: 'Kuat', bar: 'bg-teal-500' },
    { label: 'Sangat kuat', bar: 'bg-teal-600' },
];

export function passwordScore(password: string) {
    const checks = [
        password.length >= 8,
        password.length >= 12,
        /[a-z]/.test(password) && /[A-Z]/.test(password),
        /\d/.test(password),
        /[^A-Za-z0-9]/.test(password),
    ];

    return password ? Math.min(checks.filter(Boolean).length, 4) : -1;
}

// Indikator kekuatan kata sandi; hanya membantu, validasi sebenarnya di server.
export default function PasswordStrength({ password }: { password: string }) {
    const score = passwordScore(password);
    if (score < 0)
        return (
            <p className="text-xs text-gray-500">Minimal 8 karakter; gabungkan huruf besar-kecil, angka, dan simbol.</p>
        );

    const { label, bar } = levels[score];

    return (
        <div aria-live="polite" className="flex flex-col gap-1">
            <div className="flex gap-1">
                {levels.slice(1).map((_, index) => (
                    <span key={index} className={`h-1.5 flex-1 rounded-full ${index < score ? bar : 'bg-gray-200'}`} />
                ))}
            </div>
            <span className="text-xs text-gray-500">Kekuatan: {label}</span>
        </div>
    );
}

import { useLayoutEffect, useRef, useState } from 'react';

import { COUNTRY_CODE, formatPhone, groupDigits, nationalDigits } from '@/lib/phone';

interface Props extends Omit<React.ComponentProps<'input'>, 'type' | 'value' | 'onChange'> {
    // Dipanggil saat mengetik dengan nomor lengkap, mis. "+62 812-3456-7890" (kosong bila belum diisi).
    onValueChange?: (value: string) => void;
}

// Prefix +62 tetap di depan; pengguna hanya mengetik nomor nasional. Angka 0 di depan dan "+62" hasil tempel dibuang.
// Nomor lengkap dikirim lewat input tersembunyi.
export default function PhoneInput({ name, defaultValue, className = '', onValueChange, ...props }: Props) {
    const [digits, setDigits] = useState(() => nationalDigits(String(defaultValue ?? '')));
    const input = useRef<HTMLInputElement>(null);
    const caret = useRef<number | null>(null);
    const display = groupDigits(digits);

    // Caret tetap di sebelah angka yang sama setelah tanda "-" disisipkan atau dibuang.
    useLayoutEffect(() => {
        if (caret.current === null || !input.current) return;
        let seen = 0;
        let position = 0;
        while (position < display.length && seen < caret.current) {
            if (display[position] !== '-') seen++;
            position++;
        }
        input.current.setSelectionRange(position, position);
        caret.current = null;
    }, [display]);

    return (
        <div className="flex rounded border focus-within:ring-2 focus-within:ring-teal-600/40">
            <span className="flex items-center rounded-l border-r bg-gray-50 px-3 text-gray-600 select-none">
                {COUNTRY_CODE}
            </span>
            <input
                {...props}
                ref={input}
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder={props.placeholder ?? '812-3456-7890'}
                value={display}
                onChange={(event) => {
                    const typed = event.target.value;
                    const position = event.target.selectionStart ?? typed.length;
                    caret.current = typed.slice(0, position).replace(/\D/g, '').length;
                    const next = nationalDigits(typed);
                    setDigits(next);
                    onValueChange?.(next ? `${COUNTRY_CODE} ${groupDigits(next)}` : '');
                }}
                className={`w-full min-w-0 rounded-r px-3 py-2 outline-none ${className}`}
            />
            <input type="hidden" name={name} value={formatPhone(digits)} />
        </div>
    );
}

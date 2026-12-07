import { useLayoutEffect, useRef, useState } from 'react';

interface Props extends Omit<React.ComponentProps<'input'>, 'type' | 'value' | 'onChange' | 'min' | 'max' | 'step'> {
    decimals?: number;
    // Dipanggil saat mengetik dengan nilai mentah, mis. "1234.5", untuk perhitungan langsung.
    onValueChange?: (value: string) => void;
}

// Shows "1,234,567.89" while typing; submits the raw "1234567.89" through a hidden input.
function format(text: string, decimals: number) {
    const [whole = '', ...rest] = text.replace(/[^\d.]/g, '').split('.');
    const digits = whole.replace(/^0+(?=\d)/, '');
    const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const fraction = rest.join('').slice(0, decimals);
    const hasPoint = decimals > 0 && rest.length > 0;

    return {
        display: grouped + (hasPoint ? `.${fraction}` : ''),
        value: digits + (hasPoint ? `.${fraction}` : ''),
        fraction,
        hasPoint,
    };
}

// Fraction digits appear only when non-zero: "1500.00" -> "1,500", "1500.5" -> "1,500.50".
function pad(text: string, decimals: number) {
    const { display, value, fraction } = format(text, decimals);
    if (value === '' || decimals === 0) return display.replace(/\.$/, '');
    const whole = display.split('.')[0];
    return /[1-9]/.test(fraction) ? `${whole}.${fraction.padEnd(decimals, '0')}` : whole;
}

export default function NumberInput({ name, defaultValue, decimals = 2, className = '', onBlur, onValueChange, ...props }: Props) {
    const [display, setDisplay] = useState(() => pad(String(defaultValue ?? ''), decimals));
    const input = useRef<HTMLInputElement>(null);
    const caret = useRef<number | null>(null);

    // Keep the caret next to the same digit after separators are inserted or removed.
    useLayoutEffect(() => {
        if (caret.current === null || !input.current) return;
        let seen = 0;
        let position = 0;
        while (position < display.length && seen < caret.current) {
            if (display[position] !== ',') seen++;
            position++;
        }
        input.current.setSelectionRange(position, position);
        caret.current = null;
    }, [display]);

    return (
        <>
            <input
                {...props}
                ref={input}
                type="text"
                inputMode={decimals > 0 ? 'decimal' : 'numeric'}
                value={display}
                onChange={(e) => {
                    const typed = e.target.value;
                    const position = e.target.selectionStart ?? typed.length;
                    caret.current = typed.slice(0, position).replace(/,/g, '').length;
                    const next = format(typed, decimals);
                    setDisplay(next.display);
                    onValueChange?.(next.value.replace(/\.$/, ''));
                }}
                onBlur={(e) => {
                    setDisplay(pad(display, decimals));
                    onBlur?.(e);
                }}
                className={`w-full rounded border px-3 py-2 ${className}`}
            />
            <input type="hidden" name={name} value={format(display, decimals).value.replace(/\.$/, '')} />
        </>
    );
}

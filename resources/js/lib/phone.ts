// Nomor telepon disimpan sebagai "+62 812-3456-7890": kode negara tetap +62, nomor nasional tanpa 0 di depan.
export const COUNTRY_CODE = '+62';
const MAX_DIGITS = 13;

export function nationalDigits(text: string) {
    const trimmed = text.trim();
    const digits = trimmed.replace(/\D/g, '');
    const national = trimmed.startsWith(COUNTRY_CODE) ? digits.slice(2) : digits;

    return national.replace(/^0+/, '').slice(0, MAX_DIGITS);
}

// 3-4-sisa, mis. "8123456789" -> "812-3456-789".
export function groupDigits(digits: string) {
    return [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7)].filter(Boolean).join('-');
}

export function formatPhone(text: string) {
    const digits = nationalDigits(text);

    return digits ? `${COUNTRY_CODE} ${groupDigits(digits)}` : '';
}

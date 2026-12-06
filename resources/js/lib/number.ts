export function formatDecimal(value: number | string): string {
    const number = Number(value);
    const fractionDigits = Number.isInteger(number) ? 0 : 2;

    return number.toLocaleString(undefined, { minimumFractionDigits: fractionDigits, maximumFractionDigits: 2 });
}

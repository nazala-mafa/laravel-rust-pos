type Cell = string | number | null | undefined;

const isNumeric = (value: Cell) => typeof value === 'number' || /^-?(0|[1-9]\d*)(\.\d+)?$/.test(String(value ?? ''));

// Mencegah sel yang diawali = + - @ dieksekusi sebagai rumus saat dibuka di Excel.
const safe = (value: Cell) => {
    const text = String(value ?? '');

    return !isNumeric(value) && /^[=+\-@]/.test(text) ? `'${text}` : text;
};

const download = (content: string, type: string, filename: string) => {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = Object.assign(document.createElement('a'), { href: url, download: filename });
    link.click();
    URL.revokeObjectURL(url);
};

export function exportCsv(filename: string, header: string[], rows: Cell[][]) {
    const escape = (value: Cell) => `"${safe(value).replace(/"/g, '""')}"`;
    const lines = [header, ...rows].map((row) => row.map(escape).join(','));

    // BOM agar Excel membaca UTF-8 dengan benar.
    download('﻿' + lines.join('\r\n'), 'text/csv;charset=utf-8', `${filename}.csv`);
}

// SpreadsheetML: dibuka langsung oleh Excel/LibreOffice tanpa library tambahan.
export function exportExcel(filename: string, header: string[], rows: Cell[][]) {
    const xml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const cell = (value: Cell) =>
        isNumeric(value)
            ? `<Cell><Data ss:Type="Number">${value}</Data></Cell>`
            : `<Cell><Data ss:Type="String">${xml(safe(value))}</Data></Cell>`;
    const line = (row: Cell[]) => `<Row>${row.map(cell).join('')}</Row>`;

    const content =
        '<?xml version="1.0" encoding="UTF-8"?>' +
        '<?mso-application progid="Excel.Sheet"?>' +
        '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
        `<Worksheet ss:Name="Sheet1"><Table>${[header, ...rows].map(line).join('')}</Table></Worksheet></Workbook>`;

    download(content, 'application/vnd.ms-excel', `${filename}.xls`);
}

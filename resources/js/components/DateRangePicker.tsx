import Icon from '@/components/Icon';
import { useEffect, useRef, useState } from 'react';

export interface DateRange {
    from: string;
    to: string;
}

interface Props {
    // Boleh kosong ({ from: '', to: '' }) bila rentang opsional, mis. untuk filter tabel.
    value: DateRange;
    onChange: (range: DateRange) => void;
    // Tombol x untuk mengosongkan rentang; placeholder tampil saat kosong.
    clearable?: boolean;
    placeholder?: string;
}

const MONTHS = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
];
const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

// Tanggal disimpan sebagai "YYYY-MM-DD" (waktu lokal) agar tidak bergeser oleh zona waktu.
const toKey = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const fromKey = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
};
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const addMonths = (date: Date, months: number) =>
    new Date(date.getFullYear(), date.getMonth() + months, date.getDate());

// Rentang selalu berakhir hari ini; "N hari" menghitung hari ini sebagai hari pertama.
const presets: { label: string; range: (today: Date) => [Date, Date] }[] = [
    { label: 'Hari ini', range: (t) => [t, t] },
    { label: '1 minggu', range: (t) => [addDays(t, -6), t] },
    { label: '1 bulan', range: (t) => [addDays(addMonths(t, -1), 1), t] },
    { label: '3 bulan', range: (t) => [addDays(addMonths(t, -3), 1), t] },
    { label: '6 bulan', range: (t) => [addDays(addMonths(t, -6), 1), t] },
    { label: '1 tahun', range: (t) => [addDays(addMonths(t, -12), 1), t] },
];

// Kalender kiri menampilkan bulan tanggal awal, kanan bulan berikutnya; keduanya bisa digeser sendiri-sendiri.
const initialMonths = (key: string): [Date, Date] => {
    const start = key ? fromKey(key) : new Date();
    return [new Date(start.getFullYear(), start.getMonth(), 1), new Date(start.getFullYear(), start.getMonth() + 1, 1)];
};

const monthIndex = (date: Date) => date.getFullYear() * 12 + date.getMonth();

const formatDisplay = (key: string) => {
    const date = fromKey(key);
    return `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)} ${date.getFullYear()}`;
};

const YEARS = Array.from({ length: 31 }, (_, i) => new Date().getFullYear() - 20 + i);

// Daftar bulan dan tahun untuk lompat langsung; pilihan di luar batas kalender dinonaktifkan.
// Memilih tahun mempertahankan bulan, memilih bulan menutup daftar.
function MonthYearList({
    current,
    min,
    max,
    onSelect,
}: {
    current: number;
    min: number;
    max: number;
    onSelect: (index: number, close: boolean) => void;
}) {
    const year = Math.floor(current / 12);
    const selectedYear = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        selectedYear.current?.scrollIntoView({ block: 'center' });
    }, []);

    const option = (active: boolean) =>
        `rounded px-2 py-1 text-left text-sm disabled:pointer-events-none disabled:opacity-30 ${
            active ? 'bg-teal-100 font-medium text-teal-800' : 'hover-tint'
        }`;

    return (
        <div className="absolute inset-0 z-10 flex gap-1 rounded-md bg-surface">
            <div role="listbox" aria-label="Bulan" className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
                {MONTHS.map((name, m) => {
                    const index = year * 12 + m;
                    return (
                        <button
                            key={name}
                            type="button"
                            disabled={index < min || index > max}
                            onClick={() => onSelect(index, true)}
                            className={option(index === current)}
                        >
                            {name}
                        </button>
                    );
                })}
            </div>
            <div role="listbox" aria-label="Tahun" className="flex w-20 flex-col gap-0.5 overflow-y-auto">
                {YEARS.map((y) => {
                    // Tahun yang bulannya melewati batas digeser ke bulan terdekat yang diizinkan.
                    const index = Math.min(Math.max(y * 12 + (current % 12), min), max);
                    const blocked = Math.floor(index / 12) !== y;
                    return (
                        <button
                            key={y}
                            ref={y === year ? selectedYear : undefined}
                            type="button"
                            disabled={blocked}
                            onClick={() => onSelect(index, false)}
                            className={option(y === year)}
                        >
                            {y}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function Month({
    month,
    from,
    to,
    hover,
    onPick,
    onHover,
    min,
    max,
    onMonthChange,
}: {
    month: Date;
    from: string | null;
    to: string | null;
    hover: string | null;
    onPick: (key: string) => void;
    onHover: (key: string | null) => void;
    // Batas indeks bulan (tahun * 12 + bulan) yang boleh ditampilkan kalender ini.
    min: number;
    max: number;
    onMonthChange: (month: Date) => void;
}) {
    const [picking, setPicking] = useState(false);
    const current = monthIndex(month);
    const goTo = (index: number) => onMonthChange(new Date(Math.floor(index / 12), index % 12, 1));

    const offset = (month.getDay() + 6) % 7; // pekan dimulai Senin
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const cells = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

    // Saat baru memilih tanggal awal, pratinjau rentang mengikuti kursor.
    const end = to ?? hover;
    const [low, high] = from && end ? (from <= end ? [from, end] : [end, from]) : [from, from];

    return (
        <div className="relative w-56">
            {picking && (
                <MonthYearList
                    current={current}
                    min={min}
                    max={max}
                    onSelect={(index, close) => {
                        goTo(index);
                        if (close) setPicking(false);
                    }}
                />
            )}
            <div className="mb-2 flex items-center justify-between">
                <button
                    type="button"
                    aria-label="Bulan sebelumnya"
                    disabled={current - 1 < min}
                    onClick={() => goTo(current - 1)}
                    className="hover-tint rounded p-1 disabled:pointer-events-none disabled:opacity-30"
                >
                    <Icon name="chevronLeft" />
                </button>
                <button
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={picking}
                    onClick={() => setPicking(!picking)}
                    className="hover-tint flex items-center gap-1 rounded px-2 py-1 text-sm font-medium"
                >
                    {MONTHS[month.getMonth()]} {month.getFullYear()}
                    <Icon
                        name="chevronDown"
                        className={`size-3.5 text-gray-400 transition-transform ${picking ? 'rotate-180' : ''}`}
                    />
                </button>
                <button
                    type="button"
                    aria-label="Bulan berikutnya"
                    disabled={current + 1 > max}
                    onClick={() => goTo(current + 1)}
                    className="hover-tint rounded p-1 disabled:pointer-events-none disabled:opacity-30"
                >
                    <Icon name="chevronRight" />
                </button>
            </div>
            <div className="grid grid-cols-7 text-center text-xs text-gray-500">
                {WEEKDAYS.map((day) => (
                    <span key={day} className="py-1">
                        {day}
                    </span>
                ))}
            </div>
            <div className="grid grid-cols-7" onMouseLeave={() => onHover(null)}>
                {cells.map((day, index) => {
                    if (day === null) return <span key={`blank-${index}`} />;

                    const key = toKey(new Date(month.getFullYear(), month.getMonth(), day));
                    const isEdge = key === low || key === high;
                    const inRange = low && high && key > low && key < high;

                    return (
                        <button
                            key={key}
                            type="button"
                            onClick={() => onPick(key)}
                            onMouseEnter={() => onHover(key)}
                            className={`h-8 text-sm tabular-nums ${
                                isEdge
                                    ? 'rounded bg-teal-700 font-medium text-white'
                                    : inRange
                                      ? 'bg-teal-100 text-teal-800'
                                      : 'hover-tint rounded'
                            }`}
                        >
                            {day}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

// Pemilih rentang tanggal: dua kalender berdampingan + pintasan rentang. Rentang baru diterapkan
// setelah tanggal akhir dipilih (klik pertama = awal, klik kedua = akhir).
export default function DateRangePicker({
    value,
    onChange,
    clearable = false,
    placeholder = 'Pilih rentang tanggal',
}: Props) {
    const [open, setOpen] = useState(false);
    const [months, setMonths] = useState<[Date, Date]>(() => initialMonths(value.from));
    const [anchor, setAnchor] = useState<string | null>(null);
    const [hover, setHover] = useState<string | null>(null);
    const root = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (event: MouseEvent) => {
            if (!root.current?.contains(event.target as Node)) setOpen(false);
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpen(false);
        };

        document.addEventListener('mousedown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    const toggle = () => {
        if (!open) {
            setMonths(initialMonths(value.from));
            setAnchor(null);
        }
        setOpen(!open);
    };

    const pick = (key: string) => {
        if (!anchor) {
            setAnchor(key);
            return;
        }
        onChange(key < anchor ? { from: key, to: anchor } : { from: anchor, to: key });
        setAnchor(null);
        setOpen(false);
    };

    const applyPreset = (range: (today: Date) => [Date, Date]) => {
        const [from, to] = range(new Date());
        onChange({ from: toKey(from), to: toKey(to) });
        setOpen(false);
    };

    const shown = anchor ? { from: anchor, to: null } : value;

    return (
        <div ref={root} className="relative">
            <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={toggle}
                className="control min-w-64"
            >
                <Icon name="calendar" className="size-4 text-gray-500" />
                <span className={`flex-1 text-left ${value.from ? '' : 'text-gray-400'}`}>
                    {value.from ? `${formatDisplay(value.from)} – ${formatDisplay(value.to)}` : placeholder}
                </span>
                <Icon
                    name="chevronDown"
                    className={`size-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''} ${clearable && value.from ? 'mr-5' : ''}`}
                />
            </button>
            {clearable && value.from && (
                <button
                    type="button"
                    aria-label="Kosongkan rentang tanggal"
                    onClick={() => {
                        onChange({ from: '', to: '' });
                        setOpen(false);
                    }}
                    className="hover-tint absolute top-1/2 right-8 -translate-y-1/2 rounded p-0.5 text-gray-400"
                >
                    <Icon name="x" className="size-3.5" />
                </button>
            )}

            {open && (
                <div
                    role="dialog"
                    aria-label="Pilih rentang tanggal"
                    className="absolute left-0 z-20 mt-1 flex rounded-md border border-line bg-surface shadow-sm"
                >
                    <div className="flex w-32 flex-col gap-0.5 border-r border-line p-2">
                        {presets.map((preset) => (
                            <button
                                key={preset.label}
                                type="button"
                                onClick={() => applyPreset(preset.range)}
                                className="hover-tint rounded px-3 py-1.5 text-left text-sm"
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>

                    <div className="p-3">
                        <div className="flex gap-4">
                            {months.map((m, index) => (
                                <Month
                                    key={index}
                                    month={m}
                                    from={shown.from}
                                    to={shown.to}
                                    hover={anchor ? hover : null}
                                    onPick={pick}
                                    onHover={setHover}
                                    // Kalender kiri tidak boleh melewati kanan, dan sebaliknya.
                                    min={index === 0 ? -Infinity : monthIndex(months[0]) + 1}
                                    max={index === 0 ? monthIndex(months[1]) - 1 : Infinity}
                                    onMonthChange={(next) =>
                                        setMonths((current) => (index === 0 ? [next, current[1]] : [current[0], next]))
                                    }
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

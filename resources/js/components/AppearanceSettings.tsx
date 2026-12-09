import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';

import Dropdown, { DropdownItem } from '@/components/Dropdown';
import FormPanel from '@/components/FormPanel';
import {
    applyAppearance,
    buildPalette,
    defaults,
    fonts,
    loadAppearance,
    palettes,
    resetAppearance,
    type Appearance,
} from '@/lib/appearance';
import { getMode, setMode, type Mode } from '@/lib/theme';

const sizeLabels = { small: 'Kecil', normal: 'Normal', large: 'Besar' };
const densityLabels = { compact: 'Rapat', normal: 'Normal', roomy: 'Lega' };
const modeLabels: Record<Mode, string> = { light: 'Terang', dark: 'Gelap', system: 'Ikuti sistem' };

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-4">
            <span className="text-sm">{label}</span>
            {children}
        </div>
    );
}

function Choice<T extends string>({
    value,
    options,
    onChange,
}: {
    value: T;
    options: Record<T, string>;
    onChange: (value: T) => void;
}) {
    return (
        <Dropdown label={options[value]} width="w-44">
            {(close) =>
                (Object.keys(options) as T[]).map((key) => (
                    <DropdownItem
                        key={key}
                        selected={key === value}
                        onClick={() => {
                            onChange(key);
                            close();
                        }}
                    >
                        {options[key]}
                    </DropdownItem>
                ))
            }
        </Dropdown>
    );
}

// Perubahan langsung diterapkan ke seluruh halaman dan disimpan di peramban (pratinjau langsung).
export default function AppearanceSettings() {
    const [prefs, setPrefs] = useState<Appearance>(loadAppearance);
    const [mode, setModeState] = useState<Mode>(getMode);

    const update = (patch: Partial<Appearance>) => {
        const next = { ...prefs, ...patch };
        setPrefs(next);
        applyAppearance(next);
    };

    const reset = () => {
        resetAppearance();
        setMode('system');
        setPrefs(defaults);
        setModeState('system');
        toast.success('Tampilan dikembalikan ke bawaan.');
    };

    const base = prefs.palette === 'custom' ? prefs.custom : (palettes[prefs.palette]?.base ?? '#0f766e');
    const swatch = prefs.palette === 'teal' ? null : buildPalette(base);

    return (
        <div className="grid items-start gap-6 lg:grid-cols-2">
            <FormPanel title="Pilihan tampilan">
                <div className="flex flex-col gap-4">
                    <Row label="Font">
                        <Dropdown label={fonts[prefs.font]?.label ?? 'Font'} width="w-52">
                            {(close) =>
                                Object.entries(fonts).map(([key, font]) => (
                                    <DropdownItem
                                        key={key}
                                        selected={key === prefs.font}
                                        onClick={() => {
                                            update({ font: key });
                                            close();
                                        }}
                                    >
                                        {font.label}
                                    </DropdownItem>
                                ))
                            }
                        </Dropdown>
                    </Row>
                    <Row label="Warna utama">
                        <div className="flex items-center gap-2">
                            {prefs.palette === 'custom' && (
                                <input
                                    type="color"
                                    aria-label="Warna dasar"
                                    value={prefs.custom}
                                    onChange={(event) => update({ custom: event.target.value })}
                                    className="h-9 w-10 rounded border border-line bg-surface p-1"
                                />
                            )}
                            <Dropdown
                                label={prefs.palette === 'custom' ? 'Kustom' : palettes[prefs.palette]?.label}
                                width="w-44"
                            >
                                {(close) => (
                                    <>
                                        {Object.entries(palettes).map(([key, palette]) => (
                                            <DropdownItem
                                                key={key}
                                                selected={key === prefs.palette}
                                                onClick={() => {
                                                    update({ palette: key });
                                                    close();
                                                }}
                                            >
                                                <span
                                                    className="size-3 rounded-full border border-line"
                                                    style={{ background: palette.base ?? '#0f766e' }}
                                                />
                                                {palette.label}
                                            </DropdownItem>
                                        ))}
                                        <DropdownItem
                                            selected={prefs.palette === 'custom'}
                                            onClick={() => {
                                                update({ palette: 'custom' });
                                                close();
                                            }}
                                        >
                                            Kustom…
                                        </DropdownItem>
                                    </>
                                )}
                            </Dropdown>
                        </div>
                    </Row>
                    <Row label="Ukuran">
                        <Choice value={prefs.size} options={sizeLabels} onChange={(size) => update({ size })} />
                    </Row>
                    <Row label="Kepadatan">
                        <Choice
                            value={prefs.density}
                            options={densityLabels}
                            onChange={(density) => update({ density })}
                        />
                    </Row>
                    <Row label="Mode">
                        <Choice
                            value={mode}
                            options={modeLabels}
                            onChange={(next) => {
                                setMode(next);
                                setModeState(next);
                            }}
                        />
                    </Row>
                    <p className="text-xs text-gray-500">
                        Kontras teks dijaga otomatis (WCAG AA): warna yang terlalu terang akan digelapkan.
                    </p>
                    <div>
                        <button type="button" onClick={reset} className="control">
                            Kembalikan ke bawaan
                        </button>
                    </div>
                </div>
            </FormPanel>

            <FormPanel title="Pratinjau">
                <div className="flex flex-col gap-3">
                    <p className="text-lg font-semibold">Judul bagian</p>
                    <p className="text-sm">Isi teks aplikasi mengikuti font, ukuran, dan kepadatan yang dipilih.</p>
                    <p className="text-xs text-gray-500">Keterangan kecil berwarna redam.</p>
                    <div className="flex flex-wrap items-center gap-2">
                        <button type="button" className="btn-primary">
                            Aksi utama
                        </button>
                        <button type="button" className="control">
                            Sekunder
                        </button>
                        <span className="hover-tint rounded px-3 py-1.5 text-sm">Hover</span>
                    </div>
                    {swatch && (
                        <div className="flex overflow-hidden rounded border border-line">
                            {Object.entries(swatch).map(([step, color]) => (
                                <div
                                    key={step}
                                    title={`${step} ${color}`}
                                    className="h-6 flex-1"
                                    style={{ background: color }}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </FormPanel>
        </div>
    );
}

import Icon from "@/components/Icon";
import { useEffect, useRef, useState } from "react";

interface Props {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  // Tombol di bawah daftar untuk menambah opsi baru tanpa meninggalkan form.
  createLabel?: string;
  onCreate?: () => void;
  // Pilihan opsional: tombol x mengosongkan nilai (onChange("")); emptyLabel tampil saat kosong.
  clearable?: boolean;
  emptyLabel?: string;
}

// Pilihan dengan kotak cari (mirip select2): ketik untuk menyaring, panah/Enter untuk memilih, Esc untuk menutup.
export default function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = "Cari…",
  className = "min-w-56",
  createLabel,
  onCreate,
  clearable = false,
  emptyLabel = "Pilih…",
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const filtered = options.filter((option) =>
    option.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const choose = (option: string) => {
    onChange(option);
    close();
  };

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("mousedown", onPointerDown);

    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") close();
    else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, filtered.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (filtered[active]) choose(filtered[active]);
    }
  };

  return (
    <div ref={root} className={`relative ${className}`} onKeyDown={onKeyDown}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setActive(Math.max(options.indexOf(value), 0));
          setOpen((current) => !current);
        }}
        className="control w-full justify-between"
      >
        <span className={`truncate ${value ? "" : "text-gray-400"}`}>
          {value || emptyLabel}
        </span>
        <Icon
          name="chevronDown"
          className={`size-4 shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""} ${clearable && value ? "mr-5" : ""}`}
        />
      </button>
      {clearable && value && (
        <button
          type="button"
          aria-label="Kosongkan pilihan"
          onClick={() => {
            onChange("");
            close();
          }}
          className="hover-tint absolute top-1/2 right-8 -translate-y-1/2 rounded p-0.5 text-gray-400"
        >
          <Icon name="x" className="size-3.5" />
        </button>
      )}

      {open && (
        <div className="absolute z-10 mt-1 flex w-full min-w-max flex-col gap-1 rounded-md border border-line bg-surface p-1 shadow-sm">
          <div className="relative">
            <Icon
              name="search"
              className="absolute top-1/2 left-2 size-4 -translate-y-1/2 text-gray-400"
            />
            <input
              autoFocus
              value={query}
              placeholder={placeholder}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              className="w-full rounded border border-line bg-transparent py-1.5 pr-2 pl-8 text-sm outline-none focus:border-teal-600"
            />
          </div>
          <ul ref={list} role="listbox" className="max-h-56 overflow-y-auto">
            {filtered.map((option, index) => (
              <li
                key={option}
                role="option"
                aria-selected={option === value}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(option)}
                className={`cursor-pointer rounded px-3 py-1.5 text-sm ${
                  option === value ? "font-medium text-teal-800" : ""
                } ${index === active ? "bg-teal-100" : ""}`}
              >
                {option}
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-3 py-1.5 text-sm text-gray-500">
                Tidak ditemukan.
              </li>
            )}
          </ul>
          {onCreate && (
            <button
              type="button"
              onClick={() => {
                close();
                onCreate();
              }}
              className="rounded border-t px-3 py-1.5 text-left text-sm font-medium text-teal-800 hover:bg-teal-100"
            >
              + {createLabel ?? "Tambah baru"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

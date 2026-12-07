# Selaras POS

Aplikasi POS dengan akuntansi terintegrasi. Setiap transaksi operasional (persediaan, penjualan, pembelian) otomatis menghasilkan jurnal lewat posting engine.

Dibangun dengan [Laravel for Rust](https://laravel.com/rust/docs), Inertia, React, TypeScript, dan Tailwind.

## Dokumentasi

Dokumentasi lengkap ada di [docs/](docs/README.md), dipisah menurut pembaca:

| Folder | Pembaca | Isi |
|---|---|---|
| [docs/business/](docs/business/) | Pemilik bisnis, akuntan, product owner | Visi, roadmap, aturan akuntansi, modul operasional, laporan |
| [docs/technical/](docs/technical/) | Developer, arsitek | Arsitektur, posting engine, desain database, domain master data |
| [docs/requirements/](docs/requirements/README.md) | Pemilik produk, akuntan, penguji | PRD, FSD, NFR, struktur menu |
| [docs/brand/](docs/brand/README.md) | Pemilik produk, desainer | Nama, positioning, identitas visual |

Titik awal yang disarankan:

- [Visi dan Ruang Lingkup](docs/business/01-visi-dan-ruang-lingkup.md)
- [Roadmap](docs/business/02-roadmap.md)
- [Arsitektur Accounting Core](docs/technical/01-arsitektur-accounting-core.md)
- [Desain Database](docs/technical/03-desain-database.md)
- [PRD](docs/requirements/01-prd-product-requirements.md)

## Status

Tahap awal. Master data persediaan sudah ada: produk multi-SKU, kategori, satuan, gudang, serta pratinjau Saldo Stok (dengan detail pergerakan stok) dan Rekonsiliasi Persediaan. Modul akuntansi, penjualan, dan pembelian mengikuti [roadmap](docs/business/02-roadmap.md).

## Menjalankan

```bash
npm install
npm run build        # build aset frontend
laravel migrate      # atau: cargo run -- migrate
cargo run            # jalankan aplikasi
```

## Perintah Pengembangan

| Perintah | Fungsi |
|---|---|
| `cargo test` | Jalankan test |
| `cargo clippy --all-targets` | Lint Rust |
| `cargo fmt` | Format Rust |
| `npm run types:check` | Typecheck frontend |
| `npm run check` | Lint dan format frontend |

Panduan framework: [dokumentasi Laravel for Rust](https://laravel.com/rust/docs), mulai dari [panduan instalasi](https://laravel.com/rust/docs/installation).

## Lisensi

Berlisensi [MIT](LICENSE.md).

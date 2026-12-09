import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const page = readFileSync(new URL('pages/DesignSystem.tsx', root), 'utf8');

// Tidak bisa didemokan langsung (butuh data server) atau sudah tampil lewat komponen lain; alasan wajib ditulis.
const exempt: Record<string, string> = {
    MasterCrud: 'butuh data server; halaman CRUD penuh',
    CategoryPicker: 'POST ke server saat tambah; diwakili panel kategori statis',
    NumberInput: 'tampil lewat Field type="number"',
    PhoneInput: 'tampil lewat Field type="tel"',
    Toaster: 'dipasang di layout; bagian Toast memicunya',
    PasswordInput: 'tampil lewat Field type="password"',
};

test('setiap komponen di components/ dicontohkan di halaman Desain Sistem', () => {
    const components = readdirSync(new URL('components/', root))
        .filter((file) => file.endsWith('.tsx'))
        .map((file) => file.replace('.tsx', ''));

    const missing = components.filter((name) => !(name in exempt) && !page.includes(`@/components/${name}'`));

    assert.deepEqual(missing, [], `Tambahkan contoh di pages/DesignSystem.tsx untuk: ${missing.join(', ')}`);
});

test('setiap Section terdaftar di daftar isi (groups)', () => {
    const toc = page.match(/const groups = \[([\s\S]*?)\n\];/)?.[1] ?? '';
    const titles = [...page.matchAll(/<Section\s+title="([^"]+)"/g)].map((match) => match[1]);

    const unlisted = titles.filter((title) => !toc.includes(`'${title}'`));

    assert.ok(titles.length > 0);
    assert.deepEqual(unlisted, [], `Daftarkan di array groups: ${unlisted.join(', ')}`);
});

import { customers } from '../customers/data';

// Data contoh untuk pratinjau, dipakai bersama oleh halaman master data Penjualan.
export const customerNames = customers.map((c) => c.name);
export const salesReps = ['Andi Pratama', 'Rina Wulandari', 'Dedi Kurniawan'];
export const priceLists = ['Harga Eceran', 'Harga Reseller', 'Harga Grosir'];
export const customerGroups = ['Umum', 'Reseller', 'Grosir', 'Korporat'];

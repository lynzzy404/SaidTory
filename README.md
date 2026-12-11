# SaidTory

SaidTory adalah aplikasi web untuk simulasi pengelolaan inventori dan aktivitas dagang. Aplikasi mencakup data barang, supplier, dan customer; transaksi pembelian dan penjualan; pengaturan harga jual; serta dashboard dan laporan stok.

> **Catatan:** Aplikasi ini berjalan di browser dan menggunakan data demo. Data aplikasi dan sesi pengguna disimpan di `localStorage` browser; belum ada backend atau autentikasi produksi.

## Fitur

- Dashboard ringkasan stok dan aktivitas.
- Master barang, supplier, dan customer.
- Transaksi pembelian yang menambah stok dan transaksi penjualan yang mengurangi stok.
- Pengaturan harga jual oleh role manajer penjualan.
- Laporan pembelian, penjualan, dan stok.
- Hak akses halaman berdasarkan role demo.
- Tampilan responsif untuk desktop dan perangkat mobile.

## Teknologi

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- Vitest

## Persyaratan

Pasang Node.js dan npm di komputer sebelum menjalankan aplikasi.

## Menjalankan secara lokal

Clone repository dari GitHub, lalu jalankan perintah berikut dari folder repository:

```bash
npm ci
npm run dev
```

Buka alamat lokal yang ditampilkan Vite di terminal (biasanya `http://localhost:5173`).

## Akun demo

Gunakan salah satu username berikut dengan kata sandi `123`:

| Username | Role |
| --- | --- |
| `pembelian` | Bagian Pembelian |
| `penjualan` | Bagian Penjualan |
| `manajer` | Manajer Penjualan |

Akun ini hanya untuk simulasi lokal. Jangan gunakan kredensial demo sebagai autentikasi untuk aplikasi produksi.

## Perintah

| Perintah | Keterangan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Vite. |
| `npm test` | Menjalankan test sekali menggunakan Vitest. |
| `npm run build` | Memeriksa TypeScript dan membuat build produksi di `dist/`. |
| `npm run preview` | Menjalankan preview lokal dari build produksi. |

## Struktur proyek

```text
src/
├── components/   # Halaman dan komponen antarmuka
├── context/      # State aplikasi dan penyimpanan browser
├── data/         # Data awal/demo
├── types/        # Tipe data TypeScript
└── utils/        # Aturan inventori, hak akses, dan utilitas
```

## Berkontribusi

1. Buat branch untuk perubahan yang dikerjakan.
2. Jalankan `npm test` dan `npm run build`.
3. Ajukan perubahan melalui Pull Request di GitHub dengan ringkasan perubahan dan hasil pengujian.

# Ventorie — Inventory Management Admin Dashboard

Design spec (design.md) dari file Figma.

- **Sumber:** `tokens.json` (export Tokens Studio for Figma, Single file) — sumber akurat untuk warna & tipografi — dan `Ventorie_-_Inventory_Management_Admin_Dashboard.pdf` (export Figma) untuk layout & ukuran
- **Halaman:** 1 frame dashboard
- **Ukuran frame:** 1440 × 1287 pt
- **Produk:** Ventorie, dashboard admin untuk manajemen inventory (toko fashion)
- **Pengguna di desain:** Abram Workman — Super Admin

> Catatan pengukuran: warna dan tipografi di bawah ini diambil langsung dari `tokens.json`, jadi nilainya sama persis dengan yang ada di file Figma. Ukuran layout diukur dari PDF. Yang ditandai "estimasi" berarti diperkirakan dari tampilan, karena tidak bisa diukur pasti dari PDF. Nilai warna dari PDF yang gw ukur sebelumnya semuanya cocok dengan token — jadi pengukuran kemarin sudah benar, dan file ini mengoreksi sisanya.

---

## 1. Struktur Layout

Layout 3 kolom di atas background abu-abu muda.

| Area | Posisi (pt) | Lebar | Keterangan |
| --- | --- | --- | --- |
| Sidebar | x 0–192, full height | 192 | Hitam, navigasi utama |
| Konten utama | x 215–1110 | ~895 | Kartu-kartu dashboard |
| Right rail | x 1131–1415 | 284 | Traffic Source + Recent Activity |
| Padding konten | kiri 23 dari sidebar | — | Jarak sidebar ke kartu pertama |
| Gap antar kartu | ~21 | — | Konsisten horizontal & vertikal |

Urutan konten utama dari atas ke bawah:

1. Header (judul + search + profil)
2. 4 kartu KPI
3. Profit by Category + Order Summary (sejajar)
4. Stock Level + Upcoming Restock (sejajar)
5. Tabel Product (full width)

---

## 2. Warna

Semua warna di bawah ini adalah token resmi dari file Figma (nama token + hex dari `tokens.json`).

### Palette utama

| Token | Hex | Dipakai untuk |
| --- | --- | --- |
| Black | `#080804` | Sidebar, teks utama, segmen donut 40%, badge "Sufficient", tooltip chart |
| Primary | `#e4f468` | Logo, avatar, kartu promo, progress bar, aksen utama |
| Primary Dark | `#bfcf3f` | Garis chart Order Summary, ikon logo |
| Primary Bold | `#8d9e07` | Varian lime paling gelap |
| Primary Light | `#f1f9b3` | Segmen donut Men's Clothing (20%), fill chart |
| Primary Subtle | `#f7fcd2` | Segmen donut Footwear (10%), background pill "Available" & tren naik |
| Grey-10 | `#2d2d2d` | Background item navigasi aktif |
| Grey-20 | `#a6a6a5` | Teks sekunder ("from last week", "Last week: 26%") |
| Grey-30 | `#e3e3e3` | Garis pemisah, track progress bar, segmen donut Children's Clothing (5%) |
| Grey-40 | `#f3f3f2` | Background halaman |
| White | `#ffffff` | Background semua kartu & input |

### Warna status & tren

| Token | Hex | Dipakai untuk |
| --- | --- | --- |
| Red | `#fb3b3b` | Tren turun, teks "Out of Stock", dot notifikasi, sparkline turun |
| Red Subtle | `#fff2f2` | Background pill tren turun & "Out of Stock" |
| Yellow | `#fbb708` | Sparkline Aliexpress (datar) |
| Yellow Subtle | `#fffcea` | Background pill "Low" |

---

## 3. Tipografi

**Font family: Figtree** (satu-satunya font di file, sesuai token `fontFamilies.figtree`).

Weights yang dipakai: Regular 400, Medium 500, SemiBold 600, Bold 700.

### Skala ukuran

Ukuran font yang tersedia di token: 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32 px. Line-height: 100%, 110%, 120%, 130%, 140%. Letter-spacing: 0%, 1%, 8%.

### Text styles (dari token, nilai sudah di-resolve)

| Style | Weight | Size | Line-height | Letter-spacing | Case |
| --- | --- | --- | --- | --- | --- |
| Display 1 | SemiBold 600 | 32 px | 110% | 0% | — |
| Display 2 | SemiBold 600 | 28 px | 110% | 0% | — |
| Display 3 | SemiBold 600 | 26 px | 110% | 1% | — |
| Display 4 | SemiBold 600 | 24 px | 110% | 0% | — |
| Title 1 | SemiBold 600 ⚠️ | 22 px | 120% | 0% | — |
| Title 1 Bold | Bold 700 | 22 px | 120% | 0% | — |
| Title 2 Bold | Bold 700 | 20 px | 120% | 0% | — |
| Title 3 SemiBold | SemiBold 600 | 18 px | 120% | 0% | — |
| Title 4 SemiBold | SemiBold 600 | 16 px | 120% | 0% | — |
| Title 4 Bold | Bold 700 | 16 px | 120% | 0% | — |
| Button SemiBold | SemiBold 600 | 14 px | 100% | 0% | — |
| Button Small Regular | Regular 400 | 12 px | 100% | 0% | — |
| Caption Medium | Medium 500 | 10 px | 130% | 8% | UPPERCASE |
| Lead SemiBold | SemiBold 600 | 18 px | 120% | 0% | — |
| Body Regular | Regular 400 | 16 px | 130% | 0% | — |
| Body Bold | Bold 700 | 16 px | 130% | 0% | — |
| Small Regular | Regular 400 | 14 px | 120% | 0% | — |
| Small SemiBold | Medium 500 ⚠️ | 14 px | 140% | 0% | — |
| xSmall Regular | Regular 400 | 12 px | 130% | 0% | — |
| xSmall Medium | Medium 500 | 12 px | 130% | 0% | — |
| xSmall SemiBold | SemiBold 600 | 12 px | 130% | 0% | — |
| xxSmall Regular | Regular 400 | 10 px | 130% | 0% | — |
| xxSmall SemiBold | SemiBold 600 | 10 px | 130% | 0% | — |
| xxxSmall Regular | Regular 400 | 8 px | 130% | 1% | — |
| xxxSmall Medium | Medium 500 | 8 px | 130% | 0% | — |

### Pemakaian di dashboard (perkiraan, dipetakan dari tampilan)

| Elemen | Style yang dipakai |
| --- | --- |
| Judul halaman "Dashboard" | Display 2 — SemiBold 28 px |
| Angka besar KPI (4,892, dst.) | Display 3 — SemiBold 26 px |
| Judul kartu (Profit by Category, dst.) | Title 4 — SemiBold/Bold 16 px |
| Label & isi tabel | Small Regular 14 px / Body Regular 16 px |
| Teks kecil ("from last week", "Last week: 26%") | xSmall / xxSmall, Grey-20 |

### ⚠️ Dua kejanggalan penamaan di token (perlu dicek di Figma)

1. Style bernama **"Title 1 - Medium 22px"** tapi weight-nya mengarah ke `figtree-0` = **SemiBold (600)**, bukan Medium (500).
2. Style bernama **"Small - SemiBold 14px"** tapi weight-nya mengarah ke `figtree-3` = **Medium (500)**, bukan SemiBold (600).

Nama dan weight aslinya tertukar di dua style ini. Kalau mau dirapikan, benerin namanya atau weight-nya di Figma, terus export ulang JSON-nya.

---

## 4. Komponen

### 4.1 Sidebar (Black `#080804`)

- **Logo:** ikon kubus Primary Dark + teks "Ventorie" putih.
- **DISCOVER:** Dashboard (aktif, background Grey-10 `#2d2d2d`, ikon grid), Stores.
- **INVENTORY:** Products, Category, Supliers *(tertulis begitu di desain)*, Billing, Orders, Delivery, Report.
- **SETTINGS:** Settings, Help, Logout.
- **Kartu promo (bawah sidebar):** background Primary `#e4f468`, ikon gembok, judul "Secure Data Access", teks "Top-tier security measures to keep your data safe and accessible anytime, anywhere.", tombol putih "Try Pro for Free".

### 4.2 Header

- Judul "Dashboard" di kiri.
- Search input putih (303 × 46 pt, sudut membulat) dengan placeholder "Search item, order, etc".
- Profil kanan: avatar Primary, nama "Abram Workman", peran "Super Admin", ikon chevron, ikon lonceng dengan dot Red `#fb3b3b`.

### 4.3 Kartu KPI (4 kartu, masing-masing ~207 × 106 pt)

| Kartu | Angka | Tren vs minggu lalu |
| --- | --- | --- |
| Total Products | 4,892 | +6.53% (naik, hijau) |
| Available Stock | 2,137 | −6.24% (turun, merah) |
| Low Stock | 1,952 | +1.53% (naik, hijau) |
| Out of Stock | 803 | −1.95% (turun, merah) |

Tiap kartu punya label kecil "from last week" (Grey-20) dan ikon "..." (more) di kanan atas. Pill tren naik memakai background Primary Subtle, pill tren turun memakai Red Subtle.

### 4.4 Profit by Category (488 × 280 pt)

- Donut chart 5 segmen + dropdown "This Year".
- Total Annual Profit: **$1,000,000**.
- Legenda (warna sesuai token):
  - Women's Clothing (40%) — $400,000 — Black
  - Accessories (25%) — $250,000 — Primary
  - Men's Clothing (20%) — $200,000 — Primary Light
  - Footwear (10%) — $100,000 — Primary Subtle
  - Children's Clothing (5%) — $50,000 — Grey-30

### 4.5 Order Summary (386 × 280 pt)

- Area chart 7 hari (Sun–Sat), sumbu Y $0–$2K, dropdown "This Week".
- Total Profit: **$8,870**.
- Garis Primary Dark `#bfcf3f` dengan fill gradien nuansa Primary Light → Primary Subtle.
- Tooltip hitam di hari Kamis: "Oct 8, 2028 — $1,674".

### 4.6 Traffic Source (right rail, 284 × 565 pt)

| Source | Share | Minggu lalu | Sparkline |
| --- | --- | --- | --- |
| Amazon | 27% | 26% | Naik, Primary |
| Ebay | 23% | 25% | Turun, Red |
| Aliexpress | 18% | 18% | Datar, Yellow |
| Etsy | 10% | 8% | Naik, Primary |
| Walmart | 8% | 11% | Turun, Red |

### 4.7 Stock Level (386 × 305 pt)

- Dropdown kategori: "Fashion".
- Total Stock: **225 / 370**.
- Stock Status: badge Black **"Sufficient"**.
- Progress bar (Primary di atas track Grey-30) per produk:
  - Silk Blend Summer Dress — 75 of 110 remaining
  - High-Waist Denim Jeans — 50 of 80 remaining
  - Women's Wool Cardigan — 40 of 80 remaining
  - Kids' Graphic Sweatshirt — 60 of 100 remaining

### 4.8 Upcoming Restock (488 × 305 pt)

- Link "View All (38)" di kanan atas.
- Baris: thumbnail "IMG" + nama produk + jumlah + tanggal:

| Produk | Qty | Tanggal |
| --- | --- | --- |
| Waterproof Ankle Boots | 50 Pcs | April 25, 2029 |
| Vegan Leather Tote Bag | 40 Pcs | April 30, 2029 |
| Men's Running Sneakers | 30 Pcs | May 5, 2029 |
| Luxury Watch Collection | 20 Pcs | May 10, 2029 |
| Men's Leather Wallet | 60 Pcs | May 15, 2029 |

### 4.9 Tabel Product (895 × 376 pt)

- Toolbar: judul "Product", search "Search product, etc", "Sort by: Best Seller", "All Categories".
- Kolom: checkbox | Image | Product ID | Product Name | Price | Qty | Status | Action (ikon edit & hapus).

| ID | Produk | Harga | Qty | Status |
| --- | --- | --- | --- | --- |
| F101 | Silk Blend Summer Dress | $120 | 75 | Available (pill Primary Subtle) |
| F102 | Vegan Leather Tote Bag | $85 | 20 | Low (pill Yellow Subtle) |
| F103 | High-Waist Denim Jeans | $60 | 50 | Available (pill Primary Subtle) |
| F104 | Waterproof Ankle Boots | $125 | 0 | Out of Stock (pill Red Subtle) |

### 4.10 Recent Activity (right rail, 284 × 545 pt)

Timeline vertikal dengan avatar Primary, dikelompokkan "Today" dan "Yesterday".

**Today**
- Mario — processed a return for a T-Shirt, adjusting the inventory. 3:45 PM
- Emily Chen — updated High-Waist Denim Jeans quantity for sales/returns. 2:30 PM
- John Kramer — added Men's Summer Jacket to inventory for upcoming season. 10:15 AM

**Yesterday**
- Sarah — conducted comprehensive stock take for Women's Clothing, ensuring readiness. 4:00 PM
- Alex Reid — adjusted Vegan Leather Tote Bag pricing for marketing. 11:00 AM

### 4.11 Footer

- "Copyright © 2024 Hostay" + link Privacy Policy, Term and conditions, Contact.
- Ikon sosial: Facebook, X, Instagram, YouTube, LinkedIn.

---

## 5. Gaya Visual (ringkasan)

- **Tema:** terang, bersih, nuansa "lime on black" — sidebar hitam pekat + aksen lime terang di atas background abu-abu muda.
- **Kartu:** putih, sudut membulat (estimasi radius ~16 pt), tanpa border keras, bayangan sangat halus.
- **Sudut membulat:** konsisten di kartu, input, pill, tombol, dan avatar.
- **Pill status:** teks kecil semibold di atas background warna muda (Primary Subtle / Yellow Subtle / Red Subtle).
- **Chart:** garis halus dengan fill gradien pucat; tooltip hitam dengan teks putih.
- **Ikon:** garis tipis (outline), gaya minimalis; gambar produk & avatar masih placeholder ("IMG" / "USR IMG").

---

## 6. Catatan & Batasan

- **Sumber token:** `tokens.json` di folder yang sama dengan file ini. File ini tidak berisi token spacing/sizing/border-radius — yang ke-export dari Figma hanya warna dan tipografi, karena file Ventorie tidak punya variables dan hanya punya color + text styles. Jadi ukuran layout di bagian 1 tetap dari pengukuran PDF.
- Semua angka, tanggal (2028/2029), dan nama di atas adalah **data contoh** dari desain, bukan data nyata.
- Ada typo di navigasi desain: "Supliers" (seharusnya "Suppliers").
- Copyright di footer tertulis "© 2024 Hostay", sementara brand dashboard-nya "Ventorie" — kemungkinan template yang diganti nama.
- Gambar produk dan foto avatar masih placeholder, belum diisi gambar asli.
- Dua style tipografi punya nama yang tidak cocok dengan weight aslinya (lihat bagian 3, "Dua kejanggalan penamaan").

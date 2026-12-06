# Website TK Bustanul Athfal 'Aisyiyah Pacitan

Portal informasi sekolah, pendaftaran peserta didik baru (PPDB) online, dan dashboard manajemen konten untuk **Bustanul Athfal 'Aisyiyah Pacitan** (berdiri sejak 1953).

## Link Live (GitHub Pages)

| Halaman | URL | Keterangan |
| :--- | :--- | :--- |
| **Beranda Publik** | [https://oshsy.github.io/PROJECTS-WEB-TK-PKJ1B/index.html](https://oshsy.github.io/PROJECTS-WEB-TK-PKJ1B/index.html) | Profil sekolah, program, galeri, guru & berita |
| **Portal PPDB Online** | [https://oshsy.github.io/PROJECTS-WEB-TK-PKJ1B/ppdb_form.html](https://oshsy.github.io/PROJECTS-WEB-TK-PKJ1B/ppdb_form.html) | Pendaftaran, transfer BSI/BRI, cek status & kuitansi |
| **Dashboard Admin** | [https://oshsy.github.io/PROJECTS-WEB-TK-PKJ1B/admin.html](https://oshsy.github.io/PROJECTS-WEB-TK-PKJ1B/admin.html) | Kelola konten website & verifikasi pembayaran PPDB |
| **Login Admin** | [https://oshsy.github.io/PROJECTS-WEB-TK-PKJ1B/index.html#login-admin](https://oshsy.github.io/PROJECTS-WEB-TK-PKJ1B/index.html#login-admin) | Gerbang masuk sebelum mengakses `admin.html` |

---

## Struktur Folder & File

```text
PROJECTS-WEB-TK-PKJ1B/
├── index.html                        ◀── Halaman Utama (Beranda Publik)
├── ppdb_form.html                    ◀── Portal Pendaftaran, Pembayaran & Cek Status PPDB
├── admin.html                        ◀── Dashboard Admin (CRUD Konten & Verifikasi PPDB)
├── README.md                         ◀── Dokumentasi Struktur & Panduan Proyek
│
├── [STYLESHEET, SCRIPT & GERBANG AKSES DI ROOT]
│   ├── style.css                     ◀── Stylesheet utama halaman beranda
│   ├── extras.css                    ◀── Stylesheet intro screen, modal & komponen tambahan
│   ├── script.js                     ◀── Logika intro, menu mobile, slider, lightbox & form WA
│   └── admin-access.js               ◀── Gerbang autentikasi sesi login admin (#login-admin)
│
├── assets/
│   ├── css/
│   │   ├── fonts.css                 ◀── Definisi @font-face lokal (offline-ready)
│   │   ├── ppdb_form.css             ◀── Stylesheet khusus halaman ppdb_form.html
│   │   └── admin.css                 ◀── Stylesheet khusus halaman admin.html
│   ├── fonts/                        ◀── File font lokal (Fredoka & Plus Jakarta Sans)
│   └── js/
│       ├── db.js                     ◀── Pusat data (KindergartenDB / localStorage & siap API MySQL)
│       ├── site-render.js            ◀── Render dinamis data db.js ke index.html
│       ├── ppdb_form.js              ◀── Logika kalkulator biaya, kompresi bukti & portal PPDB
│       ├── admin.js                  ◀── Logika CRUD dashboard, live sync & ekspor CSV
│       └── admin-ui.js               ◀── Konversi class ikon (fa-*) menjadi SVG offline
│
└── images/
    ├── logo.png                      ◀── Favicon, intro screen, navbar, footer & kuitansi PPDB
    ├── slide1.jpeg .. slide4.jpeg    ◀── Hero slideshow beranda (slide1 juga fallback berita)
    ├── kepala-sekolah.jpg            ◀── Foto sambutan Kepala Sekolah
    ├── anak-prestasi.png             ◀── Foto bagian rangkaian prestasi
    ├── guru-1.jpg .. guru-12.jpg     ◀── Foto profil Guru & Staf (1 sampai 12)
    └── galeri-1.jpg .. galeri-6.jpg  ◀── Foto dokumentasi Galeri Kegiatan (1 sampai 6)
```

---

## Arsitektur Halaman & Alur Data

### 1. `index.html` (Halaman Utama)
```text
index.html
├── <head> ──▶ assets/css/fonts.css, style.css, extras.css
├── Konten ──▶ Hero Slideshow, Profil & Sambutan, Program, Galeri, Guru, Berita, Kontak
└── <script>
    ├── assets/js/db.js ──────────▶ Memuat data default & sinkronisasi localStorage
    ├── assets/js/site-render.js ─▶ Mengisi profil, berita, galeri & guru ke DOM
    ├── script.js ────────────────▶ Interaksi UI (intro, slider, lightbox, navigasi)
    └── admin-access.js ──────────▶ Membuka modal login saat URL diakses dengan #login-admin
```

### 2. `ppdb_form.html` (Portal PPDB Online)
```text
ppdb_form.html
├── <head> ──▶ assets/css/fonts.css, style.css, extras.css, assets/css/ppdb_form.css
├── Tab 1 (#view-reg) ────▶ Form Pendaftaran Awal, Pilihan DP/Lunas, Rekening BSI & BRI, Upload Bukti
├── Tab 2 (#view-portal) ─▶ Cek Status Live Sync, Form Biodata Anak, Pelunasan & Cetak Kuitansi
└── <script>
    ├── assets/js/db.js ──────────▶ Menyimpan pendaftar baru & membaca pengaturan rekening/biaya
    └── assets/js/ppdb_form.js ───▶ Kompresi foto struk, kalkulator biaya & sinkronisasi status
```

### 3. `admin.html` (Dashboard Admin)
```text
admin.html
├── [1] GERBANG AKSES (<head>)
│   └── admin-access.js
│       ├── Sesi Valid   ──▶ Lanjut muat dashboard admin.html
│       └── Sesi Invalid ──▶ Redirect otomatis ke index.html#login-admin
│
├── [2] ASET, FONT & IKON
│   ├── assets/css/fonts.css ──▶ assets/fonts/ (Fredoka & Plus Jakarta Sans)
│   ├── assets/css/admin.css
│   └── assets/js/admin-ui.js ──▶ Render ikon SVG lokal tanpa ketergantungan CDN
│
├── [3] MENU TAB & MODAL INTERNAL
│   ├── #overview ─────────▶ Ringkasan statistik, toggle Server ON/OFF & PPDB terbaru
│   ├── #profile ──────────▶ Identitas sekolah, Hero, Sambutan Kepsek, Visi-Misi, Kontak & Sosmed
│   ├── #articles ─────────▶ Kelola Berita & Pengumuman (#article-modal)
│   ├── #gallery ──────────▶ Kelola Galeri & Kegiatan (#gallery-modal & #image-lightbox-modal)
│   ├── #teachers ─────────▶ Kelola Guru & Staf (#teacher-modal)
│   ├── #ppdb ─────────────▶ Data Pendaftar PPDB, Cetak, Ekspor CSV & Verifikasi (#ppdb-detail-modal)
│   └── #payment-settings ─▶ Pengaturan Rekening BSI & BRI, WA Panitia, Rincian Biaya & Minimal DP
│
└── [4] ALUR DATA & STATE
    └── assets/js/admin.js ◀──▶ assets/js/db.js (KindergartenDB / localStorage)
                                ├── Perubahan #profile, #articles, #gallery, #teachers ────────▶ index.html
                                └── Perubahan #payment-settings, Server ON/OFF & Status #ppdb ─▶ ppdb_form.html
```

---

## Cara Menjalankan

1. **Online via GitHub Pages:**
   Buka langsung tautan pada tabel **Link Live** di atas. Seluruh font, CSS, dan ikon dimuat mandiri dari folder `assets/` tanpa ketergantungan CDN eksternal (kecuali embed Google Maps dan tautan WhatsApp).
2. **Lokal (VS Code Live Server / HTTP Server):**
   Jalankan melalui **Live Server** atau klik dua kali `index.html`. Gunakan origin yang sama antar-tab agar fitur *Live Sync* antara `ppdb_form.html` dan `admin.html` berjalan real-time.

> **Catatan Penyimpanan & Cache:**
> - Selama berjalan sebagai web statis di GitHub Pages, seluruh data disimpan di `localStorage` browser perangkat masing-masing (satu origin `[https://oshsy.github.io](https://oshsy.github.io)`).
> - Jika melakukan update file `.js` di GitHub, tekan **`Ctrl + F5`** atau naikkan parameter versi pada tag `<script>` (misalnya `?v=4`) agar browser tidak memakai cache lama.

---

## Panduan Kustomisasi Cepat

### Akses Login Admin
* Buka `index.html#login-admin` untuk masuk ke dashboard `admin.html`.
* Klik tombol **Logout** di bagian bawah sidebar `admin.html` untuk keluar dan menghapus sesi.

### Menguji Intro Logo
* Tambahkan `?intro=1` pada URL (`index.html?intro=1`) untuk memunculkan layar intro kapan saja.
* Atau buka Console (`F12`) lalu jalankan `resetIntro()`.
* Klik layar, tombol **Lewati**, atau tekan `Esc` untuk melewati intro.
* Durasi diatur pada konstanta `HOLD` (`1900` ms) dan `SLIDE` (`1100` ms) di `script.js`.

### Mengganti Logo, Slideshow & Galeri
* **Logo:** Timpa `images/logo.png` (PNG transparan rasio 1:1).
* **Hero Slideshow:** Timpa `images/slide1.jpeg` sampai `images/slide4.jpeg`.
* **Galeri Kegiatan:** Timpa `images/galeri-1.jpg` sampai `images/galeri-6.jpg`, atau unggah langsung lewat tab **Galeri & Kegiatan** di `admin.html`.

### Mengganti Data & Foto Guru
* **Via Dashboard Admin (Disarankan):** Buka `admin.html` → tab **Guru & Staf** untuk menambah, mengedit jabatan/pendidikan, atau mengunggah foto baru.
* **Via File Statis:** Simpan foto potret rasio **4:5** (wajah di posisi *center top*) di folder `images/` dengan nama `guru-1.jpg` sampai `guru-12.jpg` sebagai aset default bawaan.

### Mengganti Ikon
* Ikon halaman beranda didefinisikan di sprite SVG bagian atas `index.html` (`<symbol id="i-nama">`) dan dipanggil dengan `<svg class="i"><use href="#i-nama"/></svg>`.
* Ikon dashboard admin dikonversi otomatis ke SVG lokal oleh `assets/js/admin-ui.js`.

### Integrasi Back-End (MySQL / REST API)
* Seluruh baca/tulis data dipusatkan di `assets/js/db.js` (`window.KindergartenDB`).
* Saat API Back-End siap, integrasi cukup dipasang pada `assets/js/db.js` tanpa perlu mengubah struktur HTML maupun logika antarmuka di `index.html`, `ppdb_form.html`, dan `admin.html`.

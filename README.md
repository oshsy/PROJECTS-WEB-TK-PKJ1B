# Website TK Bustanul Athfal 'Aisyiyah Pacitan

Portal informasi sekolah, pendaftaran peserta didik baru (PPDB) online, dan dashboard manajemen konten untuk **Bustanul Athfal 'Aisyiyah Pacitan** (berdiri sejak 1953).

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
│       ├── db.js                     ◀── Pusat data (KindergartenDB / localStorage & API MySQL)
│       ├── site-render.js            ◀── Render dinamis data db.js ke index.html
│       ├── ppdb_form.js              ◀── Logika kalkulator biaya, upload bukti & portal PPDB
│       ├── admin.js                  ◀── Logika CRUD dashboard, live sync & ekspor Excel (.xlsx)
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
    ├── assets/js/db.js ──────────▶ Memuat data awal & sinkronisasi localStorage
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
│   ├── #overview ─────────▶ Ringkasan statistik & daftar pendaftar PPDB terbaru
│   ├── #profile ──────────▶ Identitas sekolah, Sambutan Kepsek, Visi-Misi, Kontak & Sosmed
│   ├── #articles ─────────▶ Kelola Berita & Pengumuman (#article-modal)
│   ├── #gallery ──────────▶ Kelola Galeri & Kegiatan (#gallery-modal & #image-lightbox-modal)
│   ├── #teachers ─────────▶ Kelola Guru & Staf (#teacher-modal)
│   ├── #ppdb ─────────────▶ Data Pendaftar PPDB, Cetak, Ekspor Excel (.xlsx) & Verifikasi (#ppdb-detail-modal)
│   └── #payment-settings ─▶ Pengaturan Rekening BSI & BRI, WA Panitia, Rincian Biaya & Minimal DP
│
└── [4] ALUR DATA & STATE
    └── assets/js/admin.js ◀──▶ assets/js/db.js (KindergartenDB / localStorage)
                                ├── Perubahan #profile, #articles, #gallery, #teachers ────▶ index.html
                                └── Perubahan #payment-settings & Status verifikasi #ppdb ─▶ ppdb_form.html
```

---

## Menjalankan Proyek
1. **Lokal (Disarankan pakai Live Server / HTTP Server lokal):**
   Jalankan melalui VS Code **Live Server** atau server lokal (`http://localhost:...`) agar `index.html`, `ppdb_form.html`, dan `admin.html` berbagi origin `localStorage` yang sama untuk sinkronisasi otomatis antar-tab.
2. **Langsung via File:**
   Buka `index.html` di browser modern (Chrome/Edge/Firefox). Seluruh font, CSS, dan ikon berjalan 100% offline (kecuali embed peta Google Maps dan tautan WhatsApp).

> **Catatan Cache Browser:** Jika melakukan pembaruan file JavaScript di GitHub Pages atau server, tekan **`Ctrl + F5`** atau tambahkan parameter versi pada tag `<script>` (contoh: `assets/js/db.js?v=4`).

---

## Panduan Kustomisasi Cepat

### Akses Login Admin
* Buka `index.html#login-admin` (atau klik tautan akses admin di footer) untuk masuk ke `admin.html`.
* Gunakan tombol **Logout** di bagian bawah sidebar `admin.html` untuk mengakhiri sesi.

### Menguji Intro Logo
* Tambahkan parameter `?intro=1` pada alamat (`index.html?intro=1`) untuk menampilkan ulang layar intro.
* Atau buka Console browser (`F12`) lalu jalankan `resetIntro()`.
* Klik layar, tombol **Lewati**, atau tekan `Esc` untuk melewati animasi intro.
* Durasi diatur melalui variabel `HOLD` (`1900` ms) dan `SLIDE` (`1100` ms) di `script.js`.

### Mengganti Logo, Slideshow & Galeri
* **Logo:** Timpa `images/logo.png` (PNG transparan rasio 1:1).
* **Hero Slideshow:** Ganti file `images/slide1.jpeg` sampai `images/slide4.jpeg`.
* **Galeri Kegiatan:** Ganti file `images/galeri-1.jpg` sampai `images/galeri-6.jpg`, atau unggah langsung melalui tab **Galeri** di `admin.html`.

### Mengganti Data & Foto Guru
* **Via Dashboard Admin (Disarankan):** Masuk ke `admin.html` → tab **Guru & Staf** untuk menambah, mengubah jabatan, pendidikan, kutipan, atau mengunggah foto baru secara langsung.
* **Via File Statis:** Simpan foto potret rasio **4:5** (wajah di posisi *center top*) di folder `images/` dengan nama `guru-1.jpg` sampai `guru-12.jpg` sebagai aset default bawaan.

### Mengganti Ikon
* Ikon halaman publik didefinisikan di sprite SVG bagian atas `index.html` (`<symbol id="i-nama">`) dan dipanggil dengan `<svg class="i"><use href="#i-nama"/></svg>`.
* Ikon dashboard admin dipetakan otomatis oleh `assets/js/admin-ui.js`.

### Integrasi Back-End (MySQL / REST API)
* Seluruh operasi baca/tulis data melewati `window.KindergartenDB` di `assets/js/db.js` dan memicu event `kindergarten_db_updated`.
* Untuk menghubungkan ke server Back-End, cukup atur endpoint API pada `window.BA_BACKEND_API_URL` di `assets/js/db.js` tanpa perlu mengubah file HTML maupun logika UI.

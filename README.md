# Website TK Bustanul Athfal 'Aisyiyah Pacitan

Isi folder:
├── index.html                  ◀── File Utama (Halaman Beranda)
│
├── [FILE TERHUBUNG DI ROOT]
│   ├── ppdb_form.html          ◀── Link tombol "Daftar PPDB" & "LINK PENDAFTARAN"
│   ├── admin.html              ◀── Tujuan redirect login (#login-admin via admin-access.js)
│   ├── style.css               ◀── Stylesheet utama
│   ├── extras.css              ◀── Stylesheet intro screen & komponen tambahan
│   ├── script.js               ◀── Logika intro, menu mobile, slider, lightbox & form WA
│   └── admin-access.js?v=3     ◀── Gerbang login admin (#login-admin)
│
├── assets/
│   ├── css/
│   │   └── fonts.css           ◀── Definisi font lokal
│   ├── fonts/                  ◀── File font lokal (Fredoka & Plus Jakarta Sans)
│   └── js/
│       ├── db.js?v=3           ◀── Pusat penyimpanan data (KindergartenDB / localStorage)
│       └── site-render.js      ◀── Render data dari db.js ke tampilan index.html
│
└── images/
    ├── logo.png                ◀── Favicon, intro screen, navbar & footer
    ├── slide1.jpeg             ◀── Hero slideshow 1 (juga fallback thumbnail pengumuman)
    ├── slide2.jpeg             ◀── Hero slideshow 2
    ├── slide3.jpeg             ◀── Hero slideshow 3
    ├── slide4.jpeg             ◀── Hero slideshow 4
    ├── kepala-sekolah.jpg      ◀── Foto sambutan Kepala Sekolah
    ├── anak-prestasi.png       ◀── Foto bagian rangkaian prestasi
    ├── guru-1.jpg .. guru-12.jpg     ◀── Foto kartu profil Guru & Staf (1 sampai 12)
    └── galeri-1.jpg .. galeri-6.jpg  ◀── Foto grid Galeri Kegiatan (1 sampai 6)

│── admin.html
├── [1] GERBANG AKSES (<head>)
│   └── admin-access.js?v=3
│       ├── Sesi Valid   ──▶ Lanjut muat dashboard admin.html
│       └── Sesi Invalid ──▶ Redirect ke index.html#login-admin
│
├── [2] ASET, FONT & IKON
│   ├── assets/css/fonts.css ──▶ assets/fonts/ (Fredoka & Plus Jakarta Sans)
│   ├── assets/css/admin.css
│   ├── assets/js/admin-ui.js ──▶ Ubah class ikon (fa-*) jadi SVG offline
│   └── images/
│       ├── logo.png (Favicon & fallback gambar)
│       ├── kepala-sekolah.jpg
│       ├── galeri-1.jpg
│       └── guru-1.jpg
│
├── [3] CABANG MENU TAB & MODAL INTERNAL
│   ├── #overview ─────────▶ Ringkasan statistik & tabel PPDB terbaru
│   ├── #profile ──────────▶ Identitas, Hero, Sambutan Kepsek, Visi-Misi, Kontak, Sosmed
│   ├── #articles ─────────▶ Kelola Berita & Pengumuman
│   │   └── #article-modal ──────▶ Form Tambah / Edit Berita
│   ├── #gallery ──────────▶ Kelola Galeri & Kegiatan
│   │   ├── #gallery-modal ──────▶ Form Unggah / Edit Foto
│   │   └── #image-lightbox-modal ▶ Zoom Preview Foto
│   ├── #teachers ─────────▶ Kelola Guru & Staf
│   │   └── #teacher-modal ──────▶ Form Tambah / Edit Guru
│   ├── #ppdb ─────────────▶ Data Pendaftar PPDB, Cetak, Ekspor CSV
│   │   └── #ppdb-detail-modal ──▶ Detail Anak, Cek Bukti DP/Pelunasan & Verifikasi
│   │       └── #image-lightbox-modal ▶ Zoom Foto Bukti Transfer
│   └── #payment-settings ─▶ Rekening BSI & BRI, WA Panitia, Rincian Biaya & DP
│
├── [4] NAVIGASI KELUAR (Link & Tombol)
│   ├── index.html ─────────────▶ Tombol "Lihat Website Utama" & "Buka Website"
│   ├── index.html#login-admin ─▶ Tombol Logout (Footer Sidebar)
│   └── ppdb_form.html ─────────▶ Tombol "Portal PPDB" (Header)
│
└── [5] ALUR DATA & STATE (Front-End Storage / Siap Integrasi Back-End)
    └── assets/js/admin.js ◀──▶ assets/js/db.js?v=3 (KindergartenDB / localStorage)
                                ├── Perubahan #profile, #articles, #gallery, #teachers ────▶ index.html
                                └── Perubahan #payment-settings, Server ON/OFF, Status #ppdb ─▶ ppdb_form.html
                                

## Menjalankan
Buka `index.html` dengan klik dua kali (Chrome/Edge/Firefox). Tidak perlu server atau internet
(kecuali font Nunito dan peta Google Maps).

## Menguji intro logo
- Tambahkan `?intro=1` di alamat: `index.html?intro=1` (selalu tampil).
- Atau buka Console (F12) lalu ketik `resetIntro()`.
- Atau tutup tab lalu buka lagi (sessionStorage kembali kosong).
- Klik layar / tombol "Lewati" / tekan Esc untuk melewati intro.
- Durasi: ubah `HOLD` (lama tampil, 1900 ms) dan `SLIDE` (transisi keluar, 1100 ms; samakan dengan `1s` pada `.intro` di style.css) di `script.js`.

## Mengganti logo
Timpa `images/logo.png` (PNG transparan, rasio hampir persegi). Dipakai di intro, header, dan favicon.

## Foto hero & galeri
Taruh foto di folder `images/` dengan nama persis:
- `hero.jpg`
- `galeri-1.jpg` ... `galeri-6.jpg`
Foto otomatis menggantikan placeholder. Jika file tidak ada, placeholder ikon tetap tampil.

## Mengganti ikon
Semua ikon ada di sprite SVG di bagian atas `index.html` (`<symbol id="i-nama">`).
Pakai di mana saja: `<svg class="i"><use href="#i-nama"/></svg>`.
Untuk ikon baru, salin path SVG dari https://lucide.dev (ukuran 24x24) ke dalam `<symbol>` baru.
Warna ikon diatur di style.css (`.blue .ico`, `.mint .ico`, dst).

## Mengganti data guru dan staf

1. **Letak blok HTML:**
   Buka file `index.html` dan cari bagian bertanda `<!-- SECTION: PROFIL GURU & STAF -->` di dalam `<section id="guru" class="sec">`.

2. **Mengganti nama dan jabatan:**
   Pada setiap kartu `<article class="guru-card">`:
   - Ganti teks pada `<h3 class="guru-nama">[Nama Guru 1]</h3>` dengan nama lengkap guru atau staf.
   - Ganti teks pada `<span class="guru-jabatan">Guru Kelas A</span>` dengan jabatan yang sesuai (contoh: *Guru Kelas A*, *Guru Kelas B*, *Guru Pendamping*, *Staf Tata Usaha*, *Penjaga Sekolah*).
   - Perbarui juga teks atribut `alt` pada `<img>`, misalnya: `alt="Foto Ibu Fulanah, Guru Kelas A"`.

3. **Nama file foto di folder `images/`:**
   Simpan file foto guru di dalam folder `images/` dengan nama berurutan:
   - `guru-1.jpg` (kartu 1)
   - `guru-2.jpg` (kartu 2)
   - `guru-3.jpg` sampai `guru-8.jpg` (dan seterusnya).
   *Catatan:* Jika file foto belum ada atau gagal dimuat, kartu otomatis menampilkan placeholder siluet pengguna dengan warna lembut yang serasi tanpa ikon gambar rusak.

4. **Saran foto:**
   - Gunakan foto berorientasi potret dengan rasio **4:5** (misalnya 400x500 piksel atau 800x1000 piksel).
   - Pastikan wajah berada di **tengah atas** (*center top*) agar tampil proporsional di dalam bingkai lengkung kubah (*arch*).

5. **Menambah atau menghapus kartu:**
   - **Menambah:** Salin satu blok `<article class="guru-card">...</article>` di dalam `<div class="guru-grid">`, lalu sesuaikan nomor foto (misal: `guru-9.jpg`), nama, dan jabatan. Warna border (tosca, oranye, kuning) akan otomatis bergantian secara selang-seling melalui CSS.
   - **Menghapus:** Cukup hapus blok `<article class="guru-card">...</article>` yang tidak diinginkan.


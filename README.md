# E-Portofolio Praktik Pengalaman Lapangan Mandiri (PPL)

Aplikasi web untuk menyusun E-Portofolio Praktik Pengalaman Lapangan Mandiri
Pendidikan Profesi Guru - **Mallarangan, S.Pd** (nama dapat diubah di aplikasi).

Tema warna: **biru - putih - abu**, dengan perpindahan menu yang halus (soft transition).

---

## Menjalankan secara lokal

```bash
npm install
npm start
```

lalu buka **http://localhost:5173**

Server lokal menyimpan data ke folder `data/` (teks, metadata, dan berkas) sehingga
data tetap ada setelah server dijalankan ulang. Folder ini tidak ikut dipublikasikan
ke Netlify.

Alternatif tanpa Node: buka `index.html` langsung di peramban. Pada cara ini aplikasi
memakai penyimpanan lokal peramban (localStorage + IndexedDB).

---

## Struktur Menu

| No. | Menu | Isi |
|-----|------|-----|
| 1 | **Beranda** | Foto utama segi empat yang melayang, motto, visi & misi, timeline PPL, KPI ringkasan |
| 2 | **Profil** | Foto bulat, nama lengkap, WhatsApp (tautan `wa.me`), alamat (tautan Google Maps), LPTK, lokasi PPL, dosen pembimbing lapangan, guru pamong |
| 3 | **Praktik Terbimbing** | Refleksi mata kuliah: 6 aspek analisis (a-f) + lampiran |
| 4 | **Ujian Tengah Semester** | a) RPP terbaik Siklus 1 - b) Video pelaksanaan Siklus 1 |
| 5 | **Ujian Akhir Semester** | a) RPP terbaik Siklus 2-4 - b) Video pelaksanaan siklus terpilih |
| 6 | **Rencana Tindak Lanjut** | Tabel onomastik / substantif / pedagogis / professional + lampiran |
| 7 | **Dokumentasi** | Galeri foto & dokumen dengan lightbox |

Aspek refleksi pada menu **Praktik Terbimbing**:

1. **a.** Analisis produk rancangan/perencanaan pembelajaran
2. **b.** Analisis materi pembelajaran
3. **c.** Analisis media pembelajaran
4. **d.** Analisis video pelaksanaan praktik mengajar mandiri
5. **e.** Analisis kegiatan nonmengajar
6. **f.** Instrumen penilaian beserta analisisnya

---

## Cara memakai

1. **Ganti foto** - foto utama (Beranda) dan foto profil (Profil) sudah terpasang otomatis dari
   folder `assets/img/`. Klik ikon kamera pada salah satunya untuk menggantinya dengan foto lain.
2. **Edit profil** - tombol *Edit Profil* di menu Profil; semua isian tersimpan otomatis.
3. **Isi refleksi** - buka menu *Praktik Terbimbing*, klik judul aspek, ketik analisis.
   Teks tersimpan otomatis saat mengetik dan disinkronkan ke cloud.
4. **Unggah berkas** - seret & letakkan berkas ke kotak upload, atau klik kotak tersebut
   untuk memilih berkas. Ikon **mata** membuka pratinjau, ikon **tong** menghapus.
   * PDF -> pratinjau langsung - Gambar -> pratinjau langsung - Video -> pemutar video
   * DOC/XLS/PPT -> tombol unduh (pratinjau tidak tersedia di peramban)
5. **Rencana Tindak Lanjut** - klik *Tambah Baris*, isi kolom, lampirkan bukti lewat ikon upload.
6. **Dokumentasi** - unggah foto/dokumen, klik foto untuk memperbesar
   (panah kiri/kanan untuk navigasi).
7. **Sinkronkan sekarang** - tombol di bagian bawah sidebar untuk memaksa simpan ke cloud.

---

## Penyimpanan permanen (Netlify Blobs)

Agar teks, dokumen, dan dokumentasi **tidak hilang saat deploy** dan **tampil di semua
perangkat**, aplikasi memakai **Netlify Blobs** melalui fungsi serverless
`netlify/functions/portfolio.mjs` (endpoint `/api/portfolio`).

Cara kerjanya:

- Teks profil, refleksi, RAPL, metadata berkas, dan penanda foto disimpan sebagai
  `portfolio.json` di Netlify Blobs.
- Berkas (PDF, DOC, gambar, video) diunggah per potongan **4 MB** agar aman terhadap
  batas ukuran payload Netlify Functions.
- Foto profil dan foto beranda juga disimpan di cloud.
- Data cloud **berdiri sendiri di luar proses deploy**, jadi deploy ulang tidak
  menghapus data.
- Saat situs dibuka di perangkat/browser lain, data cloud dimuat otomatis.
- Bila cloud tidak tersedia, aplikasi tetap berjalan memakai penyimpanan lokal
  peramban dan menampilkan status **Mode Lokal**.

Status penyimpanan terlihat di bagian bawah sidebar:

| Status | Arti |
|--------|------|
| Hijau - **Tersimpan Permanen** | Terhubung ke cloud; perubahan tersimpan otomatis |
| Abu-abu - **Mode Lokal** | Fungsi cloud tidak aktif; data hanya di perangkat ini |
| Merah - **Sinkron tertunda** | Koneksi bermasalah; data tetap aman di peramban, coba tombol sinkron |

---

## Deploy ke Netlify

> **Penting:** Netlify Drop (tarik-lepas folder) **tidak menjalankan fungsi serverless**,
> sehingga data hanya tersimpan di perangkat masing-masing. Untuk penyimpanan permanen,
> deploy lewat **GitHub** atau **Netlify CLI** agar folder `netlify/functions` ikut terpasang.

### Opsi 1 - GitHub (disarankan)

1. Unggah proyek ini ke repositori GitHub.
2. Di Netlify: **Add new site -> Import an existing project**, pilih repositori tersebut.
3. Netlify membaca `netlify.toml` secara otomatis:
   - Build command: `node build.js`
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`
4. Klik **Deploy**. Netlify menjalankan `npm install` dan build otomatis.
5. Buka situs hasil deploy. Bagian bawah sidebar harus menampilkan
   **Tersimpan Permanen** dengan titik hijau.

### Opsi 2 - Netlify CLI

```bash
npm install -g netlify-cli
netlify login
netlify init
netlify deploy --prod
```

Saat `netlify init` diminta konfigurasi, gunakan build command `node build.js` dan
publish directory `dist` (biasanya sudah terisi dari `netlify.toml`).

### Opsi 3 - Netlify Drop (tanpa fungsi)

```bash
npm run build
```

Tarik folder `dist/` ke Netlify Drop. Situs tampil normal, tetapi status penyimpanan
akan menjadi **Mode Lokal** karena tidak ada fungsi serverless.

### Setelah deploy

- Lakukan satu kali uji: edit profil, unggah satu berkas, lalu buka situs di
  peramban/perangkat lain. Data harus muncul.
- Deploy ulang kapan saja; data di Netlify Blobs tidak terhapus.
- Bila status tetap **Mode Lokal**, periksa tab **Functions** di dashboard Netlify;
  pastikan fungsi `portfolio` berhasil ter-deploy.

---

## Cadangan data

Tombol **Export** (unduhan) di sidebar menghasilkan satu berkas `.json` berisi seluruh
data **termasuk berkas video/gambar**. Tombol **Import** memulihkan data dari berkas
tersebut. Gunakan cadangan ini sebagai pengaman tambahan sebelum perubahan besar.

---

## Catatan penting

- **Keamanan:** situs ini tidak memakai login. Siapa pun yang memiliki tautan dapat
  mengubah isi portofolio. Jangan sebarkan tautan edit kepada orang yang tidak
  berkepentingan.
- **Berkas besar:** unggahan video dipecah otomatis per 4 MB. Sebaiknya kompres video
  terlebih dahulu (misalnya ke 480p/720p) agar cepat dan hemat kuota. Batas penyimpanan
  mengikuti paket Netlify yang dipakai.
- **Data lokal vs cloud:** bila cloud aktif, data cloud menjadi sumber utama saat
  perangkat baru membuka situs. Perubahan yang dibuat saat offline akan dikirim saat
  koneksi kembali (tombol sinkron).
- Jangan mengunggah folder `data/` (data uji lokal) ke Netlify. Folder itu tidak
  disalin oleh `build.js`.

---

## Struktur berkas

```
index.html                        Halaman utama (7 halaman/menu)
netlify.toml                      Konfigurasi build & fungsi Netlify
build.js                          Menyalin situs statis ke dist/
netlify/functions/portfolio.mjs   API penyimpanan Netlify Blobs (/api/portfolio)
server.js                         Server lokal + API penyimpanan data/
assets/css/style.css              Tema biru-putih-abu, animasi & responsif
assets/js/app.js                  Router, upload, pratinjau, RAPL, galeri, sinkronisasi
assets/js/cloud.js                Klien API cloud (unggah/unduh per potongan)
assets/js/db.js                   Penyimpanan berkas lokal (IndexedDB)
assets/img/                       Foto utama, foto profil, placeholder, favicon
data/                             Data lokal saat menjalankan npm start (tidak dipublikasikan)
```

---

## Dukungan peramban

Chrome, Edge, Firefox, Safari versi terbaru (desktop & seluler).
Resolusi minimal 360 px untuk tampilan seluler.

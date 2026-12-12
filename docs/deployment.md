# Deployment

## Ringkasan

Aplikasi adalah situs statis murni. Tidak ada server aplikasi, database, environment variable, atau langkah build. Semua path aset relatif sehingga dapat berjalan di root domain maupun subpath GitHub Pages.

## Menjalankan Lokal

Dari root proyek:

```powershell
npm run serve
```

Atau:

```powershell
npx --yes http-server . -c-1
```

Buka alamat yang ditampilkan, biasanya `http://127.0.0.1:8080/`.

Pastikan menggunakan HTTP, bukan `file://`, karena `index.html` memuat `js/app.js` sebagai ES Module dan modul saling mengimpor.

Pemeriksaan sintaks:

```powershell
npm run check
```

## GitHub Pages

1. Commit seluruh file proyek, termasuk `index.html`, `assets/`, `css/`, dan `js/`.
2. Push ke branch `main`.
3. Buka repository GitHub > Settings > Pages.
4. Pada Build and deployment, pilih Deploy from a branch.
5. Pilih branch `main` dan folder `/ (root)`.
6. Simpan dan tunggu proses publikasi.
7. Buka URL yang diberikan GitHub.

Tidak diperlukan konfigurasi URL rewrite. Router memakai hash (`#/dashboard`), sehingga server selalu meminta `index.html` dan route ditangani di browser.

## Hosting Statis Lain

Aplikasi dapat diunggah ke Netlify, Vercel, Cloudflare Pages, Firebase Hosting, atau web server statis apa pun.

Yang perlu dipastikan:

- File disajikan dengan MIME type yang benar:
  - `.html` → `text/html`
  - `.js` → `text/javascript`
  - `.css` → `text/css`
  - `.svg` → `image/svg+xml`
- Root situs mengarah ke `index.html`.
- Path relatif tidak diubah.
- Kompresi dan cache boleh diaktifkan, tetapi lakukan cache busting bila mengubah aset.

## Checklist Rilis

- [ ] `npm run check` lulus.
- [ ] Landing, setup, dan dashboard dapat dibuka.
- [ ] Semua chapter dan mini-game dapat dimuat.
- [ ] Satu misi quiz dapat diselesaikan sampai layar hasil.
- [ ] Final Boss terbuka setelah Chapter 6 selesai.
- [ ] Data dapat diekspor, diimpor, dan direset.
- [ ] Layout 390 px tidak memiliki overflow horizontal.
- [ ] Skip link memfokuskan konten utama tanpa berpindah rute.
- [ ] Tidak ada error JavaScript di console selain pesan autoplay audio yang wajar.
- [ ] Favicon dan font dimuat.
- [ ] URL produksi diuji setelah cache dibersihkan.

## Troubleshooting

### Halaman kosong atau hanya splash

Penyebab umum:

- Dibuka melalui `file://`.
- Server tidak menyajikan `.js` dengan MIME type JavaScript.
- Path `js/app.js` salah.
- Cache lama menyimpan modul versi sebelumnya.

Gunakan static server, hard refresh, atau buka di jendela privat.

### Font tidak tampil

Google Fonts memerlukan koneksi internet. Jika lingkungan harus offline, unduh font dan ubah `@font-face` di `css/tokens.css` agar memakai file lokal.

### Progres tidak tersimpan

- Pastikan browser mengizinkan localStorage.
- Mode privat atau kebijakan enterprise dapat memblokir penyimpanan.
- Aplikasi menampilkan peringatan bila storage tidak tersedia.
- Gunakan ekspor cadangan secara berkala.

### Audio tidak berbunyi

- Browser memblokir audio sebelum interaksi pengguna.
- Aktifkan SFX atau musik di Pengaturan setelah melakukan interaksi pertama.
- Periksa volume perangkat dan tab browser.

### Route 404 setelah refresh

Gunakan hash route, misalnya `#/dashboard`, bukan path tanpa hash. Hash tidak dikirim ke server sehingga tidak memerlukan rewrite rule.

## Rollback

Karena tidak ada database atau migrasi server, rollback cukup dengan mengembalikan file statis ke versi sebelumnya. Save pengguna tetap kompatibel selama `SAVE_VERSION` tidak berubah. Bila struktur save berubah, tambahkan migrasi di storage manager sebelum menaikkan versi.

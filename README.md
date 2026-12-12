# Accounting Adventure: The Last Financial Report

Game edukasi akuntansi berbasis browser untuk siswa SMA kelas XII. Pemain menyelesaikan enam chapter jurnal penyesuaian, tujuh mini-game, dan Final Boss untuk menyelamatkan laporan keuangan FINOVA.

Aplikasi ini sepenuhnya berjalan di browser: tanpa backend, tanpa framework frontend, tanpa proses build, dan siap dipublikasikan sebagai situs statis.

## Fitur

- Enam chapter dengan misi quiz, mini-game, progres, dan unlock berurutan.
- Tujuh mini-game: Journal Puzzle, Inventory Detective, Depreciation Tycoon, Adjustment Rush, Accounting Detective, Stock Opname Rush, dan Battle Arena.
- Final Boss bertahap melawan GLITCH.
- 100+ soal pilihan ganda, numerik, dan penyusunan jurnal.
- Learning Center dengan materi, rumus, pola jurnal, dan contoh dari materi sumber.
- Sistem XP, koin, level, achievement, daily quest, streak, koleksi kosmetik, dan leaderboard lokal.
- Simpan otomatis di localStorage, ekspor/impor cadangan, dan reset data.
- Tema visual responsif, keyboard-friendly, fokus terlihat, `prefers-reduced-motion`, dan pengumuman ARIA.
- Audio disintesis dengan Web Audio API; tidak ada file audio eksternal dan tidak ada autoplay paksa.

## Menjalankan Secara Lokal

Tidak ada instalasi dependensi atau build step.

```powershell
npm run check
npm run serve
```

`npm run serve` memakai `http-server` melalui `npx` dan membuka browser. Alternatif tanpa membuka browser:

```powershell
npx --yes http-server . -c-1
```

Buka `http://127.0.0.1:8080/`. Jangan membuka `index.html` langsung melalui `file://` karena ES Modules memerlukan HTTP.

## Pemeriksaan

```powershell
npm run check
```

Perintah tersebut memeriksa sintaks seluruh file JavaScript. Pemeriksaan akhir proyek: 62/62 file lolos.

Smoke test browser yang disarankan setelah perubahan besar:

1. Buat profil dan pastikan redirect ke dashboard.
2. Buka semua chapter, mini-game, Learning Center, koleksi, peringkat, profil, dan pengaturan.
3. Selesaikan satu misi quiz, uji retry dan kembali.
4. Uji mini-game dan Final Boss setelah chapter 6 selesai.
5. Uji lebar layar 360–390 px dan keyboard-only.
6. Uji ekspor, impor, dan reset data di Pengaturan.

## Struktur Proyek

```text
index.html                    Entry point
assets/favicon.svg            Favicon
css/
  main.css                    Aggregator stylesheet
  tokens.css                  Reset, variabel, aksesibilitas dasar
  layout.css                  Header, page shell, container
  components.css              Komponen UI bersama
  pages.css                   Gaya halaman non-game
  games.css                   Gaya seluruh mini-game
js/
  app.js                      Bootstrap, route, guard, header
  config.js                   Konfigurasi game dan ekonomi XP
  router.js                   Hash router dan cleanup halaman
  core/                       State, storage, scoring, progression, audio
  data/                       Chapter, misi, soal, materi, achievement, quest
  components/                 Header, quiz, journal builder, result, dialog
  games/                      Tujuh mini-game dan Final Boss
  pages/                      Halaman aplikasi dan play orchestrator
scripts/check-syntax.js       Pemeriksaan sintaks
docs/                         Dokumentasi desain, konten, dan deployment
```

## Rute

| Rute | Halaman |
| --- | --- |
| `#/` | Landing |
| `#/setup` | Pembuatan profil |
| `#/dashboard` | Dashboard |
| `#/world-map` | Peta chapter |
| `#/chapter/:id` | Detail chapter 1–6 |
| `#/mission/:id` | Misi quiz atau game |
| `#/game/:gameId` | Mini-game bebas |
| `#/boss` | Final Boss |
| `#/mini-games` | Daftar mini-game |
| `#/learning` | Learning Center |
| `#/learning/:topic` | Materi tertentu |
| `#/collection` | Koleksi dan toko kosmetik |
| `#/leaderboard` | Peringkat lokal |
| `#/profile` | Profil pemain |
| `#/settings` | Pengaturan dan backup |

Pemain tanpa profil yang membuka rute privat akan diarahkan ke `#/setup`. Pemain yang sudah punya profil akan diarahkan dari `#/setup` ke `#/dashboard`.

## Data dan Privasi

- Save: `accounting-adventure:save`
- Leaderboard: `accounting-adventure:leaderboard`
- Tidak ada akun, server, analytics, atau pengiriman data.
- Semua progres tersimpan di browser perangkat.
- Hapus data situs di browser atau gunakan reset di Pengaturan untuk memulai ulang.
- Menu Pengaturan menyediakan ekspor dan impor cadangan JSON.

## Konten Akuntansi

Materi utama disusun dari deck `Jurnal Penyesuaian Akuntansi` oleh Olawaty Nababan, termasuk contoh perlengkapan, penyusutan, beban belum dibayar, beban dibayar di muka, pendapatan masih harus diterima, pendapatan diterima di muka, koreksi pencatatan, Ikhtisar Laba/Rugi, dan HPP.

Contoh angka kunci:

- Perlengkapan terpakai: `Rp1.700.000`
- Penyusutan peralatan: `Rp2.000.000`
- Beban sewa Mei–Desember: `Rp12.000.000`
- Sisa sewa dibayar di muka: `Rp6.000.000`
- Pendapatan sewa Agustus–Desember: `Rp10.000.000`
- HPP: `Rp36.000.000`
- Pembelian bersih: `Rp43.500.000`

Catatan validasi guru tersedia di `docs/accounting-content.md`. Sumber memuat beberapa salah tulis nominal seperti `Rp1.500.00` dan `Rp10.000.0`; aplikasi memakai nilai yang konsisten dengan perhitungan.

## Deployment GitHub Pages

1. Publikasikan repository.
2. Buka Settings > Pages.
3. Pilih Deploy from a branch, branch `main`, folder `/ (root)`.
4. Buka URL GitHub Pages; hash routing tidak memerlukan konfigurasi rewrite.

Detail ada di `docs/deployment.md`.

## Materi Sumber

- Deck: `Jurnal Penyesuaian Akuntansi` oleh Olawaty Nababan.
- Video pembelajaran: https://youtu.be/o1d06slikGM

## Lisensi

MIT. Lihat `LICENSE`.

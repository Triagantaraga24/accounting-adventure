# Game Design

## Ringkasan

Accounting Adventure adalah game edukasi naratif berbasis akuntansi untuk siswa SMA kelas XII. Pemain berperan sebagai akuntan muda di FINOVA dan menyusun jurnal penyesuaian untuk menyelamatkan laporan keuangan terakhir.

Target sesi: 20–40 menit untuk alur utama, dengan latihan bebas dan Learning Center sebagai pendamping.

## Pillar Desain

1. **Belajar sambil memutuskan.** Setiap soal menguji satu keputusan akuntansi yang jelas: akun, nominal, arah debit/kredit, atau keseimbangan jurnal.
2. **Kesalahan adalah umpan balik.** Jawaban salah tidak menghukum dengan waktu tunggu; pemain melihat jawaban benar, alasan, dan dapat mengulang.
3. **Progres terasa konkret.** XP, koin, level, achievement, chapter unlock, koleksi, dan streak memberi tujuan jangka pendek dan panjang.
4. **Aksesibel sejak awal.** Navigasi keyboard, fokus terlihat, kontras, teks yang dapat diperbesar, dan pengurangan animasi.
5. **Lokal dan aman.** Tidak ada backend, akun, atau pengiriman data. Progres tetap di perangkat.

## Loop Inti

1. Pilih chapter dari peta.
2. Baca konteks misi dan mulai quiz atau mini-game.
3. Jawab pertanyaan; untuk jurnal, susun sisi debit dan kredit.
4. Terima skor, XP, koin, achievement, dan unlock.
5. Selesaikan seluruh misi chapter untuk membuka chapter berikutnya.
6. Selesaikan Chapter 6 untuk membuka Final Boss.
7. Kalahkan GLITCH untuk menuntaskan cerita.

## Struktur Chapter

| Chapter | Lokasi | Fokus | Mini-game |
| --- | --- | --- | --- |
| 1 | Accounting Academy | Pengantar jurnal penyesuaian | Journal Puzzle |
| 2 | Inventory Warehouse | Penyesuaian perlengkapan | Inventory Detective |
| 3 | Asset Management Tower | Penyusutan harta tetap | Depreciation Tycoon |
| 4 | Revenue District | Beban dan pendapatan yang disesuaikan | Adjustment Rush |
| 5 | Detective Investigation Office | Koreksi kesalahan pencatatan | Accounting Detective |
| 6 | Financial Crisis HQ | Persediaan, Ikhtisar Laba/Rugi, HPP | Stock Opname Rush |
| Boss | The Last Financial Report | Campuran seluruh topik | Final Boss |

## Jenis Soal

- **Pilihan ganda** — satu jawaban benar, umpan balik langsung.
- **Numerik** — input rupiah dengan parsing format Indonesia.
- **Jurnal** — menyusun baris debit dan kredit, divalidasi sebagai multiset akun dan nominal.

Jurnal dinilai benar bila:

- sisi debit dan kredit terisi;
- total debit sama dengan total kredit dan lebih dari nol;
- multiset akun dan nominal pada kedua sisi sama dengan kunci.

## Penilaian dan Kelulusan

- Ambang lulus default: **70%** akurasi.
- Skor percent dihitung dari jumlah jawaban benar dibagi total soal.
- Mini-game `Battle Arena` dan `Final Boss` memakai `meta.victory` sebagai penentu lulus.
- XP misi dan game hanya memberi selisih dari rekor terbaik untuk mencegah farming berulang.
- Level ditentukan dari total XP; kenaikan level memberi bonus koin.
- Chapter selesai bila seluruh misi di chapter tersebut lulus.
- Final Boss terbuka setelah Chapter 6 selesai.

## Ekonomi Reward

Nilai utama dapat diubah di `js/config.js`:

- XP jawaban benar, kalkulasi benar, jurnal sempurna, misi, boss, quest, dan achievement.
- Koin per misi, misi sempurna, dan boss.
- Pengali XP/koin dan skala waktu per difficulty.
- Ambang lulus dan bonus.
- Daftar level dan gelar.

Reward chapter, item, achievement, dan quest didefinisikan di `js/data/`.

## Mini-game

- **Journal Puzzle** — menyusun jurnal dari daftar akun dan nominal.
- **Inventory Detective** — membuka bukti, menghitung perlengkapan terpakai, menyusun jurnal.
- **Depreciation Tycoon** — memilih aset, menghitung penyusutan, menyusun jurnal.
- **Adjustment Rush** — menjawab cepat dengan timer dan combo.
- **Accounting Detective** — memeriksa berkas, menemukan kesalahan, memilih koreksi.
- **Stock Opname Rush** — mencocokkan persediaan dengan metode Ikhtisar Laba/Rugi atau HPP.
- **Battle Arena** — duel HP melawan GLITCH; jawaban benar menyerang, jawaban salah mengurangi HP pemain.
- **Final Boss** — delapan tahap campuran dengan pola battle dan pertanyaan bernominal.

Kontrak modul game:

```js
export const meta = { id, title, description, topics, difficulty, victory? };

export function mount(container, options) {
  return { el, destroy() {} };
}
```

`options` berisi `difficulty`, `topics`, `rounds`, `onComplete`, dan `onExit`.

## Progres dan Retensi

- Daily quest, streak, achievement, dan leaderboard lokal memberi alasan untuk kembali.
- Koleksi kosmetik memberi tujuan belanja koin tanpa memengaruhi hasil belajar.
- Review jawaban tersedia pada layar hasil.
- Replay aman dan tetap dapat memberi reward bila rekor meningkat.

## Aksesibilitas

- Skip link memfokuskan konten utama tanpa mengubah hash route.
- Fokus terlihat pada kontrol interaktif.
- Status penting diumumkan melalui live region.
- Animasi mengikuti `prefers-reduced-motion`.
- Layout tidak memiliki overflow horizontal pada lebar 390 px berdasarkan smoke test.
- Semua alur utama dapat dicapai dengan keyboard.

## Batasan Desain

- Leaderboard hanya lokal, bukan kompetisi online.
- Tidak ada sinkronisasi antarperangkat selain ekspor/impor manual.
- Audio memerlukan interaksi pengguna sesuai kebijakan autoplay browser.
- Konten soal dirancang untuk pembelajaran, bukan sertifikasi akuntansi profesional.

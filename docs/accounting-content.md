# Konten Akuntansi dan Validasi

## Sumber

Materi disusun dari deck `Jurnal Penyesuaian Akuntansi` oleh Olawaty Nababan (21 slide) dan video pembelajaran yang dirujuk pada slide pertama:

https://youtu.be/o1d06slikGM

File sumber tersedia di root proyek sebagai `Jurnal Penyesuaian Akuntansi.pptx`.

## Cakupan Materi

1. Pengertian dan tujuan jurnal penyesuaian.
2. Penyesuaian perlengkapan.
3. Penyesuaian harta tetap: peralatan, kendaraan, mesin.
4. Beban yang belum dibayar.
5. Beban dibayar di muka dengan dua pendekatan pencatatan.
6. Pendapatan yang masih harus diterima.
7. Pendapatan diterima di muka.
8. Koreksi kesalahan pencatatan.
9. Persediaan barang dagang metode Ikhtisar Laba/Rugi.
10. Persediaan barang dagang metode Harga Pokok Penjualan.

## Contoh dan Angka Kunci

### Perlengkapan

Data sumber:

- Perlengkapan pada neraca saldo: Rp2.500.000
- Sisa perlengkapan akhir: Rp800.000

Perhitungan:

```text
Perlengkapan terpakai = 2.500.000 - 800.000 = Rp1.700.000
```

Jurnal:

```text
Debit  Beban Perlengkapan   Rp1.700.000
Kredit Perlengkapan        Rp1.700.000
```

### Penyusutan Peralatan

Data sumber:

- Nilai peralatan: Rp20.000.000
- Penyusutan: 10% per tahun

Perhitungan:

```text
Beban penyusutan = 20.000.000 x 10% = Rp2.000.000
```

Jurnal:

```text
Debit  Beban Penyusutan Peralatan      Rp2.000.000
Kredit Akumulasi Penyusutan Peralatan  Rp2.000.000
```

Catatan: persentase dan jumlah bulan harus diterapkan proporsional bila periode tidak genap satu tahun.

### Beban yang Belum Dibayar

Contoh sumber:

```text
Gaji karyawan belum dibayar Rp400.000
```

Jurnal:

```text
Debit  Beban Gaji   Rp400.000
Kredit Utang Gaji   Rp400.000
```

Pola umum:

```text
Debit  Beban ...
Kredit Utang ...
```

### Beban Dibayar di Muka

Data sumber:

- Sewa dibayar di muka: Rp18.000.000
- Dibayar 1 Mei 2026 untuk masa sewa satu tahun
- Periode sampai 31 Desember 2026: Mei–Desember = 8 bulan

Perhitungan:

```text
Beban sewa = 18.000.000 x 8/12 = Rp12.000.000
Sisa sewa dibayar di muka = 18.000.000 - 12.000.000 = Rp6.000.000
```

Pendekatan pencatatan harta:

```text
Debit  Beban Sewa             Rp12.000.000
Kredit Sewa Dibayar di Muka   Rp12.000.000
```

Pendekatan pencatatan beban memiliki arah jurnal yang berbeda untuk bagian yang belum terpakai.

### Pendapatan Masih Harus Diterima

Data sumber:

- Jasa konsultasi selesai 28 Desember 2026
- Nilai jasa: Rp3.500.000
- Pembayaran diterima Januari 2027

Karena pekerjaan sudah selesai pada periode berjalan, pendapatan diakui tahun ini:

```text
Debit  Piutang Pendapatan Jasa   Rp3.500.000
Kredit Pendapatan Jasa           Rp3.500.000
```

### Pendapatan Diterima di Muka

Data sumber:

- Sewa diterima di muka: Rp24.000.000
- Diterima 1 Agustus 2026 untuk masa sewa satu tahun
- Periode sampai 31 Desember 2026: Agustus–Desember = 5 bulan

Perhitungan:

```text
Pendapatan sewa = 24.000.000 x 5/12 = Rp10.000.000
Sisa kewajiban = 24.000.000 - 10.000.000 = Rp14.000.000
```

Jurnal:

```text
Debit  Sewa Diterima di Muka   Rp10.000.000
Kredit Pendapatan Sewa         Rp10.000.000
```

### Koreksi Kesalahan Pencatatan

Contoh sumber:

```text
Jurnal salah:
Debit  Beban Peralatan   Rp1.200.000
Kredit Peralatan         Rp1.200.000

Jurnal seharusnya:
Debit  Beban Perlengkapan   Rp1.200.000
Kredit Perlengkapan         Rp1.200.000
```

Jurnal koreksi membalik akun yang salah dan mencatat akun yang benar, dengan total debit dan kredit tetap seimbang.

### Ikhtisar Laba/Rugi

Data sumber:

- Persediaan awal: Rp15.000.000
- Persediaan akhir hasil stock opname: Rp22.500.000

Dua jurnal:

```text
1. Debit  Ikhtisar Laba/Rugi              Rp15.000.000
   Kredit Persediaan Barang Dagangan Awal Rp15.000.000

2. Debit  Persediaan Barang Dagangan Akhir Rp22.500.000
   Kredit Ikhtisar Laba/Rugi                Rp22.500.000
```

### Metode HPP

Data sumber:

- Persediaan awal: Rp15.000.000
- Pembelian: Rp45.000.000
- Beban angkut pembelian: Rp1.500.000
- Retur pembelian dan pengurangan harga: Rp2.000.000
- Potongan pembelian: Rp1.000.000
- Persediaan akhir: Rp22.500.000

Perhitungan:

```text
Pembelian bersih = 45.000.000 + 1.500.000 - 2.000.000 - 1.000.000
                 = Rp43.500.000

HPP = 15.000.000 + 45.000.000 + 1.500.000 - 2.000.000 - 1.000.000 - 22.500.000
    = Rp36.000.000
```

Jurnal gabungan:

```text
Debit  Harga Pokok Penjualan             Rp36.000.000
Debit  Persediaan Barang Dagangan Akhir  Rp22.500.000
Debit  Retur Pembelian                    Rp2.000.000
Debit  Potongan Pembelian                 Rp1.000.000
Kredit Persediaan Barang Dagangan Awal   Rp15.000.000
Kredit Pembelian                         Rp45.000.000
Kredit Beban Angkut Pembelian             Rp1.500.000
```

Total debit dan kredit sama-sama Rp61.500.000.

## Catatan Validasi Guru

Beberapa nominal pada slide sumber memiliki salah tulis atau format tidak konsisten:

- `Rp1.500.00` pada slide HPP; aplikasi memakai `Rp1.500.000`.
- `Rp10.000.0` pada slide pendapatan diterima di muka; aplikasi memakai `Rp10.000.000`.
- Perhitungan 8 bulan (Mei–Desember) dan 5 bulan (Agustus–Desember) adalah asumsi kalender yang konsisten dengan tanggal pada soal.
- Akun Harga Pokok Penjualan ditambahkan sebagai akun penyeimbang pada jurnal gabungan metode HPP sesuai standar metode tersebut.
- Nama akun jasa konsultasi disesuaikan dengan konteks soal; konsepnya mengikuti pola piutang pendapatan.

Semua catatan di atas sebaiknya ditinjau guru akuntansi sebelum digunakan sebagai penilaian formal.

## Pemetaan ke Aplikasi

- Materi: `js/data/learning-materials.js`
- Bank soal: `js/data/questions.js`
- Misi dan chapter: `js/data/missions.js`, `js/data/chapters.js`
- Validasi jawaban: `js/core/scoring-system.js`
- Mini-game: `js/games/`

// Learning Center content for adjusting entries, aligned with the accounting
// material brief. Items marked as development are generated practice derived
// logically from the source examples.
export const TOPICS = {
  intro: { id: 'intro', label: 'Pengantar Jurnal Penyesuaian', chapter: 1 },
  perlengkapan: { id: 'perlengkapan', label: 'Penyesuaian Perlengkapan', chapter: 2 },
  penyusutan: { id: 'penyusutan', label: 'Penyusutan Harta Tetap', chapter: 3 },
  'beban-belum-dibayar': { id: 'beban-belum-dibayar', label: 'Beban yang Belum Dibayar', chapter: 4 },
  'beban-dibayar-di-muka': { id: 'beban-dibayar-di-muka', label: 'Beban Dibayar di Muka', chapter: 4 },
  'pendapatan-masih-diterima': { id: 'pendapatan-masih-diterima', label: 'Pendapatan Masih Harus Diterima', chapter: 4 },
  'pendapatan-diterima-di-muka': { id: 'pendapatan-diterima-di-muka', label: 'Pendapatan Diterima di Muka', chapter: 4 },
  koreksi: { id: 'koreksi', label: 'Koreksi Kesalahan Pencatatan', chapter: 5 },
  'ikhtisar-laba-rugi': { id: 'ikhtisar-laba-rugi', label: 'Persediaan: Ikhtisar Laba/Rugi', chapter: 6 },
  hpp: { id: 'hpp', label: 'Persediaan: Metode HPP', chapter: 6 },
};

export const MATERIALS = {
  intro: {
    id: 'intro',
    title: 'Pengantar Jurnal Penyesuaian',
    chapter: 1,
    objectives: [
      'Memahami tujuan jurnal penyesuaian.',
      'Memahami pentingnya penyesuaian akhir periode.',
      'Mengidentifikasi kondisi yang memerlukan penyesuaian.',
    ],
    sections: [
      { type: 'p', text: 'Jurnal penyesuaian adalah catatan akhir periode akuntansi yang bertujuan menyesuaikan laporan keuangan agar sesuai dengan kondisi yang sebenarnya.' },
      { type: 'p', text: 'Pada akhir periode, sebagian saldo akun belum mencerminkan keadaan nyata. Contohnya perlengkapan yang sudah terpakai, aset yang sudah menyusut, atau beban yang belum dibayar. Jurnal penyesuaian membuat catatan kembali akurat.' },
      { type: 'list', title: 'Kondisi yang memerlukan penyesuaian:', items: [
        'Perlengkapan yang sudah digunakan.',
        'Penyusutan harta tetap (peralatan, kendaraan, mesin).',
        'Beban yang belum dibayar (utang beban).',
        'Beban dibayar di muka.',
        'Pendapatan yang masih harus diterima.',
        'Pendapatan diterima di muka.',
        'Kesalahan pencatatan.',
        'Persediaan barang dagang.',
      ] },
      { type: 'tip', text: 'Kunci jurnal penyesuaian: selalu jaga keseimbangan debit dan kredit, dan pastikan akun yang dipakai sesuai dengan kondisinya.' },
    ],
    keyNotes: [
      'Jurnal penyesuaian dibuat pada akhir periode akuntansi.',
      'Tujuannya agar laporan keuangan sesuai kondisi sebenarnya.',
    ],
    sourceNotes: [],
  },

  perlengkapan: {
    id: 'perlengkapan',
    title: 'Penyesuaian Perlengkapan',
    chapter: 2,
    objectives: [
      'Menghitung perlengkapan yang sudah terpakai.',
      'Menyusun jurnal penyesuaian perlengkapan.',
    ],
    sections: [
      { type: 'p', text: 'Perlengkapan dicatat sebagai aset. Pada akhir periode, sebagian perlengkapan sudah terpakai sehingga harus dipindahkan menjadi beban.' },
      { type: 'formula', label: 'Perlengkapan terpakai', expr: 'Saldo awal perlengkapan − Sisa perlengkapan akhir' },
      { type: 'p', text: 'Pola jurnal berdasarkan sumber: Debit Beban Perlengkapan, Kredit Perlengkapan.' },
      { type: 'journal', title: 'Jurnal penyesuaian perlengkapan', debit: [{ account: 'Beban Perlengkapan', amount: 1700000 }], credit: [{ account: 'Perlengkapan', amount: 1700000 }] },
      { type: 'p', text: 'Contoh: Perlengkapan pada neraca saldo Rp2.500.000. Sisa perlengkapan per 31 Desember 2025 Rp800.000. Perlengkapan terpakai = Rp2.500.000 − Rp800.000 = Rp1.700.000.' },
    ],
    keyNotes: [
      'Perlengkapan terpakai menjadi beban periode berjalan.',
      'Sisa perlengkapan tetap tercatat sebagai aset.',
    ],
    sourceNotes: [],
  },

  penyusutan: {
    id: 'penyusutan',
    title: 'Penyesuaian Harta Tetap (Penyusutan)',
    chapter: 3,
    objectives: [
      'Memahami penyusutan harta tetap.',
      'Menghitung beban penyusutan.',
      'Menyusun jurnal penyusutan.',
    ],
    sections: [
      { type: 'p', text: 'Harta tetap seperti peralatan, kendaraan, dan mesin mengalami penurunan nilai seiring pemakaian. Penurunannya dicatat sebagai beban penyusutan dengan akun lawan berupa akumulasi penyusutan.' },
      { type: 'list', title: 'Jenis aset:', items: ['Peralatan', 'Kendaraan', 'Mesin'] },
      { type: 'formula', label: 'Beban penyusutan (metode garis lurus)', expr: 'Nilai aset × Persentase penyusutan × (bulan terpakai / 12)' },
      { type: 'journal', title: 'Pola jurnal penyusutan peralatan', debit: [{ account: 'Beban Penyusutan Peralatan', amount: 2000000 }], credit: [{ account: 'Akumulasi Penyusutan Peralatan', amount: 2000000 }] },
      { type: 'journal', title: 'Pola jurnal penyusutan kendaraan', debit: [{ account: 'Beban Penyusutan Kendaraan', amount: 0 }], credit: [{ account: 'Akumulasi Penyusutan Kendaraan', amount: 0 }], note: 'Isi nominal sesuai perhitungan aset kendaraan.' },
      { type: 'journal', title: 'Pola jurnal penyusutan mesin', debit: [{ account: 'Beban Penyusutan Mesin', amount: 0 }], credit: [{ account: 'Akumulasi Penyusutan Mesin', amount: 0 }], note: 'Isi nominal sesuai perhitungan aset mesin.' },
      { type: 'p', text: 'Contoh dari sumber: Nilai peralatan Rp20.000.000, persentase penyusutan 10% per tahun. Untuk satu tahun penuh: Rp20.000.000 × 10% = Rp2.000.000.' },
      { type: 'note', text: 'Jangan menerapkan asumsi satu tahun penuh bila periode berbeda. Hitung proporsional sesuai bulan terpakai.' },
    ],
    keyNotes: [
      'Akumulasi penyusutan adalah akun kontra-aset.',
      'Beban penyusutan mengurangi laba, bukan langsung mengurangi nilai aset di neraca saldo.',
    ],
    sourceNotes: [
      'Nilai beban penyusutan kendaraan/mesin pada pola jurnal diisi sesuai data soal (pengembangan dari pola umum sumber).',
    ],
  },

  'beban-belum-dibayar': {
    id: 'beban-belum-dibayar',
    title: 'Penyesuaian Beban yang Belum Dibayar',
    chapter: 4,
    objectives: [
      'Mengidentifikasi beban yang belum dibayar.',
      'Menyusun jurnal beban yang masih harus dibayar.',
    ],
    sections: [
      { type: 'p', text: 'Beban yang belum dibayar adalah beban yang sudah menjadi kewajiban periode ini tetapi belum dicatat karena belum dibayarkan. Saat penyesuaian, dicatat sebagai beban sekaligus utang.' },
      { type: 'list', title: 'Jenis beban:', items: ['Beban gaji', 'Beban listrik', 'Beban telepon'] },
      { type: 'journal', title: 'Beban gaji belum dibayar', debit: [{ account: 'Beban Gaji', amount: 400000 }], credit: [{ account: 'Utang Gaji', amount: 400000 }] },
      { type: 'journal', title: 'Pola beban listrik belum dibayar', debit: [{ account: 'Beban Listrik', amount: 0 }], credit: [{ account: 'Utang Listrik', amount: 0 }] },
      { type: 'journal', title: 'Pola beban telepon belum dibayar', debit: [{ account: 'Beban Telepon', amount: 0 }], credit: [{ account: 'Utang Telepon', amount: 0 }] },
      { type: 'p', text: 'Contoh: Gaji karyawan yang belum dibayar Rp400.000. Debit Beban Gaji Rp400.000, Kredit Utang Gaji Rp400.000.' },
    ],
    keyNotes: [
      'Beban bertambah (debit), utang bertambah (kredit).',
      'Pola umum: Debit Beban ..., Kredit Utang ...',
    ],
    sourceNotes: [],
  },

  'beban-dibayar-di-muka': {
    id: 'beban-dibayar-di-muka',
    title: 'Penyesuaian Beban Dibayar di Muka',
    chapter: 4,
    objectives: [
      'Membedakan pencatatan harta dan pencatatan beban.',
      'Menghitung bagian beban yang sudah terpakai.',
      'Menyusun jurnal sesuai pendekatan pencatatan.',
    ],
    sections: [
      { type: 'p', text: 'Beban dibayar di muka adalah pembayaran di awal untuk manfaat yang belum seluruhnya dinikmati. Ada dua pendekatan pencatatan saat transaksi terjadi: dicatat sebagai harta (aset) atau dicatat sebagai beban.' },
      { type: 'p', text: 'A. Jika saat transaksi dicatat sebagai HARTA (mis. Sewa Dibayar di Muka), maka penyesuaian mengakui bagian yang sudah menjadi beban.' },
      { type: 'journal', title: 'Pencatatan harta — Sewa', debit: [{ account: 'Beban Sewa', amount: 0 }], credit: [{ account: 'Sewa Dibayar di Muka', amount: 0 }] },
      { type: 'journal', title: 'Pencatatan harta — Iklan', debit: [{ account: 'Beban Iklan', amount: 0 }], credit: [{ account: 'Iklan Dibayar di Muka', amount: 0 }] },
      { type: 'journal', title: 'Pencatatan harta — Asuransi', debit: [{ account: 'Beban Asuransi', amount: 0 }], credit: [{ account: 'Asuransi Dibayar di Muka', amount: 0 }] },
      { type: 'p', text: 'B. Jika saat transaksi dicatat sebagai BEBAN, maka penyesuaian mengakui bagian yang belum terpakai sebagai harta.' },
      { type: 'journal', title: 'Pencatatan beban — Sewa', debit: [{ account: 'Sewa Dibayar di Muka', amount: 0 }], credit: [{ account: 'Beban Sewa', amount: 0 }] },
      { type: 'journal', title: 'Pencatatan beban — Iklan', debit: [{ account: 'Iklan Dibayar di Muka', amount: 0 }], credit: [{ account: 'Beban Iklan', amount: 0 }] },
      { type: 'journal', title: 'Pencatatan beban — Asuransi', debit: [{ account: 'Asuransi Dibayar di Muka', amount: 0 }], credit: [{ account: 'Beban Asuransi', amount: 0 }] },
      { type: 'formula', label: 'Bagian terpakai', expr: 'Total dibayar × (bulan terpakai / total bulan masa manfaat)' },
      { type: 'p', text: 'Contoh sumber: Sewa dibayar di muka Rp18.000.000 dibayar 1 Mei 2026 untuk satu tahun. Sampai 31 Desember 2026, masa berjalan dihitung Mei–Desember = 8 bulan. Bagian yang menjadi beban = Rp18.000.000 × 8/12 = Rp12.000.000.' },
      { type: 'note', text: 'Asumsi: masa manfaat dihitung per bulan kalender dari Mei sampai Desember (8 bulan).' },
    ],
    keyNotes: [
      'Pendekatan pencatatan harus konsisten dengan jurnal saat transaksi.',
      'Jika tercatat sebagai harta: beban bertambah, harta berkurang.',
      'Jika tercatat sebagai beban: harta bertambah, beban berkurang.',
    ],
    sourceNotes: [
      'Perhitungan 8 bulan (Mei–Desember) merupakan asumsi yang ditampilkan pada soal sebagai pengembangan dari contoh sumber.',
    ],
  },

  'pendapatan-masih-diterima': {
    id: 'pendapatan-masih-diterima',
    title: 'Penyesuaian Pendapatan Masih Harus Diterima',
    chapter: 4,
    objectives: [
      'Mengidentifikasi pendapatan yang sudah menjadi hak tetapi belum diterima.',
      'Menyusun jurnal piutang pendapatan.',
    ],
    sections: [
      { type: 'p', text: 'Pendapatan masih harus diterima terjadi ketika pekerjaan/jasa sudah selesai tetapi uangnya belum diterima. Pendapatan sudah diakui, dan timbul piutang.' },
      { type: 'journal', title: 'Pendapatan bunga bank yang masih harus diterima', debit: [{ account: 'Piutang Pendapatan Bunga Bank', amount: 0 }], credit: [{ account: 'Pendapatan Bunga Bank', amount: 0 }] },
      { type: 'p', text: 'Kasus: Perusahaan telah menyelesaikan jasa konsultasi senilai Rp3.500.000 pada 28 Desember 2026, tetapi tagihan baru dibayar klien pada Januari 2027. Karena pekerjaan sudah selesai, pendapatan harus diakui tahun ini.' },
      { type: 'journal', title: 'Jasa konsultasi selesai, belum ditagih', debit: [{ account: 'Piutang Pendapatan Jasa', amount: 3500000 }], credit: [{ account: 'Pendapatan Jasa', amount: 3500000 }], note: 'Nama akun mengikuti konteks soal (pengembangan dari konsep umum sumber).' },
    ],
    keyNotes: [
      'Pola umum: Debit Piutang Pendapatan ..., Kredit Pendapatan ...',
      'Pendapatan diakui saat pekerjaan selesai, bukan saat uang diterima.',
    ],
    sourceNotes: [
      'Jurnal jasa konsultasi memakai nama akun sesuai konteks soal; ditandai sebagai pengembangan dari konsep umum dalam sumber.',
    ],
  },

  'pendapatan-diterima-di-muka': {
    id: 'pendapatan-diterima-di-muka',
    title: 'Penyesuaian Pendapatan Diterima di Muka',
    chapter: 4,
    objectives: [
      'Memahami pendapatan diterima di muka.',
      'Menghitung bagian yang sudah menjadi pendapatan.',
      'Menyusun jurnal penyesuaiannya.',
    ],
    sections: [
      { type: 'p', text: 'Pendapatan diterima di muka terjadi ketika uang sudah diterima tetapi manfaatnya belum seluruhnya diberikan. Bagian yang sudah menjadi hak perusahaan diakui sebagai pendapatan; sisanya tetap utang.' },
      { type: 'list', title: 'Jenis kasus dalam sumber:', items: ['Sewa gedung', 'Sewa kostum', 'Parkir', 'Sewa mobil'] },
      { type: 'formula', label: 'Bagian yang sudah menjadi pendapatan', expr: 'Total diterima × (bulan berjalan / total bulan masa manfaat)' },
      { type: 'p', text: 'Contoh sumber: Sewa diterima di muka Rp24.000.000 diterima 1 Agustus 2026 untuk masa sewa gedung satu tahun. Sampai 31 Desember 2026 berjalan 5 bulan (Agustus–Desember). Bagian pendapatan = Rp24.000.000 × 5/12 = Rp10.000.000.' },
      { type: 'journal', title: 'Sewa diterima di muka yang sudah menjadi pendapatan', debit: [{ account: 'Sewa Diterima di Muka', amount: 10000000 }], credit: [{ account: 'Pendapatan Sewa', amount: 10000000 }] },
    ],
    keyNotes: [
      'Pola: Debit [Pendapatan Diterima di Muka], Kredit [Pendapatan ...].',
      'Sisa yang belum menjadi hak perusahaan tetap menjadi utang.',
    ],
    sourceNotes: [
      'Sumber menampilkan penulisan nominal Rp10.000.0 pada bagian contoh; di sini digunakan Rp10.000.000 yang konsisten dengan perhitungan 5/12 × Rp24.000.000. Mohon ditinjau guru.',
    ],
  },

  koreksi: {
    id: 'koreksi',
    title: 'Koreksi Kesalahan Pencatatan',
    chapter: 5,
    objectives: [
      'Menemukan kesalahan pencatatan.',
      'Mengidentifikasi akun yang tidak tepat.',
      'Menyusun jurnal koreksi.',
    ],
    sections: [
      { type: 'p', text: 'Kesalahan pencatatan terjadi ketika akun atau nominal yang dicatat tidak sesuai transaksi sebenarnya. Jurnal koreksi dibuat untuk membetulkannya tanpa mengubah transaksi aslinya.' },
      { type: 'p', text: 'Fokus contoh sumber: kesalahan mencatat perlengkapan sebagai peralatan.' },
      { type: 'journal', title: 'Jurnal yang salah', debit: [{ account: 'Beban Peralatan', amount: 1200000 }], credit: [{ account: 'Peralatan', amount: 1200000 }] },
      { type: 'journal', title: 'Jurnal seharusnya', debit: [{ account: 'Beban Perlengkapan', amount: 1200000 }], credit: [{ account: 'Perlengkapan', amount: 1200000 }] },
      { type: 'p', text: 'Jurnal koreksi membalik kesalahan lalu mencatat yang benar. Salah satu bentuknya:' },
      { type: 'journal', title: 'Jurnal koreksi (membalik & membetulkan)', debit: [{ account: 'Beban Perlengkapan', amount: 1200000 }, { account: 'Peralatan', amount: 1200000 }], credit: [{ account: 'Beban Peralatan', amount: 1200000 }, { account: 'Perlengkapan', amount: 1200000 }] },
    ],
    keyNotes: [
      'Perhatikan perbedaan akun yang mirip: Peralatan vs Perlengkapan.',
      'Jurnal koreksi harus tetap seimbang.',
    ],
    sourceNotes: [],
  },

  'ikhtisar-laba-rugi': {
    id: 'ikhtisar-laba-rugi',
    title: 'Penyesuaian Persediaan — Metode Ikhtisar Laba/Rugi',
    chapter: 6,
    objectives: [
      'Memahami penyesuaian persediaan metode Ikhtisar Laba/Rugi.',
      'Menyusun dua jurnal penyesuaian persediaan.',
    ],
    sections: [
      { type: 'p', text: 'Pada metode Ikhtisar Laba/Rugi, persediaan awal ditutup dan persediaan akhir dicatat melalui akun Ikhtisar Laba/Rugi. Terdapat dua jurnal.' },
      { type: 'journal', title: '1. Menutup persediaan awal', debit: [{ account: 'Ikhtisar Laba/Rugi', amount: 15000000 }], credit: [{ account: 'Persediaan Barang Dagangan Awal', amount: 15000000 }] },
      { type: 'journal', title: '2. Mencatat persediaan akhir', debit: [{ account: 'Persediaan Barang Dagangan Akhir', amount: 22500000 }], credit: [{ account: 'Ikhtisar Laba/Rugi', amount: 22500000 }] },
      { type: 'p', text: 'Data contoh sumber: persediaan awal Rp15.000.000, persediaan akhir hasil stock opname Rp22.500.000.' },
    ],
    keyNotes: [
      'Metode ini memakai dua jurnal terpisah.',
      'Persediaan awal di kredit, persediaan akhir di debit.',
    ],
    sourceNotes: [
      'Sumber memuat penulisan Rp1.500.00 pada salah satu contoh; nilai yang dipakai di sini mengikuti data konsisten (Rp1.500.000). Mohon ditinjau guru.',
    ],
  },

  hpp: {
    id: 'hpp',
    title: 'Penyesuaian Persediaan — Metode Harga Pokok Penjualan (HPP)',
    chapter: 6,
    objectives: [
      'Menghitung Harga Pokok Penjualan.',
      'Menyusun satu jurnal penyesuaian gabungan metode HPP.',
    ],
    sections: [
      { type: 'formula', label: 'Harga Pokok Penjualan', expr: 'Persediaan awal + Pembelian + Beban angkut pembelian − Retur pembelian − Potongan pembelian − Persediaan akhir' },
      { type: 'p', text: 'Data contoh sumber (neraca saldo 31 Desember 2026): Persediaan barang dagang Rp15.000.000; Pembelian Rp45.000.000; Beban angkut pembelian Rp1.500.000; Retur pembelian dan pengurangan harga Rp2.000.000; Potongan pembelian Rp1.000.000; Persediaan akhir hasil stock opname Rp22.500.000.' },
      { type: 'formula', label: 'Perhitungan HPP', expr: '15.000.000 + 45.000.000 + 1.500.000 − 2.000.000 − 1.000.000 − 22.500.000 = Rp36.000.000' },
      { type: 'p', text: 'Metode HPP mencatat penyesuaian dalam satu jurnal gabungan. Akun Harga Pokok Penjualan menjadi akun penyeimbang.' },
      { type: 'journal', title: 'Jurnal penyesuaian metode HPP', debit: [
        { account: 'Harga Pokok Penjualan', amount: 36000000 },
        { account: 'Persediaan Barang Dagangan Akhir', amount: 22500000 },
        { account: 'Retur Pembelian', amount: 2000000 },
        { account: 'Potongan Pembelian', amount: 1000000 },
      ], credit: [
        { account: 'Persediaan Barang Dagangan Awal', amount: 15000000 },
        { account: 'Pembelian', amount: 45000000 },
        { account: 'Beban Angkut Pembelian', amount: 1500000 },
      ] },
      { type: 'note', text: 'Total debit = 36.000.000 + 22.500.000 + 2.000.000 + 1.000.000 = Rp61.500.000. Total kredit = 15.000.000 + 45.000.000 + 1.500.000 = Rp61.500.000. Seimbang.' },
    ],
    keyNotes: [
      'Metode HPP memakai satu jurnal gabungan.',
      'Akun HPP berfungsi menyeimbangkan jurnal.',
      'Beban angkut pembelian menambah HPP; retur & potongan mengurangi HPP.',
    ],
    sourceNotes: [
      'Akun Harga Pokok Penjualan ditambahkan sebagai akun penyeimbang jurnal gabungan (standar metode HPP). Mohon ditinjau guru.',
    ],
  },
};

export function getMaterial(topic) {
  return MATERIALS[topic] || null;
}

export function getTopicLabel(topic) {
  return TOPICS[topic]?.label || topic;
}

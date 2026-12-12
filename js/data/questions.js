// Central accounting question bank.
// Every question carries answer, explanation, hint, difficulty, topic and source metadata.
// contentType: 'source-derived' (from PPT) or 'generated' (developed practice).
// reviewStatus: 'reviewed' or 'pending' (needs teacher review).

function mc(id, topic, difficulty, prompt, options, answerIndex, explanation, opts = {}) {
  return {
    id,
    type: 'multiple-choice',
    topic,
    difficulty,
    prompt,
    options,
    answerIndex,
    explanation,
    hint: opts.hint || '',
    caseData: opts.caseData || null,
    xp: opts.xp || 20,
    sourcePage: opts.sourcePage ?? null,
    sourceTopic: opts.sourceTopic || '',
    contentType: opts.contentType || 'source-derived',
    reviewStatus: opts.reviewStatus || 'reviewed',
    calculationNotes: opts.calculationNotes || '',
  };
}

function num(id, topic, difficulty, prompt, answer, explanation, opts = {}) {
  return {
    id,
    type: 'numeric',
    topic,
    difficulty,
    prompt,
    answer,
    tolerance: opts.tolerance ?? 0,
    unit: opts.unit || 'rupiah',
    explanation,
    hint: opts.hint || '',
    caseData: opts.caseData || null,
    xp: opts.xp || 30,
    sourcePage: opts.sourcePage ?? null,
    sourceTopic: opts.sourceTopic || '',
    contentType: opts.contentType || 'source-derived',
    reviewStatus: opts.reviewStatus || 'reviewed',
    calculationNotes: opts.calculationNotes || '',
  };
}

function jr(id, topic, difficulty, prompt, journal, accounts, explanation, opts = {}) {
  return {
    id,
    type: 'journal',
    topic,
    difficulty,
    prompt,
    journal,
    accounts,
    explanation,
    hint: opts.hint || '',
    caseData: opts.caseData || null,
    xp: opts.xp || 50,
    sourcePage: opts.sourcePage ?? null,
    sourceTopic: opts.sourceTopic || '',
    contentType: opts.contentType || 'source-derived',
    reviewStatus: opts.reviewStatus || 'reviewed',
    calculationNotes: opts.calculationNotes || '',
  };
}

export const QUESTIONS = [
  // ============================ INTRO ============================
  mc('intro-1', 'intro', 'easy',
    'Jurnal penyesuaian adalah catatan akhir periode akuntansi yang bertujuan ...',
    [
      'Menghapus seluruh transaksi yang sudah terjadi',
      'Menyesuaikan laporan keuangan agar sesuai kondisi sebenarnya',
      'Menambah laba perusahaan sebanyak mungkin',
      'Mengganti semua akun aset menjadi beban',
    ], 1,
    'Jurnal penyesuaian bertujuan menyesuaikan saldo akun agar laporan keuangan mencerminkan kondisi sebenarnya pada akhir periode.',
    { hint: 'Fokus pada kata "kondisi sebenarnya".', sourceTopic: 'Pengertian jurnal penyesuaian' }),

  mc('intro-2', 'intro', 'easy',
    'Kapan jurnal penyesuaian umumnya dibuat?',
    ['Setiap kali ada pembelian tunai', 'Pada akhir periode akuntansi', 'Awal perusahaan berdiri', 'Setiap awal bulan tanpa terkecuali'], 1,
    'Jurnal penyesuaian dibuat pada akhir periode akuntansi, sebelum laporan keuangan disusun.',
    { sourceTopic: 'Waktu penyusunan' }),

  mc('intro-3', 'intro', 'easy',
    'Manakah yang TIDAK memerlukan jurnal penyesuaian?',
    [
      'Perlengkapan yang sudah terpakai',
      'Penyusutan peralatan',
      'Pembayaran utang usaha secara tunai yang sudah dicatat benar',
      'Beban gaji yang belum dibayar',
    ], 2,
    'Pembayaran utang tunai yang sudah dicatat dengan benar tidak memerlukan penyesuaian. Penyesuaian diperlukan bila ada kondisi akhir periode yang belum tercatat atau perlu diperbarui.',
    { hint: 'Cari transaksi yang sudah selesai dan tercatat dengan benar.' }),

  mc('intro-4', 'intro', 'easy',
    'Akun kontra-aset yang muncul karena penyusutan harta tetap adalah ...',
    ['Beban Penyusutan', 'Akumulasi Penyusutan', 'Utang Penyusutan', 'Cadangan Kerugian'], 1,
    'Akumulasi penyusutan adalah akun kontra-aset yang mengurangi nilai buku harta tetap. Beban penyusutan adalah akun beban, bukan kontra-aset.',
    { sourceTopic: 'Penyusutan' }),

  mc('intro-5', 'intro', 'easy',
    'Mengapa setiap jurnal penyesuaian harus menjaga keseimbangan debit dan kredit?',
    [
      'Agar terlihat rapi saja',
      'Karena sistem pencatatan berpasangan (double entry) menuntut total debit sama dengan total kredit',
      'Supaya nominalnya lebih besar',
      'Karena aturan pajak mewajibkan angka bulat',
    ], 1,
    'Sistem pencatatan berpasangan mengharuskan setiap transaksi memiliki total debit yang sama dengan total kredit agar persamaan akuntansi tetap seimbang.',
    { sourceTopic: 'Keseimbangan jurnal' }),

  mc('intro-6', 'intro', 'medium',
    'Pendapatan diterima di muka termasuk jenis penyesuaian ...',
    ['Accrual (pendapatan masih harus diterima)', 'Deferral (pendapatan diterima di muka)', 'Penyusutan aset', 'Koreksi kesalahan'], 1,
    'Pendapatan diterima di muka adalah deferral: uang sudah diterima tetapi pendapatannya diakui bertahap seiring waktu berjalan.',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Klasifikasi penyesuaian' }),

  mc('intro-7', 'intro', 'medium',
    'Jika jurnal penyesuaian beban yang belum dibayar tidak dibuat, dampaknya pada laporan keuangan adalah ...',
    [
      'Beban tercatat terlalu besar dan laba terlalu kecil',
      'Beban tercatat terlalu kecil, utang kurang, dan laba terlalu besar',
      'Aset bertambah dan laba bertambah',
      'Tidak ada dampak sama sekali',
    ], 1,
    'Tanpa penyesuaian, beban periode ini tidak tercatat sehingga beban terlalu kecil, utang kurang, dan laba menjadi terlalu besar.',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Dampak penyesuaian' }),

  mc('intro-8', 'intro', 'medium',
    'Perusahaan membayar listrik bulan Desember pada Januari tahun berikutnya. Kondisi ini memerlukan penyesuaian karena ...',
    [
      'Listrik sudah dinikmati di bulan Desember tetapi belum dibayar',
      'Listrik belum dinikmati sama sekali',
      'Kas perusahaan habis',
      'Listrik termasuk aset tetap',
    ], 0,
    'Beban listrik sudah menjadi kewajiban periode Desember meskipun pembayarannya baru dilakukan Januari. Ini adalah beban yang belum dibayar.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  num('intro-9', 'intro', 'medium',
    'Perlengkapan pada awal periode Rp2.000.000. Sisa perlengkapan di akhir periode Rp600.000. Berapa perlengkapan yang sudah terpakai?',
    1400000,
    'Perlengkapan terpakai = saldo awal − sisa akhir = Rp2.000.000 − Rp600.000 = Rp1.400.000.',
    { hint: 'Kurangkan sisa dari saldo awal.', contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Perlengkapan (pengantar)' }),

  mc('intro-10', 'intro', 'hard',
    'Manakah pernyataan yang paling tepat tentang jurnal penyesuaian?',
    [
      'Jurnal penyesuaian boleh membuat total debit dan kredit berbeda asal nominalnya realistis',
      'Jurnal penyesuaian selalu menambah kas perusahaan',
      'Jurnal penyesuaian memperbarui saldo agar sesuai kondisi nyata tanpa mengubah keseimbangan debit-kredit',
      'Jurnal penyesuaian hanya dibuat untuk pendapatan',
    ], 2,
    'Jurnal penyesuaian memperbarui saldo akun agar sesuai kondisi nyata, tetap dengan total debit sama dengan total kredit.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  jr('intro-11', 'intro', 'easy',
    'Sebagai latihan pengantar, perlengkapan yang terpakai Rp900.000. Susun jurnal penyesuaiannya.',
    { debit: [{ account: 'Beban Perlengkapan', amount: 900000 }], credit: [{ account: 'Perlengkapan', amount: 900000 }] },
    ['Beban Perlengkapan', 'Perlengkapan', 'Kas', 'Peralatan'],
    'Debit Beban Perlengkapan Rp900.000, Kredit Perlengkapan Rp900.000.',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Latihan pengantar' }),

  jr('intro-12', 'intro', 'easy',
    'Sebagai latihan pengantar, gaji karyawan Rp350.000 belum dibayar. Susun jurnal penyesuaiannya.',
    { debit: [{ account: 'Beban Gaji', amount: 350000 }], credit: [{ account: 'Utang Gaji', amount: 350000 }] },
    ['Beban Gaji', 'Utang Gaji', 'Kas', 'Beban Perlengkapan'],
    'Debit Beban Gaji Rp350.000, Kredit Utang Gaji Rp350.000.',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Latihan pengantar' }),

  jr('intro-13', 'intro', 'medium',
    'Sebagai latihan pengantar, peralatan Rp10.000.000 disusutkan 10% untuk satu tahun. Susun jurnal penyesuaiannya.',
    { debit: [{ account: 'Beban Penyusutan Peralatan', amount: 1000000 }], credit: [{ account: 'Akumulasi Penyusutan Peralatan', amount: 1000000 }] },
    ['Beban Penyusutan Peralatan', 'Akumulasi Penyusutan Peralatan', 'Peralatan', 'Beban Peralatan'],
    'Beban = Rp10.000.000 × 10% = Rp1.000.000. Debit Beban Penyusutan Peralatan, Kredit Akumulasi Penyusutan Peralatan.',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Latihan pengantar' }),

  // ============================ PERLENGKAPAN ============================
  num('perlengkapan-1', 'perlengkapan', 'easy',
    'Perlengkapan pada neraca saldo Rp2.500.000. Sisa perlengkapan per 31 Desember Rp800.000. Berapa perlengkapan yang sudah digunakan?',
    1700000,
    'Perlengkapan digunakan = Rp2.500.000 − Rp800.000 = Rp1.700.000.',
    { hint: 'Perlengkapan terpakai = saldo awal − sisa.', caseData: [{ label: 'Neraca saldo perlengkapan', value: 'Rp2.500.000' }, { label: 'Sisa 31 Desember', value: 'Rp800.000' }], sourceTopic: 'Perlengkapan' }),

  num('perlengkapan-2', 'perlengkapan', 'easy',
    'Saldo perlengkapan awal Rp3.200.000 dan sisa akhir Rp950.000. Hitung beban perlengkapan.',
    2250000,
    'Beban perlengkapan = Rp3.200.000 − Rp950.000 = Rp2.250.000.',
    { hint: 'Beban perlengkapan sama dengan jumlah yang terpakai.', contentType: 'generated', reviewStatus: 'pending' }),

  num('perlengkapan-3', 'perlengkapan', 'medium',
    'Perlengkapan awal Rp4.500.000. Hasil stock opname menyebutkan sisa Rp1.250.000. Berapa nilai yang dipindahkan ke beban?',
    3250000,
    'Nilai beban = Rp4.500.000 − Rp1.250.000 = Rp3.250.000.',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Stock opname perlengkapan' }),

  mc('perlengkapan-4', 'perlengkapan', 'easy',
    'Akun yang tepat untuk jurnal penyesuaian perlengkapan adalah ...',
    ['Debit Perlengkapan, Kredit Beban Perlengkapan', 'Debit Beban Perlengkapan, Kredit Perlengkapan', 'Debit Kas, Kredit Perlengkapan', 'Debit Beban Perlengkapan, Kredit Kas'], 1,
    'Perlengkapan yang terpakai menjadi beban. Maka Debit Beban Perlengkapan dan Kredit Perlengkapan (aset berkurang).',
    { sourceTopic: 'Pola jurnal perlengkapan' }),

  mc('perlengkapan-5', 'perlengkapan', 'easy',
    'Akun "Perlengkapan" termasuk kelompok ...',
    ['Aset', 'Liabilitas', 'Beban', 'Pendapatan'], 0,
    'Perlengkapan merupakan aset (harta) yang akan menjadi beban ketika digunakan.',
    { sourceTopic: 'Klasifikasi akun' }),

  jr('perlengkapan-6', 'perlengkapan', 'medium',
    'Buat jurnal penyesuaian untuk perlengkapan awal Rp2.500.000 dengan sisa akhir Rp800.000.',
    { debit: [{ account: 'Beban Perlengkapan', amount: 1700000 }], credit: [{ account: 'Perlengkapan', amount: 1700000 }] },
    ['Beban Perlengkapan', 'Perlengkapan', 'Kas', 'Peralatan'],
    'Perlengkapan terpakai Rp1.700.000 dicatat sebagai Debit Beban Perlengkapan dan Kredit Perlengkapan.',
    { hint: 'Hitung dulu selisih awal dan sisa.', sourceTopic: 'Perlengkapan' }),

  num('perlengkapan-7', 'perlengkapan', 'easy',
    'Perlengkapan awal Rp1.800.000, sisa akhir Rp400.000. Berapa beban perlengkapan?',
    1400000,
    'Beban perlengkapan = Rp1.800.000 − Rp400.000 = Rp1.400.000.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  num('perlengkapan-8', 'perlengkapan', 'medium',
    'Perlengkapan awal Rp5.000.000. Perlengkapan yang terpakai selama periode Rp1.500.000. Berapa sisa perlengkapan akhir?',
    3500000,
    'Sisa = awal − terpakai = Rp5.000.000 − Rp1.500.000 = Rp3.500.000.',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Perlengkapan (variasi arah)' }),

  mc('perlengkapan-9', 'perlengkapan', 'medium',
    'Dampak jurnal penyesuaian perlengkapan terhadap laporan keuangan adalah ...',
    ['Aset berkurang dan beban bertambah', 'Aset bertambah dan beban bertambah', 'Aset berkurang dan pendapatan bertambah', 'Tidak ada perubahan'], 0,
    'Saat perlengkapan dipakai, aset perlengkapan berkurang dan beban perlengkapan bertambah.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  jr('perlengkapan-10', 'perlengkapan', 'hard',
    'Perlengkapan awal Rp7.200.000, sisa hasil opname Rp2.100.000. Susun jurnal penyesuaiannya.',
    { debit: [{ account: 'Beban Perlengkapan', amount: 5100000 }], credit: [{ account: 'Perlengkapan', amount: 5100000 }] },
    ['Beban Perlengkapan', 'Perlengkapan', 'Beban Peralatan', 'Peralatan'],
    'Terpakai = Rp7.200.000 − Rp2.100.000 = Rp5.100.000. Debit Beban Perlengkapan, Kredit Perlengkapan.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  num('perlengkapan-11', 'perlengkapan', 'medium',
    'Sebuah kantor jasa memiliki perlengkapan awal Rp6.000.000. Sisa per 31 Desember Rp2.400.000. Hitung beban perlengkapan.',
    3600000,
    'Beban = Rp6.000.000 − Rp2.400.000 = Rp3.600.000.',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Konteks kantor jasa' }),

  mc('perlengkapan-12', 'perlengkapan', 'hard',
    'Setelah penyesuaian perlengkapan, saldo akun Perlengkapan yang tersisa di neraca menunjukkan ...',
    ['Nilai perlengkapan yang sudah terpakai', 'Nilai perlengkapan yang masih tersisa (belum terpakai)', 'Total pembelian perlengkapan', 'Nilai penyusutan perlengkapan'], 1,
    'Saldo akun Perlengkapan setelah penyesuaian menunjukkan nilai sisa perlengkapan yang belum terpakai (masih menjadi aset).',
    { contentType: 'generated', reviewStatus: 'pending' }),

  // ============================ PENYUSUTAN ============================
  num('penyusutan-1', 'penyusutan', 'easy',
    'Nilai peralatan Rp20.000.000 dengan penyusutan 10% per tahun. Hitung beban penyusutan untuk satu tahun penuh.',
    2000000,
    'Beban penyusutan = Rp20.000.000 × 10% = Rp2.000.000.',
    { hint: 'Kalikan nilai aset dengan persentase.', caseData: [{ label: 'Nilai peralatan', value: 'Rp20.000.000' }, { label: 'Tarif penyusutan', value: '10% / tahun' }], sourceTopic: 'Penyusutan peralatan' }),

  num('penyusutan-2', 'penyusutan', 'medium',
    'Kendaraan bernilai Rp150.000.000 disusutkan 8% per tahun. Berapa beban penyusutan satu tahun?',
    12000000,
    'Beban = Rp150.000.000 × 8% = Rp12.000.000.',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Penyusutan kendaraan' }),

  num('penyusutan-3', 'penyusutan', 'medium',
    'Mesin Rp80.000.000 disusutkan 12,5% per tahun. Hitung beban penyusutan satu tahun.',
    10000000,
    'Beban = Rp80.000.000 × 12,5% = Rp10.000.000.',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Penyusutan mesin' }),

  num('penyusutan-4', 'penyusutan', 'hard',
    'Peralatan senilai Rp30.000.000 dibeli 1 Oktober 2026, tarif penyusutan 12% per tahun. Hitung beban penyusutan sampai 31 Desember 2026 (3 bulan).',
    900000,
    'Beban = Rp30.000.000 × 12% × 3/12 = Rp3.600.000 × 3/12 = Rp900.000.',
    { hint: 'Gunakan bulan terpakai dibagi 12.', caseData: [{ label: 'Periode', value: '1 Okt – 31 Des 2026 (3 bulan)' }], contentType: 'generated', reviewStatus: 'pending', calculationNotes: 'Proporsi 3/12 dari satu tahun.' }),

  num('penyusutan-5', 'penyusutan', 'medium',
    'Peralatan Rp45.000.000 disusutkan 10% per tahun penuh. Hitung beban penyusutan.',
    4500000,
    'Beban = Rp45.000.000 × 10% = Rp4.500.000.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('penyusutan-6', 'penyusutan', 'easy',
    'Akun yang dikredit saat mencatat penyusutan peralatan adalah ...',
    ['Beban Penyusutan Peralatan', 'Akumulasi Penyusutan Peralatan', 'Peralatan', 'Kas'], 1,
    'Beban penyusutan didebit, sedangkan akumulasi penyusutan peralatan dikredit.',
    { sourceTopic: 'Pola jurnal penyusutan' }),

  jr('penyusutan-7', 'penyusutan', 'medium',
    'Buat jurnal penyesuaian penyusutan peralatan Rp20.000.000 dengan tarif 10% per tahun (satu tahun penuh).',
    { debit: [{ account: 'Beban Penyusutan Peralatan', amount: 2000000 }], credit: [{ account: 'Akumulasi Penyusutan Peralatan', amount: 2000000 }] },
    ['Beban Penyusutan Peralatan', 'Akumulasi Penyusutan Peralatan', 'Peralatan', 'Beban Peralatan'],
    'Beban = Rp2.000.000. Debit Beban Penyusutan Peralatan, Kredit Akumulasi Penyusutan Peralatan.',
    { sourceTopic: 'Penyusutan peralatan' }),

  mc('penyusutan-8', 'penyusutan', 'medium',
    'Sifat akun Akumulasi Penyusutan adalah ...',
    ['Aset bertambah', 'Kontra-aset (pengurang nilai aset)', 'Liabilitas jangka panjang', 'Beban operasional'], 1,
    'Akumulasi penyusutan adalah akun kontra-aset yang mengurangi nilai buku harta tetap.',
    { sourceTopic: 'Akun kontra-aset' }),

  num('penyusutan-9', 'penyusutan', 'hard',
    'Kendaraan Rp24.000.000 dibeli 1 Juli 2026, tarif penyusutan 10% per tahun. Hitung beban penyusutan sampai 31 Desember 2026 (6 bulan).',
    1200000,
    'Beban = Rp24.000.000 × 10% × 6/12 = Rp1.200.000.',
    { contentType: 'generated', reviewStatus: 'pending', calculationNotes: 'Proporsi 6/12 dari satu tahun.' }),

  mc('penyusutan-10', 'penyusutan', 'medium',
    'Aset Rp60.000.000 disusutkan 5% per tahun penuh. Beban penyusutan yang benar adalah ...',
    ['Rp300.000', 'Rp3.000.000', 'Rp30.000.000', 'Rp600.000'], 1,
    'Beban = Rp60.000.000 × 5% = Rp3.000.000.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  num('penyusutan-11', 'penyusutan', 'hard',
    'Mesin Rp96.000.000 disusutkan 12,5% per tahun penuh. Berapa beban penyusutan?',
    12000000,
    'Beban = Rp96.000.000 × 12,5% = Rp12.000.000.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('penyusutan-12', 'penyusutan', 'hard',
    'Harta tetap berikut yang umumnya TIDAK disusutkan adalah ...',
    ['Peralatan', 'Kendaraan', 'Mesin', 'Tanah'], 3,
    'Tanah umumnya tidak disusutkan karena nilainya tidak menurun karena pemakaian. (Pengembangan konsep di luar contoh sumber.)',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Konsep pengembangan' }),

  // ============================ BEBAN BELUM DIBAYAR ============================
  jr('bbd-1', 'beban-belum-dibayar', 'easy',
    'Gaji karyawan yang belum dibayar sebesar Rp400.000. Buat jurnal penyesuaiannya.',
    { debit: [{ account: 'Beban Gaji', amount: 400000 }], credit: [{ account: 'Utang Gaji', amount: 400000 }] },
    ['Beban Gaji', 'Utang Gaji', 'Kas', 'Beban Listrik'],
    'Debit Beban Gaji Rp400.000, Kredit Utang Gaji Rp400.000.',
    { sourceTopic: 'Beban gaji belum dibayar' }),

  num('bbd-2', 'beban-belum-dibayar', 'medium',
    'Tiga karyawan masing-masing berhak gaji Rp500.000 yang belum dibayar. Berapa total utang gaji?',
    1500000,
    'Total = 3 × Rp500.000 = Rp1.500.000.',
    { caseData: [{ label: 'Jumlah karyawan', value: '3 orang' }, { label: 'Gaji per orang', value: 'Rp500.000' }], contentType: 'generated', reviewStatus: 'pending' }),

  num('bbd-3', 'beban-belum-dibayar', 'easy',
    'Tagihan listrik bulan Desember Rp250.000 belum dibayar. Berapa nilai beban listrik yang harus diakui?',
    250000,
    'Seluruh Rp250.000 sudah menjadi beban periode ini karena listrik sudah dinikmati.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('bbd-4', 'beban-belum-dibayar', 'easy',
    'Pola jurnal beban gaji yang belum dibayar adalah ...',
    ['Debit Utang Gaji, Kredit Beban Gaji', 'Debit Beban Gaji, Kredit Utang Gaji', 'Debit Kas, Kredit Beban Gaji', 'Debit Beban Gaji, Kredit Kas'], 1,
    'Beban bertambah (debit) dan utang bertambah (kredit).',
    { sourceTopic: 'Pola beban belum dibayar' }),

  mc('bbd-5', 'beban-belum-dibayar', 'easy',
    'Manakah yang termasuk beban yang belum dibayar?',
    ['Sewa dibayar untuk 2 tahun ke depan', 'Gaji Desember yang baru dibayar Januari', 'Pembelian perlengkapan tunai', 'Pendapatan jasa diterima di muka'], 1,
    'Gaji Desember yang dibayar Januari adalah beban yang sudah menjadi kewajiban Desember tetapi belum dibayar.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  jr('bbd-6', 'beban-belum-dibayar', 'medium',
    'Beban telepon yang belum dibayar Rp180.000. Buat jurnal penyesuaiannya.',
    { debit: [{ account: 'Beban Telepon', amount: 180000 }], credit: [{ account: 'Utang Telepon', amount: 180000 }] },
    ['Beban Telepon', 'Utang Telepon', 'Kas', 'Beban Listrik'],
    'Debit Beban Telepon Rp180.000, Kredit Utang Telepon Rp180.000.',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Beban telepon' }),

  num('bbd-7', 'beban-belum-dibayar', 'medium',
    'Beban listrik Rp600.000 per bulan belum dibayar selama 2 bulan. Berapa total beban yang diakui?',
    1200000,
    'Total = Rp600.000 × 2 = Rp1.200.000.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('bbd-8', 'beban-belum-dibayar', 'hard',
    'Jika beban gaji yang belum dibayar tidak dibuat jurnal penyesuaiannya, maka ...',
    ['Laba terlalu kecil dan utang terlalu besar', 'Laba terlalu besar dan utang terlalu kecil', 'Kas berkurang dan laba berkurang', 'Aset bertambah dan utang bertambah'], 1,
    'Beban tidak tercatat membuat beban terlalu kecil (laba terlalu besar) dan utang yang seharusnya ada menjadi kurang.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('bbd-9', 'beban-belum-dibayar', 'easy',
    'Utang Gaji termasuk kelompok akun ...',
    ['Aset', 'Liabilitas (utang)', 'Beban', 'Ekuitas'], 1,
    'Utang Gaji adalah kewajiban yang harus dibayar, termasuk liabilitas.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  jr('bbd-10', 'beban-belum-dibayar', 'medium',
    'Tagihan listrik Rp275.000 belum dibayar. Susun jurnal penyesuaiannya.',
    { debit: [{ account: 'Beban Listrik', amount: 275000 }], credit: [{ account: 'Utang Listrik', amount: 275000 }] },
    ['Beban Listrik', 'Utang Listrik', 'Kas', 'Beban Gaji'],
    'Debit Beban Listrik Rp275.000, Kredit Utang Listrik Rp275.000.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  // ============================ BEBAN DIBAYAR DI MUKA ============================
  num('bdm-1', 'beban-dibayar-di-muka', 'medium',
    'Sewa dibayar di muka Rp18.000.000 dibayar 1 Mei 2026 untuk satu tahun. Berapa bagian yang sudah menjadi beban sampai 31 Desember 2026 (8 bulan)?',
    12000000,
    'Beban = Rp18.000.000 × 8/12 = Rp12.000.000 (Mei–Desember).',
    { hint: 'Hitung bulan Mei sampai Desember.', caseData: [{ label: 'Total sewa', value: 'Rp18.000.000' }, { label: 'Periode berjalan', value: 'Mei–Desember 2026 (8 bulan)' }], sourceTopic: 'Sewa dibayar di muka' }),

  num('bdm-2', 'beban-dibayar-di-muka', 'medium',
    'Masih dengan sewa Rp18.000.000 untuk satu tahun (Mei 2026–April 2027). Berapa bagian yang BELUM menjadi beban per 31 Desember 2026?',
    6000000,
    'Sisa = Rp18.000.000 × 4/12 = Rp6.000.000 (Januari–April 2027).',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('bdm-3', 'beban-dibayar-di-muka', 'easy',
    'Jika saat membayar sewa dicatat sebagai harta (Sewa Dibayar di Muka), jurnal penyesuaian akhir periode adalah ...',
    ['Debit Sewa Dibayar di Muka, Kredit Beban Sewa', 'Debit Beban Sewa, Kredit Sewa Dibayar di Muka', 'Debit Kas, Kredit Sewa Dibayar di Muka', 'Debit Beban Sewa, Kredit Kas'], 1,
    'Karena awalnya dicatat sebagai harta, bagian yang terpakai diakui sebagai beban: Debit Beban Sewa, Kredit Sewa Dibayar di Muka.',
    { sourceTopic: 'Pendekatan harta' }),

  mc('bdm-4', 'beban-dibayar-di-muka', 'medium',
    'Jika saat membayar sewa dicatat sebagai beban, jurnal penyesuaian untuk bagian yang belum terpakai adalah ...',
    ['Debit Beban Sewa, Kredit Sewa Dibayar di Muka', 'Debit Sewa Dibayar di Muka, Kredit Beban Sewa', 'Debit Kas, Kredit Beban Sewa', 'Debit Sewa Dibayar di Muka, Kredit Kas'], 1,
    'Bagian yang belum terpakai dikembalikan menjadi harta: Debit Sewa Dibayar di Muka, Kredit Beban Sewa.',
    { sourceTopic: 'Pendekatan beban' }),

  num('bdm-5', 'beban-dibayar-di-muka', 'medium',
    'Iklan dibayar di muka Rp6.000.000 dibayar 1 September 2026 untuk 6 bulan. Berapa bagian yang sudah menjadi beban sampai 31 Desember 2026 (4 bulan)?',
    4000000,
    'Beban = Rp6.000.000 × 4/6 = Rp4.000.000 (September–Desember).',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Iklan dibayar di muka' }),

  num('bdm-6', 'beban-dibayar-di-muka', 'medium',
    'Asuransi dibayar di muka Rp12.000.000 dibayar 1 Juli 2026 untuk satu tahun. Berapa bagian yang sudah menjadi beban sampai 31 Desember 2026 (6 bulan)?',
    6000000,
    'Beban = Rp12.000.000 × 6/12 = Rp6.000.000 (Juli–Desember).',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Asuransi dibayar di muka' }),

  jr('bdm-7', 'beban-dibayar-di-muka', 'hard',
    'Sewa Rp18.000.000 dibayar 1 Mei 2026 untuk satu tahun dan dicatat sebagai harta. Susun jurnal penyesuaian 31 Desember 2026 (8 bulan terpakai).',
    { debit: [{ account: 'Beban Sewa', amount: 12000000 }], credit: [{ account: 'Sewa Dibayar di Muka', amount: 12000000 }] },
    ['Beban Sewa', 'Sewa Dibayar di Muka', 'Kas', 'Beban Iklan'],
    'Bagian terpakai Rp12.000.000 menjadi beban. Debit Beban Sewa, Kredit Sewa Dibayar di Muka.',
    { sourceTopic: 'Sewa dibayar di muka (harta)' }),

  jr('bdm-8', 'beban-dibayar-di-muka', 'hard',
    'Sewa Rp18.000.000 dibayar 1 Mei 2026 untuk satu tahun dan dicatat sebagai BEBAN. Susun jurnal penyesuaian 31 Desember 2026 untuk bagian yang belum terpakai (4 bulan).',
    { debit: [{ account: 'Sewa Dibayar di Muka', amount: 6000000 }], credit: [{ account: 'Beban Sewa', amount: 6000000 }] },
    ['Sewa Dibayar di Muka', 'Beban Sewa', 'Kas', 'Utang Sewa'],
    'Sisa belum terpakai Rp6.000.000 (Jan–Apr 2027) dikembalikan menjadi harta. Debit Sewa Dibayar di Muka, Kredit Beban Sewa.',
    { sourceTopic: 'Sewa dibayar di muka (beban)' }),

  mc('bdm-9', 'beban-dibayar-di-muka', 'easy',
    'Akun "Sewa Dibayar di Muka" termasuk kelompok ...',
    ['Aset', 'Liabilitas', 'Beban', 'Pendapatan'], 0,
    'Sewa Dibayar di Muka adalah manfaat yang belum dinikmati, sehingga termasuk aset.',
    { sourceTopic: 'Klasifikasi akun' }),

  num('bdm-10', 'beban-dibayar-di-muka', 'hard',
    'Asuransi Rp24.000.000 dibayar 1 September 2026 untuk 12 bulan. Berapa bagian yang menjadi beban sampai 31 Desember 2026 (4 bulan)?',
    8000000,
    'Beban = Rp24.000.000 × 4/12 = Rp8.000.000.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  num('bdm-11', 'beban-dibayar-di-muka', 'medium',
    'Iklan Rp9.000.000 dibayar 1 Oktober 2026 untuk 6 bulan. Hitung bagian yang sudah menjadi beban sampai 31 Desember 2026 (3 bulan).',
    4500000,
    'Beban = Rp9.000.000 × 3/6 = Rp4.500.000.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  jr('bdm-12', 'beban-dibayar-di-muka', 'hard',
    'Asuransi dibayar di muka Rp12.000.000 (1 Juli 2026, satu tahun) dicatat sebagai harta. Susun jurnal penyesuaian 31 Desember 2026 (6 bulan).',
    { debit: [{ account: 'Beban Asuransi', amount: 6000000 }], credit: [{ account: 'Asuransi Dibayar di Muka', amount: 6000000 }] },
    ['Beban Asuransi', 'Asuransi Dibayar di Muka', 'Kas', 'Beban Sewa'],
    'Bagian 6 bulan menjadi beban Rp6.000.000. Debit Beban Asuransi, Kredit Asuransi Dibayar di Muka.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  // ============================ PENDAPATAN MASIH DITERIMA ============================
  jr('pmd-1', 'pendapatan-masih-diterima', 'medium',
    'Bunga bank yang masih harus diterima Rp500.000. Buat jurnal penyesuaiannya.',
    { debit: [{ account: 'Piutang Pendapatan Bunga Bank', amount: 500000 }], credit: [{ account: 'Pendapatan Bunga Bank', amount: 500000 }] },
    ['Piutang Pendapatan Bunga Bank', 'Pendapatan Bunga Bank', 'Kas', 'Utang Bunga'],
    'Debit Piutang Pendapatan Bunga Bank, Kredit Pendapatan Bunga Bank.',
    { sourceTopic: 'Pendapatan bunga bank' }),

  mc('pmd-2', 'pendapatan-masih-diterima', 'medium',
    'Jasa konsultasi Rp3.500.000 telah selesai 28 Desember 2026 tetapi baru ditagih Januari 2027. Akun yang tepat untuk jurnal penyesuaian adalah ...',
    ['Debit Kas, Kredit Pendapatan Jasa', 'Debit Piutang Pendapatan Jasa, Kredit Pendapatan Jasa', 'Debit Pendapatan Jasa, Kredit Piutang Pendapatan Jasa', 'Debit Beban Jasa, Kredit Utang Jasa'], 1,
    'Pekerjaan sudah selesai sehingga pendapatan diakui dan timbul piutang (belum diterima kasnya).',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Jasa konsultasi (pengembangan)', calculationNotes: 'Nama akun disesuaikan dengan konteks soal.' }),

  num('pmd-3', 'pendapatan-masih-diterima', 'medium',
    'Pendapatan bunga bank yang sudah menjadi hak tetapi belum diterima Rp2.000.000. Berapa nilai piutang pendapatan yang dicatat?',
    2000000,
    'Piutang pendapatan yang dicatat sebesar pendapatan yang sudah menjadi hak, yaitu Rp2.000.000.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('pmd-4', 'pendapatan-masih-diterima', 'easy',
    'Pendapatan masih harus diterima terjadi ketika ...',
    ['Uang sudah diterima tetapi jasa belum diberikan', 'Jasa sudah selesai tetapi uang belum diterima', 'Jasa belum selesai dan uang belum diterima', 'Jasa dan uang sama-sama belum ada'], 1,
    'Pendapatan masih harus diterima: pekerjaan/jasa sudah selesai, tetapi pembayaran belum diterima.',
    { sourceTopic: 'Pengertian' }),

  jr('pmd-5', 'pendapatan-masih-diterima', 'medium',
    'Jasa konsultasi Rp3.500.000 telah selesai tetapi belum ditagih. Buat jurnal penyesuaiannya.',
    { debit: [{ account: 'Piutang Pendapatan Jasa', amount: 3500000 }], credit: [{ account: 'Pendapatan Jasa', amount: 3500000 }] },
    ['Piutang Pendapatan Jasa', 'Pendapatan Jasa', 'Kas', 'Utang Jasa'],
    'Debit Piutang Pendapatan Jasa Rp3.500.000, Kredit Pendapatan Jasa Rp3.500.000.',
    { contentType: 'generated', reviewStatus: 'pending', calculationNotes: 'Pengembangan dari konsep umum sumber.' }),

  num('pmd-6', 'pendapatan-masih-diterima', 'easy',
    'Jasa senilai Rp1.200.000 sudah selesai dikerjakan tetapi belum dibayar klien. Berapa nilai piutang pendapatan?',
    1200000,
    'Piutang sebesar Rp1.200.000 karena pendapatan sudah menjadi hak perusahaan.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('pmd-7', 'pendapatan-masih-diterima', 'hard',
    'Jika pendapatan yang masih harus diterima tidak dicatat, dampaknya ...',
    ['Pendapatan dan aset terlalu kecil', 'Pendapatan dan aset terlalu besar', 'Pendapatan terlalu kecil tetapi utang bertambah', 'Tidak ada dampak'], 0,
    'Tanpa penyesuaian, pendapatan periode ini kurang dicatat dan piutang (aset) juga kurang.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('pmd-8', 'pendapatan-masih-diterima', 'easy',
    'Akun Piutang Pendapatan termasuk kelompok ...',
    ['Aset', 'Liabilitas', 'Beban', 'Pendapatan'], 0,
    'Piutang pendapatan adalah hak yang akan diterima, sehingga termasuk aset.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  num('pmd-9', 'pendapatan-masih-diterima', 'hard',
    'Pinjaman yang diberikan Rp50.000.000 berbunga 6% per tahun. Bunga yang belum diterima selama 2 bulan adalah ...',
    500000,
    'Bunga = Rp50.000.000 × 6% × 2/12 = Rp3.000.000 × 2/12 = Rp500.000.',
    { hint: 'Bunga setahun dulu, lalu kalikan 2/12.', contentType: 'generated', reviewStatus: 'pending', calculationNotes: 'Perhitungan bunga proporsional (pengembangan).' }),

  jr('pmd-10', 'pendapatan-masih-diterima', 'medium',
    'Bunga bank yang masih harus diterima Rp250.000. Susun jurnal penyesuaiannya.',
    { debit: [{ account: 'Piutang Pendapatan Bunga Bank', amount: 250000 }], credit: [{ account: 'Pendapatan Bunga Bank', amount: 250000 }] },
    ['Piutang Pendapatan Bunga Bank', 'Pendapatan Bunga Bank', 'Kas', 'Beban Bunga'],
    'Debit Piutang Pendapatan Bunga Bank Rp250.000, Kredit Pendapatan Bunga Bank Rp250.000.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  // ============================ PENDAPATAN DITERIMA DI MUKA ============================
  num('pdm-1', 'pendapatan-diterima-di-muka', 'medium',
    'Sewa diterima di muka Rp24.000.000 diterima 1 Agustus 2026 untuk satu tahun. Berapa bagian yang sudah menjadi pendapatan sampai 31 Desember 2026 (5 bulan)?',
    10000000,
    'Pendapatan = Rp24.000.000 × 5/12 = Rp10.000.000 (Agustus–Desember).',
    { hint: 'Hitung Agustus sampai Desember = 5 bulan.', caseData: [{ label: 'Total sewa diterima', value: 'Rp24.000.000' }, { label: 'Periode berjalan', value: 'Agustus–Desember 2026 (5 bulan)' }], sourceTopic: 'Sewa diterima di muka' }),

  num('pdm-2', 'pendapatan-diterima-di-muka', 'medium',
    'Masih dengan sewa Rp24.000.000 (Agustus 2026–Juli 2027). Berapa sisa yang masih menjadi utang (belum menjadi pendapatan) per 31 Desember 2026?',
    14000000,
    'Sisa utang = Rp24.000.000 − Rp10.000.000 = Rp14.000.000 (Januari–Juli 2027).',
    { contentType: 'generated', reviewStatus: 'pending' }),

  jr('pdm-3', 'pendapatan-diterima-di-muka', 'medium',
    'Sewa diterima di muka Rp24.000.000 untuk satu tahun diterima 1 Agustus 2026. Buat jurnal penyesuaian 31 Desember 2026 (5 bulan menjadi pendapatan).',
    { debit: [{ account: 'Sewa Diterima di Muka', amount: 10000000 }], credit: [{ account: 'Pendapatan Sewa', amount: 10000000 }] },
    ['Sewa Diterima di Muka', 'Pendapatan Sewa', 'Kas', 'Piutang Sewa'],
    'Bagian yang sudah menjadi hak Rp10.000.000. Debit Sewa Diterima di Muka, Kredit Pendapatan Sewa.',
    { sourceTopic: 'Sewa diterima di muka' }),

  num('pdm-4', 'pendapatan-diterima-di-muka', 'medium',
    'Sewa mobil Rp12.000.000 diterima 1 Oktober 2026 untuk 6 bulan. Berapa yang sudah menjadi pendapatan sampai 31 Desember 2026 (3 bulan)?',
    6000000,
    'Pendapatan = Rp12.000.000 × 3/6 = Rp6.000.000 (Oktober–Desember).',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Sewa mobil' }),

  num('pdm-5', 'pendapatan-diterima-di-muka', 'medium',
    'Sewa kostum Rp6.000.000 diterima 1 November 2026 untuk 4 bulan. Berapa yang sudah menjadi pendapatan sampai 31 Desember 2026 (2 bulan)?',
    3000000,
    'Pendapatan = Rp6.000.000 × 2/4 = Rp3.000.000 (November–Desember).',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Sewa kostum' }),

  num('pdm-6', 'pendapatan-diterima-di-muka', 'hard',
    'Pendapatan parkir Rp9.000.000 diterima 1 September 2026 untuk 9 bulan. Berapa yang sudah menjadi pendapatan sampai 31 Desember 2026 (4 bulan)?',
    4000000,
    'Pendapatan = Rp9.000.000 × 4/9 = Rp4.000.000 (September–Desember).',
    { contentType: 'generated', reviewStatus: 'pending', sourceTopic: 'Parkir' }),

  mc('pdm-7', 'pendapatan-diterima-di-muka', 'easy',
    'Pola jurnal penyesuaian pendapatan diterima di muka adalah ...',
    ['Debit Pendapatan ..., Kredit Pendapatan Diterima di Muka', 'Debit Pendapatan Diterima di Muka, Kredit Pendapatan ...', 'Debit Kas, Kredit Pendapatan ...', 'Debit Beban ..., Kredit Kas'], 1,
    'Bagian yang sudah menjadi hak perusahaan mengurangi utang pendapatan diterima di muka dan menambah pendapatan.',
    { sourceTopic: 'Pola pendapatan diterima di muka' }),

  mc('pdm-8', 'pendapatan-diterima-di-muka', 'hard',
    'Jika pendapatan diterima di muka tidak disesuaikan, dampaknya ...',
    ['Pendapatan terlalu besar dan utang terlalu kecil', 'Pendapatan terlalu kecil dan utang terlalu besar', 'Kas berkurang', 'Aset bertambah'], 1,
    'Tanpa penyesuaian, bagian yang sudah menjadi hak belum diakui sebagai pendapatan (pendapatan terlalu kecil) dan utang masih terlalu besar.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  jr('pdm-9', 'pendapatan-diterima-di-muka', 'medium',
    'Sewa mobil Rp12.000.000 diterima 1 Oktober 2026 untuk 6 bulan. Buat jurnal penyesuaian 31 Desember 2026 (3 bulan).',
    { debit: [{ account: 'Sewa Diterima di Muka', amount: 6000000 }], credit: [{ account: 'Pendapatan Sewa', amount: 6000000 }] },
    ['Sewa Diterima di Muka', 'Pendapatan Sewa', 'Kas', 'Pendapatan Mobil'],
    'Bagian 3 bulan Rp6.000.000. Debit Sewa Diterima di Muka, Kredit Pendapatan Sewa.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  num('pdm-10', 'pendapatan-diterima-di-muka', 'hard',
    'Sewa gedung Rp36.000.000 diterima 1 Juli 2026 untuk 12 bulan. Berapa yang sudah menjadi pendapatan sampai 31 Desember 2026 (6 bulan)?',
    18000000,
    'Pendapatan = Rp36.000.000 × 6/12 = Rp18.000.000 (Juli–Desember).',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('pdm-11', 'pendapatan-diterima-di-muka', 'easy',
    'Akun Sewa Diterima di Muka termasuk kelompok ...',
    ['Aset', 'Liabilitas (utang)', 'Beban', 'Pendapatan'], 1,
    'Pendapatan diterima di muka adalah kewajiban karena perusahaan masih harus memberikan manfaat/jasa.',
    { sourceTopic: 'Klasifikasi akun' }),

  mc('pdm-12', 'pendapatan-diterima-di-muka', 'medium',
    'Manakah yang termasuk pendapatan diterima di muka?',
    ['Jasa selesai tetapi belum dibayar', 'Uang sewa 2 tahun yang diterima di awal', 'Bunga bank yang belum diterima', 'Gaji yang belum dibayar'], 1,
    'Uang sewa yang diterima di awal untuk periode ke depan adalah pendapatan diterima di muka.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  // ============================ KOREKSI ============================
  mc('koreksi-1', 'koreksi', 'easy',
    'Ditemukan jurnal: Debit Beban Peralatan Rp1.200.000, Kredit Peralatan Rp1.200.000. Akun yang keliru adalah ...',
    ['Beban Peralatan (seharusnya Beban Perlengkapan)', 'Perlengkapan', 'Kas', 'Tidak ada yang salah'], 0,
    'Transaksi tersebut sebenarnya pemakaian perlengkapan. Akun "Beban Peralatan" keliru, seharusnya "Beban Perlengkapan".',
    { sourceTopic: 'Koreksi perlengkapan salah catat' }),

  mc('koreksi-2', 'koreksi', 'easy',
    'Jurnal yang seharusnya untuk transaksi pada soal sebelumnya adalah ...',
    ['Debit Beban Peralatan, Kredit Peralatan', 'Debit Beban Perlengkapan, Kredit Perlengkapan', 'Debit Perlengkapan, Kredit Beban Perlengkapan', 'Debit Beban Perlengkapan, Kredit Kas'], 1,
    'Jurnal yang benar: Debit Beban Perlengkapan Rp1.200.000, Kredit Perlengkapan Rp1.200.000.',
    { sourceTopic: 'Jurnal seharusnya' }),

  jr('koreksi-3', 'koreksi', 'hard',
    'Perusahaan keliru mencatat: Debit Beban Peralatan Rp1.200.000, Kredit Peralatan Rp1.200.000. Seharusnya Beban Perlengkapan / Perlengkapan. Buat jurnal koreksinya (membalik dan membetulkan).',
    {
      debit: [{ account: 'Beban Perlengkapan', amount: 1200000 }, { account: 'Peralatan', amount: 1200000 }],
      credit: [{ account: 'Beban Peralatan', amount: 1200000 }, { account: 'Perlengkapan', amount: 1200000 }],
    },
    ['Beban Perlengkapan', 'Beban Peralatan', 'Peralatan', 'Perlengkapan'],
    'Balik kesalahan (Debit Peralatan, Kredit Beban Peralatan) lalu catat yang benar (Debit Beban Perlengkapan, Kredit Perlengkapan). Total debit = total kredit = Rp2.400.000.',
    { sourceTopic: 'Jurnal koreksi' }),

  mc('koreksi-4', 'koreksi', 'medium',
    'Tujuan jurnal koreksi adalah ...',
    ['Menghapus seluruh transaksi periode', 'Membetulkan pencatatan yang salah agar sesuai transaksi sebenarnya', 'Menambah pendapatan perusahaan', 'Mengubah tanggal transaksi'], 1,
    'Jurnal koreksi membetulkan kesalahan pencatatan agar sesuai dengan transaksi yang sebenarnya.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('koreksi-5', 'koreksi', 'medium',
    'Kesalahan mencatat "Beban Iklan" padahal seharusnya "Iklan Dibayar di Muka" termasuk jenis kesalahan ...',
    ['Salah nominal', 'Salah nama akun', 'Salah periode', 'Salah tanggal'], 1,
    'Nominalnya benar, tetapi nama akun yang dipakai keliru. Ini kesalahan nama akun.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('koreksi-6', 'koreksi', 'medium',
    'Perusahaan membayar iklan Rp3.000.000 dan keliru mencatat Debit Beban Iklan, Kredit Kas. Seharusnya Debit Iklan Dibayar di Muka, Kredit Kas. Jurnal koreksi yang tepat adalah ...',
    ['Debit Beban Iklan, Kredit Iklan Dibayar di Muka', 'Debit Iklan Dibayar di Muka, Kredit Beban Iklan', 'Debit Kas, Kredit Beban Iklan', 'Debit Iklan Dibayar di Muka, Kredit Kas'], 1,
    'Untuk memindahkan saldo dari Beban Iklan ke Iklan Dibayar di Muka: Debit Iklan Dibayar di Muka, Kredit Beban Iklan.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  jr('koreksi-7', 'koreksi', 'medium',
    'Iklan Rp3.000.000 keliru dicatat sebagai Beban Iklan, seharusnya Iklan Dibayar di Muka. Buat jurnal koreksinya.',
    { debit: [{ account: 'Iklan Dibayar di Muka', amount: 3000000 }], credit: [{ account: 'Beban Iklan', amount: 3000000 }] },
    ['Iklan Dibayar di Muka', 'Beban Iklan', 'Kas', 'Beban Perlengkapan'],
    'Pindahkan saldo dari Beban Iklan ke Iklan Dibayar di Muka: Debit Iklan Dibayar di Muka Rp3.000.000, Kredit Beban Iklan Rp3.000.000.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('koreksi-8', 'koreksi', 'hard',
    'Jika pembelian perlengkapan keliru dicatat sebagai Beban Peralatan, dampak terhadap laba adalah ...',
    ['Laba terlalu besar', 'Laba terlalu kecil karena beban terlalu besar', 'Laba tidak berubah', 'Laba menjadi nol'], 1,
    'Karena dicatat sebagai beban (bukan aset), beban menjadi lebih besar sehingga laba menjadi terlalu kecil.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('koreksi-9', 'koreksi', 'easy',
    'Akun yang sering tertukar karena namanya mirip adalah ...',
    ['Kas dan Piutang', 'Peralatan dan Perlengkapan', 'Utang dan Modal', 'Pendapatan dan Beban'], 1,
    'Peralatan (aset tetap) dan Perlengkapan (aset lancar) adalah dua akun berbeda yang sering tertukar.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('koreksi-10', 'koreksi', 'medium',
    'Jurnal koreksi harus tetap memenuhi syarat ...',
    ['Total debit sama dengan total kredit', 'Nominal lebih besar dari transaksi awal', 'Hanya boleh satu baris', 'Menggunakan akun kas'], 0,
    'Jurnal koreksi tetap mengikuti aturan keseimbangan debit dan kredit.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  // ============================ IKHTISAR LABA/RUGI ============================
  mc('ilr-1', 'ikhtisar-laba-rugi', 'medium',
    'Pada metode Ikhtisar Laba/Rugi, jurnal untuk menutup persediaan awal adalah ...',
    ['Debit Persediaan Barang Dagangan Awal, Kredit Ikhtisar Laba/Rugi', 'Debit Ikhtisar Laba/Rugi, Kredit Persediaan Barang Dagangan Awal', 'Debit Persediaan Barang Dagangan Akhir, Kredit Ikhtisar Laba/Rugi', 'Debit Pembelian, Kredit Ikhtisar Laba/Rugi'], 1,
    'Persediaan awal ditutup dengan mendebit Ikhtisar Laba/Rugi dan mengkredit Persediaan Barang Dagangan Awal.',
    { sourceTopic: 'Metode Ikhtisar Laba/Rugi' }),

  mc('ilr-2', 'ikhtisar-laba-rugi', 'medium',
    'Pada metode Ikhtisar Laba/Rugi, jurnal untuk mencatat persediaan akhir adalah ...',
    ['Debit Persediaan Barang Dagangan Akhir, Kredit Ikhtisar Laba/Rugi', 'Debit Ikhtisar Laba/Rugi, Kredit Persediaan Barang Dagangan Akhir', 'Debit Persediaan Awal, Kredit Persediaan Akhir', 'Debit Kas, Kredit Persediaan Akhir'], 0,
    'Persediaan akhir dicatat dengan mendebit Persediaan Barang Dagangan Akhir dan mengkredit Ikhtisar Laba/Rugi.',
    { sourceTopic: 'Metode Ikhtisar Laba/Rugi' }),

  mc('ilr-3', 'ikhtisar-laba-rugi', 'easy',
    'Berapa jumlah jurnal penyesuaian persediaan pada metode Ikhtisar Laba/Rugi?',
    ['Satu jurnal', 'Dua jurnal', 'Tiga jurnal', 'Empat jurnal'], 1,
    'Metode ini memakai dua jurnal terpisah: menutup persediaan awal dan mencatat persediaan akhir.',
    { sourceTopic: 'Metode Ikhtisar Laba/Rugi' }),

  jr('ilr-4', 'ikhtisar-laba-rugi', 'medium',
    'Persediaan awal Rp15.000.000. Buat jurnal untuk menutup persediaan awal dengan metode Ikhtisar Laba/Rugi.',
    { debit: [{ account: 'Ikhtisar Laba/Rugi', amount: 15000000 }], credit: [{ account: 'Persediaan Barang Dagangan Awal', amount: 15000000 }] },
    ['Ikhtisar Laba/Rugi', 'Persediaan Barang Dagangan Awal', 'Persediaan Barang Dagangan Akhir', 'Pembelian'],
    'Debit Ikhtisar Laba/Rugi Rp15.000.000, Kredit Persediaan Barang Dagangan Awal Rp15.000.000.',
    { sourceTopic: 'Persediaan awal' }),

  jr('ilr-5', 'ikhtisar-laba-rugi', 'medium',
    'Persediaan akhir hasil stock opname Rp22.500.000. Buat jurnal pencatatan persediaan akhir metode Ikhtisar Laba/Rugi.',
    { debit: [{ account: 'Persediaan Barang Dagangan Akhir', amount: 22500000 }], credit: [{ account: 'Ikhtisar Laba/Rugi', amount: 22500000 }] },
    ['Persediaan Barang Dagangan Akhir', 'Ikhtisar Laba/Rugi', 'Persediaan Barang Dagangan Awal', 'Pembelian'],
    'Debit Persediaan Barang Dagangan Akhir Rp22.500.000, Kredit Ikhtisar Laba/Rugi Rp22.500.000.',
    { sourceTopic: 'Persediaan akhir' }),

  mc('ilr-6', 'ikhtisar-laba-rugi', 'medium',
    'Akun yang didebit saat menutup persediaan awal pada metode Ikhtisar Laba/Rugi adalah ...',
    ['Persediaan Barang Dagangan Awal', 'Ikhtisar Laba/Rugi', 'Pembelian', 'Kas'], 1,
    'Persediaan awal dikredit, sedangkan Ikhtisar Laba/Rugi didebit.',
    { sourceTopic: 'Persediaan awal' }),

  num('ilr-7', 'ikhtisar-laba-rugi', 'easy',
    'Neraca saldo menunjukkan persediaan barang dagang Rp15.000.000. Hasil opname akhir Rp22.500.000. Berapa nilai persediaan akhir yang dicatat?',
    22500000,
    'Persediaan akhir mengikuti hasil stock opname, yaitu Rp22.500.000.',
    { caseData: [{ label: 'Neraca saldo', value: 'Rp15.000.000' }, { label: 'Hasil opname', value: 'Rp22.500.000' }], sourceTopic: 'Persediaan akhir' }),

  mc('ilr-8', 'ikhtisar-laba-rugi', 'hard',
    'Pasangan jurnal yang benar pada metode Ikhtisar Laba/Rugi adalah ...',
    [
      'Menutup awal: Dr Ikhtisar L/R, Cr Persediaan Awal. Mencatat akhir: Dr Persediaan Akhir, Cr Ikhtisar L/R',
      'Menutup awal: Dr Persediaan Awal, Cr Ikhtisar L/R. Mencatat akhir: Dr Ikhtisar L/R, Cr Persediaan Akhir',
      'Dr Pembelian, Cr Persediaan Awal dan Dr Persediaan Akhir, Cr Pembelian',
      'Dr Kas, Cr Persediaan Awal dan Dr Persediaan Akhir, Cr Kas',
    ], 0,
    'Menutup persediaan awal: Debit Ikhtisar L/R, Kredit Persediaan Awal. Mencatat persediaan akhir: Debit Persediaan Akhir, Kredit Ikhtisar L/R.',
    { sourceTopic: 'Metode Ikhtisar Laba/Rugi' }),

  // ============================ HPP ============================
  num('hpp-1', 'hpp', 'hard',
    'Persediaan awal Rp15.000.000; Pembelian Rp45.000.000; Beban angkut pembelian Rp1.500.000; Retur pembelian Rp2.000.000; Potongan pembelian Rp1.000.000; Persediaan akhir Rp22.500.000. Hitung Harga Pokok Penjualan (HPP).',
    36000000,
    'HPP = 15.000.000 + 45.000.000 + 1.500.000 − 2.000.000 − 1.000.000 − 22.500.000 = Rp36.000.000.',
    { hint: 'Awal + pembelian + angkut − retur − potongan − akhir.', caseData: [
      { label: 'Persediaan awal', value: 'Rp15.000.000' }, { label: 'Pembelian', value: 'Rp45.000.000' },
      { label: 'Beban angkut', value: 'Rp1.500.000' }, { label: 'Retur pembelian', value: 'Rp2.000.000' },
      { label: 'Potongan pembelian', value: 'Rp1.000.000' }, { label: 'Persediaan akhir', value: 'Rp22.500.000' },
    ], sourceTopic: 'Perhitungan HPP' }),

  mc('hpp-2', 'hpp', 'medium',
    'Rumus Harga Pokok Penjualan adalah ...',
    [
      'Persediaan awal + Pembelian + Beban angkut − Retur − Potongan − Persediaan akhir',
      'Persediaan awal − Pembelian + Retur + Potongan + Persediaan akhir',
      'Pembelian − Persediaan akhir + Kas',
      'Persediaan akhir + Beban angkut − Persediaan awal',
    ], 0,
    'HPP = Persediaan awal + Pembelian + Beban angkut pembelian − Retur pembelian − Potongan pembelian − Persediaan akhir.',
    { sourceTopic: 'Rumus HPP' }),

  mc('hpp-3', 'hpp', 'hard',
    'Pada jurnal gabungan metode HPP, akun yang berperan menyeimbangkan jurnal adalah ...',
    ['Kas', 'Harga Pokok Penjualan', 'Ikhtisar Laba/Rugi', 'Modal'], 1,
    'Akun Harga Pokok Penjualan muncul sebagai akun debit penyeimbang pada jurnal gabungan metode HPP.',
    { sourceTopic: 'Jurnal metode HPP', calculationNotes: 'Akun HPP sebagai penyeimbang ditambahkan sesuai standar metode HPP.' }),

  jr('hpp-4', 'hpp', 'hard',
    'Susun jurnal penyesuaian metode HPP. Data: Persediaan awal Rp15.000.000; Pembelian Rp45.000.000; Beban angkut Rp1.500.000; Retur Rp2.000.000; Potongan Rp1.000.000; Persediaan akhir Rp22.500.000.',
    {
      debit: [
        { account: 'Harga Pokok Penjualan', amount: 36000000 },
        { account: 'Persediaan Barang Dagangan Akhir', amount: 22500000 },
        { account: 'Retur Pembelian', amount: 2000000 },
        { account: 'Potongan Pembelian', amount: 1000000 },
      ],
      credit: [
        { account: 'Persediaan Barang Dagangan Awal', amount: 15000000 },
        { account: 'Pembelian', amount: 45000000 },
        { account: 'Beban Angkut Pembelian', amount: 1500000 },
      ],
    },
    ['Harga Pokok Penjualan', 'Persediaan Barang Dagangan Akhir', 'Retur Pembelian', 'Potongan Pembelian', 'Persediaan Barang Dagangan Awal', 'Pembelian', 'Beban Angkut Pembelian'],
    'Total debit = 36.000.000 + 22.500.000 + 2.000.000 + 1.000.000 = Rp61.500.000. Total kredit = 15.000.000 + 45.000.000 + 1.500.000 = Rp61.500.000 (seimbang).',
    { sourceTopic: 'Jurnal metode HPP', calculationNotes: 'Akun HPP sebagai penyeimbang.' }),

  num('hpp-5', 'hpp', 'hard',
    'Data: Persediaan awal Rp10.000.000; Pembelian Rp40.000.000; Beban angkut Rp2.000.000; Retur Rp1.000.000; Potongan Rp500.000; Persediaan akhir Rp20.000.000. Hitung HPP.',
    30500000,
    'HPP = 10.000.000 + 40.000.000 + 2.000.000 − 1.000.000 − 500.000 − 20.000.000 = Rp30.500.000.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('hpp-6', 'hpp', 'medium',
    'Pada metode HPP, akun Persediaan Barang Dagangan Awal dicatat di sisi ...',
    ['Debit', 'Kredit', 'Tidak dicatat', 'Debit dan kredit sekaligus'], 1,
    'Persediaan awal dikredit untuk menutup saldonya dalam jurnal gabungan metode HPP.',
    { sourceTopic: 'Jurnal metode HPP' }),

  num('hpp-7', 'hpp', 'medium',
    'Hitung pembelian bersih jika Pembelian Rp45.000.000, Beban angkut pembelian Rp1.500.000, Retur pembelian Rp2.000.000, dan Potongan pembelian Rp1.000.000.',
    43500000,
    'Pembelian bersih = 45.000.000 + 1.500.000 − 2.000.000 − 1.000.000 = Rp43.500.000.',
    { contentType: 'generated', reviewStatus: 'pending' }),

  mc('hpp-8', 'hpp', 'medium',
    'Pada jurnal penyesuaian metode HPP, Persediaan Barang Dagangan Akhir dicatat di sisi ...',
    ['Debit', 'Kredit', 'Tidak dicatat', 'Sisi sesuai keinginan'], 0,
    'Persediaan akhir dicatat di debit karena menambah saldo persediaan aktual akhir periode.',
    { sourceTopic: 'Jurnal metode HPP' }),
];

// Index for fast lookup.
const QUESTION_INDEX = new Map(QUESTIONS.map((q) => [q.id, q]));

export function getQuestion(id) {
  return QUESTION_INDEX.get(id) || null;
}

export function getQuestionsByTopic(topic) {
  return QUESTIONS.filter((q) => q.topic === topic);
}

export function getAllTopics() {
  return [...new Set(QUESTIONS.map((q) => q.topic))];
}

export function getJournalQuestions(topics = null) {
  const list = QUESTIONS.filter((q) => q.type === 'journal');
  if (!topics) return list;
  return list.filter((q) => topics.includes(q.topic));
}

export function getQuestionsByType(type, topics = null) {
  let list = QUESTIONS.filter((q) => q.type === type);
  if (topics) list = list.filter((q) => topics.includes(q.topic));
  return list;
}

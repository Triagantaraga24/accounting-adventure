// NPC cast. Dialogue is written in a light, natural Bahasa Indonesia voice.
export const CHARACTERS = {
  alex: {
    id: 'alex',
    name: 'Alex',
    role: 'Senior Accountant',
    color: '#60A5FA',
    accent: '#172554',
    bio: 'Mentor yang sabar. Selalu mengingatkan bahwa jurnal penyesuaian adalah kunci laporan yang jujur.',
    lines: {
      intro: [
        'Selamat datang di FINOVA, akuntan baru! Aku Alex. Siap menyelamatkan laporan keuangan kita?',
        'Perusahaan ini sedang di ujung tanduk. Untung kamu datang tepat waktu.',
      ],
      explain: [
        'Sebelum menutup buku, kita harus menyesuaikan catatan agar sesuai kondisi sebenarnya.',
        'Ingat: setiap penyesuaian harus menjaga keseimbangan debit dan kredit.',
      ],
      hint: [
        'Coba baca ulang data pada kartu bukti. Selisihnya biasanya ada di situ.',
        'Kalau bingung, tanyakan dirimu: akun mana yang bertambah, dan akun mana yang berkurang?',
      ],
      congrats: [
        'Kerja bagus! Laporan kita makin rapi.',
        'Itu dia akuntan yang aku tunggu-tunggu!',
      ],
      fail: [
        'Tidak apa-apa, ini bagian dari belajar. Coba teliti lagi nominal dan posisi akunnya.',
      ],
      complete: [
        'Satu langkah lagi menuju laporan akhir yang sempurna. Lanjutkan!',
      ],
    },
  },
  luna: {
    id: 'luna',
    name: 'Luna',
    role: 'Financial Analyst',
    color: '#14B8A6',
    accent: '#0F766E',
    bio: 'Ahli hitung yang cepat. Spesialis alokasi periode dan perhitungan proporsional.',
    lines: {
      intro: [
        'Hai! Aku Luna. Kalau soal hitung-menghitung periode, serahkan padaku.',
        'Angka tidak pernah bohong, tapi catatan bisa salah. Ayo kita cek.',
      ],
      explain: [
        'Bagi dulu berapa bulan yang sudah terpakai, baru kalikan dengan nilai totalnya.',
        'Hati-hati: satu tahun itu 12 bulan. Jangan sampai salah hitung bulan.',
      ],
      hint: [
        'Hitung bulan yang sudah berjalan dari tanggal transaksi sampai 31 Desember.',
        'Nilai per bulan = total dibagi jumlah bulan masa manfaat.',
      ],
      congrats: ['Perhitunganmu presisi!', 'Angkanya pas. Aku suka cara kerjamu.'],
      fail: ['Coba cek lagi jumlah bulannya. Kadang di situ letak jebakannya.'],
      complete: ['Kalkulasi kita makin solid. Bagus!'],
    },
  },
  max: {
    id: 'max',
    name: 'Max',
    role: 'Inventory Manager',
    color: '#F59E0B',
    accent: '#B45309',
    bio: 'Penjaga gudang. Paling paham seluk-beluk perlengkapan dan persediaan.',
    lines: {
      intro: [
        'Halo! Aku Max, penjaga gudang. Perlengkapan kantor kita banyak yang misterius hilang nih.',
        'Stok di gudang harus cocok dengan catatan. Bantu aku, ya!',
      ],
      explain: [
        'Perlengkapan yang sudah dipakai dicatat sebagai beban, sisanya tetap jadi aset.',
        'Persediaan awal dan akhir harus dipisahkan supaya laba tidak salah hitung.',
      ],
      hint: [
        'Perlengkapan terpakai = saldo awal dikurangi sisa akhir.',
        'Cek lagi hasil stock opname-nya, jangan pakai angka perkiraan.',
      ],
      congrats: ['Gudang kita rapi lagi!', 'Mantap, stoknya sekarang klop!'],
      fail: ['Hmm, stoknya belum cocok. Coba hitung ulang, ya.'],
      complete: ['Gudang aman. Terima kasih sudah bantu!'],
    },
  },
  vera: {
    id: 'vera',
    name: 'Vera',
    role: 'Internal Auditor',
    color: '#8B5CF6',
    accent: '#5B21B6',
    bio: 'Auditor teliti. Jeli menemukan kesalahan pencatatan yang tersembunyi.',
    lines: {
      intro: [
        'Aku Vera, auditor internal. Ada beberapa jurnal yang mencurigakan. Ayo selidiki.',
        'Kesalahan kecil bisa merusak laporan. Kita periksa satu per satu.',
      ],
      explain: [
        'Bandingkan jurnal yang tercatat dengan transaksi yang sebenarnya.',
        'Nama akun yang mirip sering jadi sumber kesalahan. Teliti betul.',
      ],
      hint: [
        'Perhatikan bedanya "Peralatan" dan "Perlengkapan". Dua akun yang berbeda!',
        'Cocokkan lagi akun debit dan kredit dengan bukti transaksi.',
      ],
      congrats: ['Kesalahannya ketemu!', 'Investigasi yang rapi. Aku terkesan.'],
      fail: ['Belum tepat. Coba periksa lagi nama akunnya, bukan hanya nominalnya.'],
      complete: ['Berkat kamu, kesalahan pencatatan berkurang.'],
    },
  },
  finn: {
    id: 'finn',
    name: 'Mr. Finn',
    role: 'Chief Financial Officer',
    color: '#172554',
    accent: '#F59E0B',
    bio: 'CFO perusahaan. Memberi misi besar dan menuntut laporan yang sempurna.',
    lines: {
      intro: [
        'Saya Mr. Finn, CFO. Laporan akhir periode ini menentukan masa depan FINOVA.',
        'Saya percaya padamu. Tunjukkan bahwa kamu layak jadi akuntan andal.',
      ],
      explain: ['Waktu terus berjalan. Setiap penyesuaian harus tepat dan seimbang.'],
      hint: ['Fokus pada tujuan akhir: laporan yang akurat dan seimbang.'],
      congrats: ['Luar biasa. FINOVA bangga punya akuntan sepertimu.'],
      fail: ['Saya butuh ketelitian, bukan tebakan. Coba lagi.'],
      complete: ['Laporan kita hampir selesai. Jangan lengah.'],
    },
  },
  glitch: {
    id: 'glitch',
    name: 'GLITCH',
    role: 'Accounting Troublemaker',
    color: '#EF4444',
    accent: '#7F1D1D',
    bio: 'Si pengacau data. Sengaja membuat jurnal berantakan dan angka tidak seimbang.',
    lines: {
      intro: [
        'Hahaha! Selamat datang di kekacauan buatanku. Bisakah kamu merapikannya?',
        'Data yang rapi itu membosankan. Biar aku tambah sedikit "kejutan".',
      ],
      explain: ['Debit dan kredit? Siapa yang butuh seimbang, hahaha!'],
      hint: ['Semakin kamu panik, semakin mudah aku mengacaukan angkamu.'],
      congrats: ['Agh! Kamu berhasil. Tapi ini belum selesai!'],
      fail: ['Hahaha! Salah lagi! Data ini milikku sekarang.'],
      complete: ['Kamu memang merepotkan. Aku akan kembali...'],
    },
  },
};

export function getCharacter(id) {
  return CHARACTERS[id] || CHARACTERS.alex;
}

export function getLine(id, type, index = null) {
  const char = getCharacter(id);
  const arr = char.lines[type] || char.lines.explain || ['...'];
  const i = index === null ? Math.floor(Math.random() * arr.length) : index % arr.length;
  return arr[i];
}

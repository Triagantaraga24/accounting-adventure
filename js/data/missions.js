// Mission definitions. A mission is either a quiz (drawn from the question bank)
// or a mini-game session. Chapter completion requires all mandatory missions to pass.
export const MISSIONS = {
  // Chapter 1 — Accounting Academy
  'ch1-m1': {
    id: 'ch1-m1', chapter: 1, title: 'Orientasi Akuntan Baru', type: 'quiz',
    topics: ['intro'], difficulty: 'easy', count: 5, passThreshold: 70, mandatory: true, npc: 'alex',
    icon: 'academy', description: 'Kenali tujuan dan dasar jurnal penyesuaian.',
  },
  'ch1-m2': {
    id: 'ch1-m2', chapter: 1, title: 'Ujian Konsep Dasar', type: 'quiz',
    topics: ['intro'], difficulty: 'medium', count: 6, passThreshold: 70, mandatory: true, npc: 'alex',
    icon: 'book', description: 'Uji pemahamanmu tentang konsep penyesuaian.',
  },
  'ch1-boss': {
    id: 'ch1-boss', chapter: 1, title: 'Praktik Jurnal Perdana', type: 'game', gameId: 'journal-puzzle',
    topics: ['intro'], difficulty: 'easy', rounds: 3, passThreshold: 60, mandatory: true, npc: 'alex',
    icon: 'book', description: 'Latihan menyusun jurnal penyesuaian pertamamu.',
  },

  // Chapter 2 — Inventory Warehouse
  'ch2-m1': {
    id: 'ch2-m1', chapter: 2, title: 'Cek Stok Perlengkapan', type: 'quiz',
    topics: ['perlengkapan'], difficulty: 'easy', count: 5, passThreshold: 70, mandatory: true, npc: 'max',
    icon: 'warehouse', description: 'Hitung perlengkapan yang sudah terpakai.',
  },
  'ch2-m2': {
    id: 'ch2-m2', chapter: 2, title: 'Laporan Gudang', type: 'quiz',
    topics: ['perlengkapan'], difficulty: 'medium', count: 6, passThreshold: 70, mandatory: true, npc: 'max',
    icon: 'warehouse', description: 'Selesaikan soal perlengkapan tingkat menengah.',
  },
  'ch2-boss': {
    id: 'ch2-boss', chapter: 2, title: 'Investigasi Perlengkapan', type: 'game', gameId: 'inventory-detective',
    topics: ['perlengkapan'], difficulty: 'medium', passThreshold: 70, mandatory: true, npc: 'max',
    icon: 'search', description: 'Selidiki dan susun jurnal perlengkapan.',
  },

  // Chapter 3 — Asset Management Tower
  'ch3-m1': {
    id: 'ch3-m1', chapter: 3, title: 'Dasar Penyusutan', type: 'quiz',
    topics: ['penyusutan'], difficulty: 'easy', count: 5, passThreshold: 70, mandatory: true, npc: 'luna',
    icon: 'tower', description: 'Pahami penyusutan harta tetap.',
  },
  'ch3-m2': {
    id: 'ch3-m2', chapter: 3, title: 'Perhitungan Aset', type: 'quiz',
    topics: ['penyusutan'], difficulty: 'hard', count: 6, passThreshold: 70, mandatory: true, npc: 'luna',
    icon: 'chart', description: 'Hitung penyusutan termasuk periode proporsional.',
  },
  'ch3-boss': {
    id: 'ch3-boss', chapter: 3, title: 'Kelola Aset Perusahaan', type: 'game', gameId: 'depreciation-tycoon',
    topics: ['penyusutan'], difficulty: 'medium', passThreshold: 70, mandatory: true, npc: 'luna',
    icon: 'tower', description: 'Simulasikan penyusutan aset dan susun jurnalnya.',
  },

  // Chapter 4 — Revenue District
  'ch4-m1': {
    id: 'ch4-m1', chapter: 4, title: 'Beban Belum Dibayar', type: 'quiz',
    topics: ['beban-belum-dibayar'], difficulty: 'medium', count: 5, passThreshold: 70, mandatory: true, npc: 'luna',
    icon: 'district', description: 'Tangani beban yang belum dibayar.',
  },
  'ch4-m2': {
    id: 'ch4-m2', chapter: 4, title: 'Beban Dibayar di Muka', type: 'quiz',
    topics: ['beban-dibayar-di-muka'], difficulty: 'medium', count: 6, passThreshold: 70, mandatory: true, npc: 'luna',
    icon: 'district', description: 'Sesuaikan beban dibayar di muka (dua pendekatan).',
  },
  'ch4-m3': {
    id: 'ch4-m3', chapter: 4, title: 'Pendapatan Masih Diterima', type: 'quiz',
    topics: ['pendapatan-masih-diterima'], difficulty: 'medium', count: 5, passThreshold: 70, mandatory: true, npc: 'luna',
    icon: 'district', description: 'Akui pendapatan yang sudah menjadi hak.',
  },
  'ch4-m4': {
    id: 'ch4-m4', chapter: 4, title: 'Pendapatan Diterima di Muka', type: 'quiz',
    topics: ['pendapatan-diterima-di-muka'], difficulty: 'medium', count: 6, passThreshold: 70, mandatory: true, npc: 'luna',
    icon: 'district', description: 'Hitung bagian pendapatan yang sudah menjadi hak.',
  },
  'ch4-boss': {
    id: 'ch4-boss', chapter: 4, title: 'Rush Penyesuaian', type: 'game', gameId: 'adjustment-rush',
    topics: ['beban-belum-dibayar', 'beban-dibayar-di-muka', 'pendapatan-masih-diterima', 'pendapatan-diterima-di-muka'],
    difficulty: 'medium', passThreshold: 70, mandatory: true, npc: 'luna',
    icon: 'bolt', description: 'Taklukkan soal penyesuaian bertempo cepat.',
  },

  // Chapter 5 — Detective Investigation Office
  'ch5-m1': {
    id: 'ch5-m1', chapter: 5, title: 'Cari Kesalahan', type: 'quiz',
    topics: ['koreksi'], difficulty: 'easy', count: 5, passThreshold: 70, mandatory: true, npc: 'vera',
    icon: 'detective', description: 'Temukan akun yang salah dicatat.',
  },
  'ch5-m2': {
    id: 'ch5-m2', chapter: 5, title: 'Berkas Investigasi', type: 'quiz',
    topics: ['koreksi'], difficulty: 'hard', count: 6, passThreshold: 70, mandatory: true, npc: 'vera',
    icon: 'magnifier', description: 'Selesaikan kasus koreksi pencatatan.',
  },
  'ch5-boss': {
    id: 'ch5-boss', chapter: 5, title: 'Accounting Detective', type: 'game', gameId: 'accounting-detective',
    topics: ['koreksi'], difficulty: 'medium', passThreshold: 70, mandatory: true, npc: 'vera',
    icon: 'detective', description: 'Investigasi dokumen dan susun jurnal koreksi.',
  },

  // Chapter 6 — Financial Crisis HQ
  'ch6-m1': {
    id: 'ch6-m1', chapter: 6, title: 'Metode Ikhtisar Laba/Rugi', type: 'quiz',
    topics: ['ikhtisar-laba-rugi'], difficulty: 'medium', count: 6, passThreshold: 70, mandatory: true, npc: 'finn',
    icon: 'hq', description: 'Kuasai penyesuaian persediaan metode Ikhtisar.',
  },
  'ch6-m2': {
    id: 'ch6-m2', chapter: 6, title: 'Metode HPP', type: 'quiz',
    topics: ['hpp'], difficulty: 'hard', count: 7, passThreshold: 70, mandatory: true, npc: 'finn',
    icon: 'hq', description: 'Hitung HPP dan susun jurnal gabungan.',
  },
  'ch6-boss': {
    id: 'ch6-boss', chapter: 6, title: 'Stock Opname Rush', type: 'game', gameId: 'stock-opname',
    topics: ['ikhtisar-laba-rugi', 'hpp'], difficulty: 'hard', passThreshold: 70, mandatory: true, npc: 'finn',
    icon: 'hq', description: 'Selesaikan penyesuaian persediaan dengan dua metode.',
  },
};

export function getMission(id) {
  return MISSIONS[id] || null;
}

export function getMissionsForChapter(chapterId) {
  return Object.values(MISSIONS).filter((m) => m.chapter === Number(chapterId));
}

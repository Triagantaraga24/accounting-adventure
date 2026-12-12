// Six world-map locations. Learning content is distributed across chapters.
// Each chapter lists its missions (see missions.js) and unlock requirements.
export const CHAPTERS = [
  {
    id: 1,
    key: 'academy',
    location: 'Accounting Academy',
    title: 'Chapter 1 — Accounting Academy',
    topic: 'Pengantar Jurnal Penyesuaian',
    topics: ['intro'],
    npc: 'alex',
    icon: 'academy',
    color: '#60A5FA',
    tagline: 'Tempat semuanya dimulai.',
    description:
      'Akademi tempat para akuntan muda belajar dasar-dasar jurnal penyesuaian sebelum terjun ke lapangan.',
    order: 1,
    requiredChapter: 0,
    missionIds: ['ch1-m1', 'ch1-m2', 'ch1-boss'],
    gameId: 'journal-puzzle',
    reward: { xp: 200, coins: 100, item: 'badge-academy' },
    unlockText: 'Tersedia sejak awal.',
  },
  {
    id: 2,
    key: 'warehouse',
    location: 'Inventory Warehouse',
    title: 'Chapter 2 — Inventory Warehouse',
    topic: 'Penyesuaian Perlengkapan',
    topics: ['perlengkapan'],
    npc: 'max',
    icon: 'warehouse',
    color: '#F59E0B',
    tagline: 'Perlengkapan hilang? Selidiki!',
    description:
      'Gudang penuh perlengkapan kantor. Max butuh bantuan mencocokkan catatan dengan sisa barang yang benar-benar ada.',
    order: 2,
    requiredChapter: 1,
    missionIds: ['ch2-m1', 'ch2-m2', 'ch2-boss'],
    gameId: 'inventory-detective',
    reward: { xp: 250, coins: 120, item: 'badge-warehouse' },
    unlockText: 'Selesaikan seluruh misi Chapter 1.',
  },
  {
    id: 3,
    key: 'tower',
    location: 'Asset Management Tower',
    title: 'Chapter 3 — Asset Management Tower',
    topic: 'Penyesuaian Harta Tetap (Penyusutan)',
    topics: ['penyusutan'],
    npc: 'luna',
    icon: 'tower',
    color: '#8B5CF6',
    tagline: 'Aset menua, catatan harus update.',
    description:
      'Menara pengelola aset. Peralatan, kendaraan, dan mesin perlu disusutkan agar nilainya mencerminkan kondisi nyata.',
    order: 3,
    requiredChapter: 2,
    missionIds: ['ch3-m1', 'ch3-m2', 'ch3-boss'],
    gameId: 'depreciation-tycoon',
    reward: { xp: 300, coins: 140, item: 'badge-tower' },
    unlockText: 'Selesaikan seluruh misi Chapter 2.',
  },
  {
    id: 4,
    key: 'revenue',
    location: 'Revenue District',
    title: 'Chapter 4 — Revenue District',
    topic: 'Beban & Pendapatan yang Perlu Disesuaikan',
    topics: ['beban-belum-dibayar', 'beban-dibayar-di-muka', 'pendapatan-masih-diterima', 'pendapatan-diterima-di-muka'],
    npc: 'luna',
    icon: 'district',
    color: '#22C55E',
    tagline: 'Waktu adalah uang. Catat dengan tepat!',
    description:
      'Distrik sibuk penuh transaksi. Beban dibayar dimuka, beban belum dibayar, hingga pendapatan yang timing-nya harus disesuaikan.',
    order: 4,
    requiredChapter: 3,
    missionIds: ['ch4-m1', 'ch4-m2', 'ch4-m3', 'ch4-m4', 'ch4-boss'],
    gameId: 'adjustment-rush',
    reward: { xp: 400, coins: 180, item: 'badge-revenue' },
    unlockText: 'Selesaikan seluruh misi Chapter 3.',
  },
  {
    id: 5,
    key: 'detective',
    location: 'Detective Investigation Office',
    title: 'Chapter 5 — Detective Investigation Office',
    topic: 'Koreksi Kesalahan Pencatatan',
    topics: ['koreksi'],
    npc: 'vera',
    icon: 'detective',
    color: '#EF4444',
    tagline: 'Setiap kesalahan meninggalkan jejak.',
    description:
      'Kantor investigasi. Vera menemukan jurnal yang salah catat. Temukan kesalahannya dan susun jurnal koreksi yang benar.',
    order: 5,
    requiredChapter: 4,
    missionIds: ['ch5-m1', 'ch5-m2', 'ch5-boss'],
    gameId: 'accounting-detective',
    reward: { xp: 350, coins: 160, item: 'badge-detective' },
    unlockText: 'Selesaikan seluruh misi Chapter 4.',
  },
  {
    id: 6,
    key: 'crisis',
    location: 'Financial Crisis Headquarters',
    title: 'Chapter 6 — Financial Crisis HQ',
    topic: 'Penyesuaian Persediaan & Laporan Akhir',
    topics: ['ikhtisar-laba-rugi', 'hpp'],
    npc: 'finn',
    icon: 'hq',
    color: '#172554',
    tagline: 'Pertarungan terakhir menuju tutup buku.',
    description:
      'Markas besar FINOVA. Persediaan barang dagang harus disesuaikan dengan dua metode sebelum laporan akhir disahkan.',
    order: 6,
    requiredChapter: 5,
    missionIds: ['ch6-m1', 'ch6-m2', 'ch6-boss'],
    gameId: 'stock-opname',
    reward: { xp: 500, coins: 220, item: 'badge-crisis' },
    unlockText: 'Selesaikan seluruh misi Chapter 5.',
  },
];

export const FINAL_BOSS = {
  id: 7,
  key: 'final-boss',
  location: 'The Last Financial Report',
  title: 'Final Boss — The Last Financial Report',
  npc: 'finn',
  glitchNpc: 'glitch',
  icon: 'boss',
  color: '#F59E0B',
  requiredChapter: 6,
  unlockText: 'Selesaikan seluruh misi Chapter 6 untuk membuka Final Boss.',
  reward: { xp: 600, coins: 300, item: 'title-savior' },
};

export function getChapter(id) {
  return CHAPTERS.find((c) => c.id === Number(id)) || null;
}

export function getChapterByKey(key) {
  return CHAPTERS.find((c) => c.key === key) || null;
}

export const TOTAL_CHAPTERS = CHAPTERS.length;

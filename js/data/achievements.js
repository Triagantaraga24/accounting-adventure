// Achievements. Each has a test(state) predicate evaluated after every result.
export const ACHIEVEMENTS = [
  {
    id: 'first-mission',
    name: 'First Mission',
    description: 'Selesaikan misi pertamamu.',
    icon: 'flag',
    reward: { xp: 30, coins: 20 },
    test: (s) => Object.values(s.progress.missions).some((m) => m.passed),
  },
  {
    id: 'perfect-accountant',
    name: 'Perfect Accountant',
    description: 'Dapatkan skor sempurna (100) pada satu misi.',
    icon: 'star',
    reward: { xp: 60, coins: 40 },
    test: (s) => Object.values(s.progress.missions).some((m) => m.passed && m.bestScore >= 100),
  },
  {
    id: 'journal-master',
    name: 'Journal Master',
    description: 'Raih skor minimal 90 di Journal Puzzle Master.',
    icon: 'book',
    reward: { xp: 60, coins: 50 },
    test: (s) => (s.progress.games['journal-puzzle']?.bestScore || 0) >= 90,
  },
  {
    id: 'inventory-detective',
    name: 'Inventory Detective',
    description: 'Selesaikan Inventory Detective dengan skor minimal 70.',
    icon: 'search',
    reward: { xp: 50, coins: 40 },
    test: (s) => (s.progress.games['inventory-detective']?.bestScore || 0) >= 70,
  },
  {
    id: 'depreciation-expert',
    name: 'Depreciation Expert',
    description: 'Raih skor minimal 80 di Depreciation Tycoon.',
    icon: 'chart',
    reward: { xp: 60, coins: 50 },
    test: (s) => (s.progress.games['depreciation-tycoon']?.bestScore || 0) >= 80,
  },
  {
    id: 'error-hunter',
    name: 'Error Hunter',
    description: 'Temukan kesalahan pencatatan dengan skor minimal 80 di Accounting Detective.',
    icon: 'magnifier',
    reward: { xp: 60, coins: 50 },
    test: (s) => (s.progress.games['accounting-detective']?.bestScore || 0) >= 80,
  },
  {
    id: 'speed-calculator',
    name: 'Speed Calculator',
    description: 'Raih skor minimal 80 di Adjustment Rush (mode berwaktu).',
    icon: 'bolt',
    reward: { xp: 60, coins: 50 },
    test: (s) => !!s.progress.stats.flags.speedCalculator,
  },
  {
    id: 'combo-king',
    name: 'Combo King',
    description: 'Capai combo 10x berturut-turut dalam satu sesi.',
    icon: 'fire',
    reward: { xp: 70, coins: 60 },
    test: (s) => !!s.progress.stats.flags.comboKing,
  },
  {
    id: 'no-mistake-run',
    name: 'No Mistake Run',
    description: 'Selesaikan satu permainan tanpa satu pun kesalahan.',
    icon: 'shield',
    reward: { xp: 80, coins: 70 },
    test: (s) => !!s.progress.stats.flags.noMistakeRun,
  },
  {
    id: 'boss-slayer',
    name: 'Boss Slayer',
    description: 'Kalahkan GLITCH di Final Boss.',
    icon: 'crown',
    reward: { xp: 150, coins: 120 },
    test: (s) => !!s.progress.finalBoss.completed,
  },
  {
    id: 'financial-savior',
    name: 'Financial Savior',
    description: 'Selesaikan semua chapter dan Final Boss.',
    icon: 'trophy',
    reward: { xp: 250, coins: 200 },
    test: (s) =>
      [1, 2, 3, 4, 5, 6].every((id) => s.progress.chapters[id]?.completed) &&
      !!s.progress.finalBoss.completed,
  },
];

export function getAchievement(id) {
  return ACHIEVEMENTS.find((a) => a.id === id) || null;
}

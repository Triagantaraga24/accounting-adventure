// Daily and special quests. Daily quests reset by device local date.
export const DAILY_QUESTS = [
  {
    id: 'daily-journals',
    title: 'Selesaikan 3 soal jurnal',
    description: 'Jawab minimal 3 soal bertipe jurnal hari ini.',
    metric: 'journalsToday',
    target: 3,
    reward: { xp: 40, coins: 25 },
  },
  {
    id: 'daily-minigame',
    title: 'Selesaikan 1 mini-game',
    description: 'Mainkan dan selesaikan satu mini-game hari ini.',
    metric: 'minigamesToday',
    target: 1,
    reward: { xp: 50, coins: 30 },
  },
  {
    id: 'daily-accuracy',
    title: 'Akurasi harian 80%',
    description: 'Capai akurasi minimal 80% dari soal yang dijawab hari ini (minimal 5 soal).',
    metric: 'accuracyToday',
    target: 80,
    reward: { xp: 60, coins: 35 },
  },
  {
    id: 'daily-balanced',
    title: 'Jurnal seimbang',
    description: 'Selesaikan satu jurnal dengan total debit dan kredit seimbang hari ini.',
    metric: 'balancedToday',
    target: 1,
    reward: { xp: 45, coins: 25 },
  },
];

export const SPECIAL_QUESTS = [
  {
    id: 'special-chapters',
    title: 'Tuntaskan Semua Chapter',
    description: 'Selesaikan seluruh enam chapter di peta dunia.',
    metric: 'chaptersDone',
    target: 6,
    reward: { xp: 200, coins: 150 },
  },
  {
    id: 'special-achievements',
    title: 'Kolektor Achievement',
    description: 'Buka seluruh achievement yang tersedia.',
    metric: 'achievementsUnlocked',
    target: 11,
    reward: { xp: 250, coins: 200 },
  },
  {
    id: 'special-boss',
    title: 'Kalahkan GLITCH',
    description: 'Selesaikan Final Boss The Last Financial Report.',
    metric: 'bossDone',
    target: 1,
    reward: { xp: 300, coins: 250 },
  },
  {
    id: 'special-all-games',
    title: 'Semua Mini-Game Dimainkan',
    description: 'Mainkan ketujuh mini-game minimal satu kali.',
    metric: 'gamesPlayed',
    target: 7,
    reward: { xp: 180, coins: 120 },
  },
];

export function getDailyQuest(id) {
  return DAILY_QUESTS.find((q) => q.id === id) || null;
}

export function getSpecialQuest(id) {
  return SPECIAL_QUESTS.find((q) => q.id === id) || null;
}

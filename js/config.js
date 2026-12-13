// Central game configuration. Tune gameplay and progression here.
export const CONFIG = {
  APP_NAME: 'Accounting Adventure',
  SUBTITLE: 'The Last Financial Report',
  VERSION: '1.0.0',
  STORAGE_KEY: 'accounting-adventure:save',
  SAVE_VERSION: 1,
  LEADERBOARD_KEY: 'accounting-adventure:leaderboard',

  // XP economy
  XP: {
    correctAnswer: 20,
    correctCalculation: 30,
    perfectJournal: 50,
    missionCompletion: 100,
    bossCompletion: 300,
    dailyQuest: 50,
    achievement: 25,
    levelUpCoins: 75,
  },

  COINS: {
    perMission: 40,
    perPerfect: 30,
    perBoss: 150,
  },

  ASSESSMENT: {
    passThreshold: 70, // percent accuracy needed to mark a mission complete
    bonusThreshold: 90,
  },

  DIFFICULTY: {
    easy: { key: 'easy', label: 'Mudah', xpMultiplier: 1, coinMultiplier: 1, timeScale: 1.35 },
    medium: { key: 'medium', label: 'Sedang', xpMultiplier: 1.25, coinMultiplier: 1.15, timeScale: 1 },
    hard: { key: 'hard', label: 'Sulit', xpMultiplier: 1.5, coinMultiplier: 1.3, timeScale: 0.8 },
  },

  LEVELS: [
    { level: 1, title: 'Intern Accountant', minXp: 0 },
    { level: 2, title: 'Junior Accountant', minXp: 200 },
    { level: 3, title: 'Accounting Assistant', minXp: 500 },
    { level: 4, title: 'Financial Specialist', minXp: 900 },
    { level: 5, title: 'Senior Accountant', minXp: 1400 },
    { level: 6, title: 'Accounting Expert', minXp: 2000 },
    { level: 7, title: 'Financial Analyst', minXp: 2700 },
    { level: 8, title: 'Finance Manager', minXp: 3500 },
    { level: 9, title: 'Chief Accountant', minXp: 4400 },
    { level: 10, title: 'CFO Mastermind', minXp: 5500 },
  ],

  GENDERS: [
    { key: 'male', label: 'Laki-laki' },
    { key: 'female', label: 'Perempuan' },
  ],

  AVATARS: [
    { key: 'accountant', name: 'Young Accountant', gender: 'male' },
    { key: 'strategist', name: 'Business Strategist', gender: 'male' },
    { key: 'detective', name: 'Financial Detective', gender: 'male' },
    { key: 'specialist', name: 'Office Specialist', gender: 'male' },
    { key: 'executive', name: 'Corporate Executive', gender: 'male' },
    { key: 'accountant-f', name: 'Young Accountant', gender: 'female' },
    { key: 'strategist-f', name: 'Business Strategist', gender: 'female' },
    { key: 'detective-f', name: 'Financial Detective', gender: 'female' },
    { key: 'specialist-f', name: 'Office Specialist', gender: 'female' },
    { key: 'executive-f', name: 'Corporate Executive', gender: 'female' },
  ],

  AVATAR_COLORS: [
    '#F59E0B', '#60A5FA', '#22C55E', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#172554',
  ],

  NICKNAME: { min: 3, max: 16 },
  VOLUME_DEFAULT: 0.6,
};

// Registry of all mini-games. Pages load a game module by id.
import * as journalPuzzle from './journal-puzzle.js';
import * as inventoryDetective from './inventory-detective.js';
import * as depreciationTycoon from './depreciation-tycoon.js';
import * as accountingDetective from './accounting-detective.js';
import * as adjustmentRush from './adjustment-rush.js';
import * as stockOpname from './stock-opname.js';
import * as battleArena from './battle-arena.js';
import * as finalBoss from './final-boss.js';

export const GAMES = {
  'journal-puzzle': journalPuzzle,
  'inventory-detective': inventoryDetective,
  'depreciation-tycoon': depreciationTycoon,
  'accounting-detective': accountingDetective,
  'adjustment-rush': adjustmentRush,
  'stock-opname': stockOpname,
  'battle-arena': battleArena,
  'final-boss': finalBoss,
};

export function getGame(id) {
  return GAMES[id] || null;
}

export const GAME_LIST = Object.values(GAMES).map((mod) => mod.meta);

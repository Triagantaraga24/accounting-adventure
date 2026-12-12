// Question selection + shared session helpers used by quiz and mini-games.
import { QUESTIONS } from '../data/questions.js';
import { shuffle } from '../utils/randomizer.js';
import { percent } from './scoring-system.js';

export function selectQuestions({ topics = null, difficulty = null, count = 5, types = null } = {}) {
  let base = QUESTIONS.slice();
  if (types) base = base.filter((q) => types.includes(q.type));
  const topicPool = topics ? base.filter((q) => topics.includes(q.topic)) : base;

  let chosen = [];
  if (difficulty) {
    const exact = shuffle(topicPool.filter((q) => q.difficulty === difficulty));
    chosen = exact;
    if (chosen.length < count) {
      const rest = shuffle(topicPool.filter((q) => q.difficulty !== difficulty));
      chosen = chosen.concat(rest);
    }
  } else {
    chosen = shuffle(topicPool);
  }

  if (chosen.length < count) {
    const extra = shuffle(base.filter((q) => !chosen.includes(q)));
    chosen = chosen.concat(extra);
  }
  return chosen.slice(0, count);
}

export function selectJournalQuestions({ topics = null, difficulty = null, count = 3 } = {}) {
  return selectQuestions({ topics, difficulty, count, types: ['journal'] });
}

export function buildQuizResult(answers) {
  const total = answers.length;
  const correct = answers.filter((a) => a.correct).length;
  return { answers, total, correct, score: percent(correct, total) };
}

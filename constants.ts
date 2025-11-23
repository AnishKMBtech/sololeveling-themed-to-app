
import { PlayerStats, QuestItem } from './types';

export const INITIAL_STATS: PlayerStats = {
  name: "Player",
  level: 1,
  xp: 0,
  xpToNextLevel: 100,
  strength: 10,
  agility: 10,
  intelligence: 10,
  vitality: 10,
  perception: 10,
  hp: 100,
  maxHp: 100,
  mp: 50,
  maxMp: 50,
  title: "None",
  job: "None"
};

export const INITIAL_QUESTS: QuestItem[] = [
  { id: 'q1', title: 'Push-ups', current: 0, required: 100, completed: false, unit: 'reps' },
  { id: 'q2', title: 'Sit-ups', current: 0, required: 100, completed: false, unit: 'reps' },
  { id: 'q3', title: 'Squats', current: 0, required: 100, completed: false, unit: 'reps' },
  { id: 'q4', title: 'Running', current: 0, required: 10, completed: false, unit: 'km' },
];

// Sound simulation constants (since we can't load external mp3 easily)
export const SOUNDS = {
  PING: 'PING',
  LEVEL_UP: 'LEVEL_UP',
  CLICK: 'CLICK',
  ERROR: 'ERROR'
};

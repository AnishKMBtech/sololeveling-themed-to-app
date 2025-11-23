
export interface QuestItem {
  id: string;
  title: string;
  current: number;
  required?: number; // Optional. If undefined/0, it's a checkbox task.
  completed: boolean;
  unit: string;
  deadline?: string; // HH:MM format
  dueDate?: string; // YYYY-MM-DD format
}

export interface PlayerStats {
  name: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  strength: number;
  agility: number;
  intelligence: number;
  vitality: number;
  perception: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  title: string;
  job: string;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  statsSnapshot: PlayerStats;
  completedQuests: { title: string; count: number }[];
  completionRate: number; // 0-100
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface AISettings {
  apiKeys: string[];
  model: string;
}

export enum AppScreen {
  BOOT = 'BOOT',
  ONBOARDING = 'ONBOARDING',
  INTRO_ALERT = 'INTRO_ALERT',
  DASHBOARD = 'DASHBOARD',
  LEVEL_UP = 'LEVEL_UP',
  PENALTY_ZONE = 'PENALTY_ZONE'
}

export type TabView = 'QUESTS' | 'STATUS' | 'CALENDAR' | 'IGIRIS';

export interface NotificationSettings {
  enabled: boolean;
  times: string[];
}

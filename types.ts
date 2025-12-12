
export enum Priority {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export enum TaskStatus {
  BACKLOG = 'BACKLOG',
  TODAY = 'TODAY',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

export enum GoalType {
  BUSINESS = 'BUSINESS',
  HEALTH = 'HEALTH',
  LEARNING = 'LEARNING',
  LIFE = 'LIFE',
}

export interface Goal {
  id: string;
  title: string;
  type: GoalType;
  deadline: string;
  progress: number; // 0-100
}

export interface Project {
  id: string;
  goalId: string;
  title: string;
  deadline: string;
}

export interface Task {
  id: string;
  projectId?: string;
  title: string;
  priority: Priority;
  status: TaskStatus;
  estimatedMinutes: number;
  completedAt?: string;
  isNonNegotiable?: boolean;
}

export interface FocusSession {
  id: string;
  taskId: string;
  startTime: string;
  durationMinutes: number;
  completed: boolean;
}

export interface ReviewEntry {
  id: string;
  date: string;
  cadence: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
  answers: {
    q1: string;
    q2: string;
    q3: string;
  };
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  isFocusBlock: boolean;
}

export interface UserStats {
  totalFocusMinutes: number;
  sessionsCompleted: number;
  currentStreak: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isToolCall?: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl?: string;
  occupation?: string;
  mainGoal?: string; // "North Star"
  onboardingCompleted: boolean;
  skippedOnboarding: boolean;
}

import { Priority, GoalType } from "./types";

export const DEFAULT_FOCUS_DURATION = 25 * 60; // 25 minutes in seconds
export const SHORT_BREAK_DURATION = 5 * 60;
export const LONG_BREAK_DURATION = 15 * 60;

export const PRIORITY_COLORS = {
  [Priority.HIGH]: "text-red-400 bg-red-900/20 border-red-800",
  [Priority.MEDIUM]: "text-yellow-400 bg-yellow-900/20 border-yellow-800",
  [Priority.LOW]: "text-blue-400 bg-blue-900/20 border-blue-800",
};

export const GOAL_COLORS = {
  [GoalType.BUSINESS]: "text-emerald-400",
  [GoalType.HEALTH]: "text-rose-400",
  [GoalType.LEARNING]: "text-sky-400",
  [GoalType.LIFE]: "text-violet-400",
};

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Goal, Project, Task, FocusSession, UserStats, GoalType, Priority, TaskStatus, CalendarEvent, ReviewEntry } from '../types';

interface StoreContextType {
  goals: Goal[];
  projects: Project[];
  tasks: Task[];
  sessions: FocusSession[];
  reviews: ReviewEntry[];
  stats: UserStats;
  events: CalendarEvent[];
  addTask: (task: Task) => void;
  addGoal: (goal: Goal) => void;
  addProject: (project: Project) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteGoal: (id: string) => void;
  deleteProject: (id: string) => void;
  deleteTask: (id: string) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  completeTask: (id: string) => void;
  recordSession: (session: FocusSession) => void;
  addReview: (review: ReviewEntry) => void;
  getRecommendedTasks: () => Task[];
  seedData: (goals: Goal[], projects: Project[], tasks: Task[]) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

// SEED DATA: High-Performance / Personal Growth (Generic yet Potent)
const INITIAL_GOALS: Goal[] = [
  { id: 'g1', title: 'Construct Iron Physique', type: GoalType.HEALTH, deadline: '2024-12-31', progress: 35 },
  { id: 'g2', title: 'Achieve Financial Sovereignty', type: GoalType.BUSINESS, deadline: '2025-06-01', progress: 20 },
];

const INITIAL_PROJECTS: Project[] = [
  { id: 'p1', goalId: 'g1', title: 'Sleep & Recovery Optimization', deadline: '2024-06-30' },
  { id: 'p2', goalId: 'g2', title: 'High-Income Skill Acquisition', deadline: '2024-08-15' },
  { id: 'p3', goalId: 'g1', title: 'Strength Protocol Alpha', deadline: '2024-05-01' },
];

const INITIAL_TASKS: Task[] = [
  { id: 't1', projectId: 'p2', title: 'Deep Work Block: Skill Study', priority: Priority.HIGH, status: TaskStatus.TODAY, estimatedMinutes: 90, isNonNegotiable: true },
  { id: 't2', projectId: 'p1', title: 'Morning Sunlight View (15m)', priority: Priority.HIGH, status: TaskStatus.TODAY, estimatedMinutes: 15 },
  { id: 't3', projectId: 'p2', title: 'Audit Weekly Expenses', priority: Priority.MEDIUM, status: TaskStatus.BACKLOG, estimatedMinutes: 45 },
  { id: 't4', projectId: 'p3', title: 'Zone 2 Cardio Session', priority: Priority.MEDIUM, status: TaskStatus.DONE, estimatedMinutes: 45, completedAt: '2024-05-10T08:00:00Z' },
  { id: 't5', projectId: 'p1', title: 'Design Evening Down-regulation', priority: Priority.LOW, status: TaskStatus.BACKLOG, estimatedMinutes: 30 },
];

const MOCK_EVENTS: CalendarEvent[] = [
  { id: 'e1', title: 'Deep Work Block', start: new Date(new Date().setHours(8, 0, 0, 0)), end: new Date(new Date().setHours(10, 0, 0, 0)), isFocusBlock: true },
  { id: 'e2', title: 'Physical Training', start: new Date(new Date().setHours(17, 0, 0, 0)), end: new Date(new Date().setHours(18, 30, 0, 0)), isFocusBlock: false },
];

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Initialize state from localStorage or seed data
  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('goals');
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('projects');
    return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
  });
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });
  const [sessions, setSessions] = useState<FocusSession[]>(() => {
    const saved = localStorage.getItem('sessions');
    return saved ? JSON.parse(saved) : [];
  });
  const [reviews, setReviews] = useState<ReviewEntry[]>(() => {
    const saved = localStorage.getItem('reviews');
    return saved ? JSON.parse(saved) : [];
  });
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('stats');
    return saved ? JSON.parse(saved) : {
      totalFocusMinutes: 0,
      sessionsCompleted: 0,
      currentStreak: 0,
    };
  });
  const [events] = useState<CalendarEvent[]>(MOCK_EVENTS);

  // Persistence Effects
  useEffect(() => localStorage.setItem('goals', JSON.stringify(goals)), [goals]);
  useEffect(() => localStorage.setItem('projects', JSON.stringify(projects)), [projects]);
  useEffect(() => localStorage.setItem('tasks', JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem('sessions', JSON.stringify(sessions)), [sessions]);
  useEffect(() => localStorage.setItem('reviews', JSON.stringify(reviews)), [reviews]);
  useEffect(() => localStorage.setItem('stats', JSON.stringify(stats)), [stats]);

  const addTask = (task: Task) => {
    setTasks(prev => [...prev, task]);
  };

  const addGoal = (goal: Goal) => {
    setGoals(prev => [...prev, goal]);
  };

  const addProject = (project: Project) => {
    setProjects(prev => [...prev, project]);
  };

  const updateGoal = (id: string, updates: Partial<Goal>) => {
    setGoals(prev => prev.map(g => (g.id === id ? { ...g, ...updates } : g)));
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects(prev => prev.map(p => (p.id === id ? { ...p, ...updates } : p)));
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, ...updates } : t)));
  };

  const completeTask = (id: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, status: TaskStatus.DONE, completedAt: new Date().toISOString() } : t
    ));
  };

  const recordSession = (session: FocusSession) => {
    setSessions(prev => [...prev, session]);
    setStats(prev => ({
      ...prev,
      sessionsCompleted: prev.sessionsCompleted + 1,
      totalFocusMinutes: prev.totalFocusMinutes + session.durationMinutes
    }));
  };

  const addReview = (review: ReviewEntry) => {
    setReviews(prev => [review, ...prev]);
  };

  const seedData = (newGoals: Goal[], newProjects: Project[], newTasks: Task[]) => {
    setGoals(newGoals);
    setProjects(newProjects);
    setTasks(newTasks);
    // Optionally reset stats here if a user re-seeds, or keep them.
    setStats({
      totalFocusMinutes: 0,
      sessionsCompleted: 0,
      currentStreak: 0
    });
  };

  // Improved Recommendation Engine: Returns ordered list
  const getRecommendedTasks = (): Task[] => {
    const todoTasks = tasks.filter(t => t.status !== TaskStatus.DONE);
    
    // Sort logic: 
    // 1. TODAY status
    // 2. Non-negotiable
    // 3. Priority
    return todoTasks.sort((a, b) => {
      // Prioritize TODAY
      if (a.status === TaskStatus.TODAY && b.status !== TaskStatus.TODAY) return -1;
      if (a.status !== TaskStatus.TODAY && b.status === TaskStatus.TODAY) return 1;

      // Prioritize Non-negotiable
      if (a.isNonNegotiable && !b.isNonNegotiable) return -1;
      if (!a.isNonNegotiable && b.isNonNegotiable) return 1;
      
      const pMap = { [Priority.HIGH]: 3, [Priority.MEDIUM]: 2, [Priority.LOW]: 1 };
      return pMap[b.priority] - pMap[a.priority];
    });
  };

  return (
    <StoreContext.Provider value={{
      goals,
      projects,
      tasks,
      sessions,
      reviews,
      stats,
      events,
      addTask,
      addGoal,
      addProject,
      updateGoal,
      updateProject,
      deleteGoal,
      deleteProject,
      deleteTask,
      updateTask,
      completeTask,
      recordSession,
      addReview,
      getRecommendedTasks,
      seedData
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
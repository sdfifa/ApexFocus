import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Play, TrendingUp, Calendar as CalIcon, AlertTriangle, Plus, RefreshCw, Zap, Trophy, Flame, ChevronRight, Activity, Clock, LogOut } from 'lucide-react';
import { TaskStatus, Priority } from '../types';
import { motion } from 'framer-motion';

interface DashboardProps {
  onStartFocus: (taskId?: string) => void;
}

const PRIORITY_STYLES = {
  [Priority.HIGH]: "text-red-400 border-red-900/50 bg-red-950/30",
  [Priority.MEDIUM]: "text-amber-400 border-amber-900/50 bg-amber-950/30",
  [Priority.LOW]: "text-blue-400 border-blue-900/50 bg-blue-950/30",
};

const calculateTier = (totalMinutes: number) => {
    const hours = totalMinutes / 60;
    if (hours >= 1000) return { name: 'TITAN', color: 'text-purple-500', bg: 'bg-purple-950/30 border-purple-800' };
    if (hours >= 200) return { name: 'SAVAGE', color: 'text-red-500', bg: 'bg-red-950/30 border-red-800' };
    if (hours >= 50) return { name: 'OPERATOR', color: 'text-blue-500', bg: 'bg-blue-950/30 border-blue-800' };
    return { name: 'TOURIST', color: 'text-zinc-500', bg: 'bg-zinc-900 border-zinc-800' };
};

export const Dashboard: React.FC<DashboardProps> = ({ onStartFocus }) => {
  const { user, logout } = useAuth();
  const { stats, tasks, events, getRecommendedTasks, completeTask, addTask } = useStore();
  const [recIndex, setRecIndex] = useState(0);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  
  // New Task Form
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskMins, setNewTaskMins] = useState(25);
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>(Priority.MEDIUM);

  // Listen for global focus events from other components (like Goals)
  useEffect(() => {
    const handleFocusEvent = (e: any) => {
        if(e.detail && e.detail.taskId) {
            onStartFocus(e.detail.taskId);
        }
    };
    window.addEventListener('START_FOCUS_SESSION', handleFocusEvent);
    return () => window.removeEventListener('START_FOCUS_SESSION', handleFocusEvent);
  }, [onStartFocus]);

  const recommendedTasks = getRecommendedTasks();
  const recommendedTask = recommendedTasks[recIndex % recommendedTasks.length] || null;

  const todayTasks = tasks.filter(t => t.status === TaskStatus.TODAY);
  
  const DAILY_GOAL_MINUTES = 240; 
  const volumeScore = Math.min(Math.round((stats.totalFocusMinutes / DAILY_GOAL_MINUTES) * 100), 100);
  const currentTier = calculateTier(stats.totalFocusMinutes);

  useEffect(() => {
    if (recIndex >= recommendedTasks.length) {
      setRecIndex(0);
    }
  }, [tasks.length, recommendedTasks.length, recIndex]);

  const handleDiffTask = () => {
    if (recommendedTasks.length > 1) {
      setRecIndex(prev => (prev + 1) % recommendedTasks.length);
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    addTask({
      id: Date.now().toString(),
      title: newTaskTitle,
      status: TaskStatus.TODAY,
      priority: newTaskPriority,
      estimatedMinutes: newTaskMins,
      isNonNegotiable: false,
    });
    
    setNewTaskTitle('');
    setNewTaskMins(25);
    setIsAddTaskOpen(false);
  };

  // Check if recommended task aligns with user's North Star
  const isAligned = recommendedTask && user?.mainGoal && 
    (recommendedTask.title.toLowerCase().includes(user.mainGoal.split(' ')[0].toLowerCase()) || 
     user.mainGoal.toLowerCase().includes('scale') && recommendedTask.title.toLowerCase().includes('sales'));

  return (
    <div className="space-y-6 md:space-y-8 max-w-[1400px] mx-auto pb-10">
      {/* COMMAND HEADER (Compact for Mobile) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-zinc-900 pb-4 md:pb-6 gap-4">
        <div className="flex justify-between items-start w-full md:w-auto">
            <div>
              <div className="flex items-center gap-2 text-zinc-500 mb-1">
                 <Activity size={12} className="animate-pulse text-primary-500" />
                 <span className="text-[9px] md:text-[10px] uppercase tracking-widest font-mono">System Operational</span>
              </div>
              <h2 className="text-2xl md:text-4xl font-black text-white tracking-tight uppercase italic leading-none">Command Center</h2>
              <div className="flex items-center gap-2 mt-2 md:mt-1">
                  <span className="text-white font-bold text-xs md:text-sm uppercase tracking-wide">{user?.name || 'OPERATOR'}</span>
                  <span className="text-zinc-700 text-xs">/</span>
                  <span className="text-zinc-500 font-mono text-[10px] md:text-sm uppercase tracking-wide">{user?.occupation || 'UNIT_1'}</span>
              </div>
            </div>
            
            {/* MOBILE ONLY: LOGOUT */}
            <button 
                onClick={logout}
                className="lg:hidden p-2 text-zinc-600 hover:text-red-500 transition-colors"
                title="Disconnect"
            >
                <LogOut size={20} />
            </button>
        </div>
        
        {/* Compact Stats Grid for Mobile */}
        <div className="flex items-center gap-4 border-t md:border-t-0 border-zinc-900 pt-3 md:pt-0">
            <div className="text-left md:text-right">
                <span className="block text-[9px] md:text-[10px] text-zinc-500 uppercase tracking-widest">Status</span>
                <div className={`px-2 py-0.5 md:px-3 md:py-1 rounded text-[10px] md:text-xs font-bold border mt-1 ${currentTier.bg} ${currentTier.color} inline-flex items-center gap-2`}>
                   {currentTier.name}
                </div>
            </div>
            <div className="h-6 md:h-8 w-[1px] bg-zinc-900"></div>
            <div className="text-left md:text-right">
                <span className="block text-[9px] md:text-[10px] text-zinc-500 uppercase tracking-widest">Lifetime Vol</span>
                <span className="text-lg md:text-xl font-mono font-bold text-white">{(stats.totalFocusMinutes / 60).toFixed(1)}<span className="text-xs md:text-sm text-zinc-600">h</span></span>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* PRIME DIRECTIVE (RECOMMENDATION) */}
        <Card className="col-span-1 md:col-span-2 relative border-zinc-800 bg-zinc-950 order-1">
            {/* Ambient Glow */}
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                <Zap size={200} />
            </div>
            
            <div className="p-5 md:p-8 relative z-10">
                <div className="flex flex-wrap items-center gap-2 mb-4 md:mb-6">
                   <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"></div>
                   <h3 className="text-[10px] md:text-xs font-bold text-amber-500 uppercase tracking-[0.2em]">Highest Leverage Action</h3>
                   {isAligned && <span className="ml-2 text-[9px] bg-amber-500/10 text-amber-500 px-1 border border-amber-500/30 whitespace-nowrap">NORTH STAR ALIGNED</span>}
                </div>
                
                {recommendedTask ? (
                    <div className="space-y-6 md:space-y-8">
                        <div>
                            <h4 className="text-2xl md:text-4xl font-black text-white mb-3 md:mb-4 leading-[1.1] max-w-2xl">
                                {recommendedTask.title}
                            </h4>
                            <div className="flex flex-wrap items-center gap-2 md:gap-3">
                                <span className={`px-2 py-1 text-[9px] md:text-[10px] font-bold uppercase border rounded-sm ${PRIORITY_STYLES[recommendedTask.priority]}`}>
                                    {recommendedTask.priority}
                                </span>
                                <span className="px-2 py-1 text-[9px] md:text-[10px] font-bold uppercase border border-zinc-800 bg-zinc-900 text-zinc-400 rounded-sm font-mono flex items-center gap-1">
                                    <Clock size={10} /> {recommendedTask.estimatedMinutes}m EST
                                </span>
                                {recommendedTask.isNonNegotiable && <span className="text-red-500 text-[9px] md:text-[10px] font-bold uppercase tracking-wider animate-pulse">● CRITICAL</span>}
                            </div>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                            <Button 
                                onClick={() => onStartFocus(recommendedTask.id)} 
                                className="bg-white text-black hover:bg-zinc-200 border-none h-12 md:h-14 px-6 md:px-8 text-xs md:text-sm gap-2 shadow-[0_0_20px_rgba(255,255,255,0.15)] w-full sm:w-auto"
                            >
                                <Play size={16} fill="currentColor" /> INITIATE SEQUENCE
                            </Button>
                            
                            <Button 
                              variant="outline" 
                              onClick={handleDiffTask}
                              disabled={recommendedTasks.length <= 1}
                              className="h-12 md:h-14 gap-2 w-full sm:w-auto text-xs md:text-sm"
                            >
                              <RefreshCw size={14} /> RE-CALIBRATE
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-12 md:py-16 border border-dashed border-zinc-800 rounded bg-zinc-900/20">
                        <p className="text-zinc-500 mb-6 font-mono text-sm uppercase">Directive Queue Empty</p>
                        <Button variant="outline" onClick={() => setIsAddTaskOpen(true)}>Initialize New Directive</Button>
                    </div>
                )}
            </div>
        </Card>

        {/* METRICS HUD - Order changed for mobile flow */}
        <Card className="flex flex-col justify-between p-5 md:p-6 bg-black border-zinc-800 order-3 md:order-2">
            <div>
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-6 border-b border-zinc-900 pb-2">Performance Audit</h3>
                
                <div className="space-y-6">
                    <div className="flex items-center justify-between group">
                        <div className="flex items-center gap-4">
                            <div className="p-2.5 bg-zinc-900 border border-zinc-800 rounded text-zinc-400 group-hover:text-primary-500 group-hover:border-primary-500/50 transition-colors">
                                <TrendingUp size={18} />
                            </div>
                            <div>
                                <span className="block text-white font-mono font-bold text-xl leading-none">{stats.currentStreak}</span>
                                <span className="text-[9px] text-zinc-600 uppercase font-bold tracking-wider">Day Streak</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between group">
                        <div className="flex items-center gap-4">
                            <div className="p-2.5 bg-zinc-900 border border-zinc-800 rounded text-zinc-400 group-hover:text-blue-500 group-hover:border-blue-500/50 transition-colors">
                                <Trophy size={18} />
                            </div>
                            <div>
                                <span className="block text-white font-mono font-bold text-xl leading-none">{stats.sessionsCompleted}</span>
                                <span className="text-[9px] text-zinc-600 uppercase font-bold tracking-wider">Volume Reps</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8">
                 <div className="flex justify-between items-end mb-2">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Daily Capacity</span>
                    <span className="text-2xl font-black text-white italic">{volumeScore}%</span>
                 </div>
                 <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${volumeScore}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-zinc-500 to-white"
                    ></motion.div>
                </div>
            </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* TACTICAL LIST - Order 2 on mobile */}
        <div className="lg:col-span-2 space-y-4 order-2 md:order-3">
            <div className="flex items-center justify-between p-2">
              <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-[0.15em] flex items-center gap-2">
                <span className="w-2 h-2 bg-zinc-600 rounded-sm"></span>
                Active Directives
              </h3>
              <button onClick={() => setIsAddTaskOpen(true)} className="text-[10px] font-bold text-primary-500 hover:text-primary-400 uppercase flex items-center gap-1 border border-primary-900/30 bg-primary-900/10 px-2 py-1 rounded hover:bg-primary-900/20 transition-colors">
                <Plus size={12} /> Add New
              </button>
            </div>
            
            <div className="space-y-1">
                {todayTasks.length === 0 && (
                    <div className="h-24 md:h-32 flex items-center justify-center border border-dashed border-zinc-800 rounded bg-zinc-900/20">
                        <p className="text-zinc-600 font-mono text-xs uppercase">NO ACTIVE PROTOCOLS</p>
                    </div>
                )}
                {todayTasks.map(task => (
                    <div key={task.id} className="group relative flex items-center justify-between p-3 md:p-4 bg-zinc-900/40 border border-zinc-800 hover:border-zinc-600 hover:bg-zinc-900 transition-all rounded-sm overflow-hidden">
                        {/* Hover accent */}
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-transparent group-hover:bg-primary-500 transition-colors"></div>
                        
                        <div className="flex items-center gap-3 md:gap-4 pl-2 min-w-0 flex-1">
                            <button 
                                onClick={() => completeTask(task.id)}
                                className="w-5 h-5 md:w-4 md:h-4 rounded-sm border border-zinc-600 hover:border-primary-500 hover:bg-primary-500/20 transition-all flex items-center justify-center flex-shrink-0"
                            >
                                {task.status === TaskStatus.DONE && <div className="w-3 h-3 md:w-2 md:h-2 bg-primary-500 rounded-sm"></div>}
                            </button>
                            <div className="min-w-0 flex-1">
                                <p className={`font-mono text-sm font-medium truncate ${task.status === TaskStatus.DONE ? 'text-zinc-600 line-through' : 'text-zinc-200'}`}>
                                    {task.title}
                                </p>
                                <div className="flex items-center gap-3 mt-1.5">
                                    <span className={`text-[9px] px-1 py-px font-bold uppercase rounded-sm border ${PRIORITY_STYLES[task.priority]}`}>
                                        {task.priority}
                                    </span>
                                    <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wide">{task.estimatedMinutes} MIN</span>
                                </div>
                            </div>
                        </div>
                        {task.status !== TaskStatus.DONE && (
                            <Button 
                                variant="outline" 
                                size="sm" 
                                className="opacity-100 group-hover:opacity-100 transition-opacity border-zinc-700 hover:border-white text-zinc-400 ml-2 h-8"
                                onClick={() => onStartFocus(task.id)}
                            >
                                <Play size={10} className="mr-1" /> <span className="hidden sm:inline">EXECUTE</span>
                            </Button>
                        )}
                    </div>
                ))}
            </div>
        </div>

        {/* TIMELINE / INTEL */}
        <div className="space-y-4 order-4">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-[0.15em] px-2 flex items-center gap-2">
                <CalIcon size={12} /> Operational Timeline
            </h3>
            <div className="bg-zinc-900/30 rounded border border-zinc-800 p-6 relative">
                 {/* Scanline effect */}
                 <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary-500/5 to-transparent h-[20%] opacity-20 pointer-events-none animate-scan"></div>
                
                {events.length === 0 ? (
                    <div className="text-center py-8">
                         <p className="text-[10px] text-zinc-600 font-mono uppercase">Timeline Clear</p>
                    </div>
                ) : (
                    <div className="space-y-6 relative z-10">
                        {events.map(event => (
                            <div key={event.id} className="flex gap-4 group">
                                <div className="w-12 text-right pt-0.5">
                                    <span className="text-zinc-500 text-[10px] font-mono block">
                                        {event.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <div className="flex-1 pb-4 border-l border-zinc-800 pl-4 relative">
                                    <div className="absolute -left-[3px] top-1.5 w-1.5 h-1.5 rounded-full bg-zinc-600 group-hover:bg-primary-500 transition-colors shadow-[0_0_5px_rgba(0,0,0,0.5)]"></div>
                                    <p className="text-zinc-300 text-xs font-bold uppercase tracking-wide">{event.title}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                
                {/* ALERT BLOCK */}
                <div className="mt-6 pt-6 border-t border-zinc-800">
                    <div className="flex items-start gap-3 p-3 bg-red-950/20 border border-red-900/30 rounded-sm">
                        <AlertTriangle size={16} className="text-red-500 shrink-0 mt-0.5" />
                        <div>
                            <p className="text-red-500 text-[10px] font-black uppercase tracking-widest mb-1">
                                Optimization Opportunity
                            </p>
                            <p className="text-zinc-400 text-xs leading-relaxed">
                                Detected <span className="text-white font-mono font-bold">2h 15m</span> gap. Recommendation: Initiate Deep Work Block immediately.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>

      <Modal isOpen={isAddTaskOpen} onClose={() => setIsAddTaskOpen(false)} title="New Directive">
        <form onSubmit={handleAddTask} className="space-y-6">
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Objective</label>
            <input 
              autoFocus
              type="text" 
              className="w-full bg-black border border-zinc-700 rounded-sm p-3 text-white focus:border-primary-500 focus:outline-none font-mono text-sm placeholder:text-zinc-800"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="ENTER_DIRECTIVE_NAME"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Est. Time (Min)</label>
                <input 
                  type="number" 
                  className="w-full bg-black border border-zinc-700 rounded-sm p-3 text-white focus:border-primary-500 focus:outline-none font-mono text-sm"
                  value={newTaskMins}
                  onChange={(e) => setNewTaskMins(Number(e.target.value))}
                />
             </div>
             <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Priority</label>
                <select 
                  className="w-full bg-black border border-zinc-700 rounded-sm p-3 text-white focus:border-primary-500 focus:outline-none font-mono text-sm uppercase"
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value as Priority)}
                >
                  <option value={Priority.HIGH}>High // Critical</option>
                  <option value={Priority.MEDIUM}>Medium // Standard</option>
                  <option value={Priority.LOW}>Low // Maint</option>
                </select>
             </div>
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setIsAddTaskOpen(false)}>Abort</Button>
            <Button type="submit" className="bg-white text-black hover:bg-zinc-200">Confirm Protocol</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
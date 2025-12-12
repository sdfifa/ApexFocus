import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Plus, ChevronDown, ChevronRight, Target, Briefcase, CheckSquare, Square, Trash2, Calendar, Hash, Edit2, Zap, Save, X, Play, MoreHorizontal } from 'lucide-react';
import { GoalType, Priority, TaskStatus } from '../types';

interface GoalsScreenProps {
    onStartFocus?: (taskId: string) => void;
}

export const GoalsScreen: React.FC<GoalsScreenProps> = ({ onStartFocus }) => {
    const { goals, projects, tasks, addGoal, addProject, addTask, updateGoal, updateProject, updateTask, deleteGoal, deleteTask, deleteProject } = useStore();
    const [expandedGoals, setExpandedGoals] = useState<Record<string, boolean>>({});
    
    // UI State for Modals
    const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
    const [isAddProjectOpen, setIsAddProjectOpen] = useState(false);
    const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);

    // Edit State: [Type, ID]
    const [editingItem, setEditingItem] = useState<['goal' | 'project' | 'task', string] | null>(null);
    const [editValue, setEditValue] = useState('');
    const editInputRef = useRef<HTMLInputElement>(null);

    // Context for creating items
    const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
    
    // Form States
    const [newGoalTitle, setNewGoalTitle] = useState('');
    const [newGoalType, setNewGoalType] = useState<GoalType>(GoalType.BUSINESS);
    const [newGoalDeadline, setNewGoalDeadline] = useState('');
    const [newProjectTitle, setNewProjectTitle] = useState('');
    const [newProjectDeadline, setNewProjectDeadline] = useState('');
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskMins, setNewTaskMins] = useState(25);
    const [newTaskPriority, setNewTaskPriority] = useState<Priority>(Priority.MEDIUM);

    // Auto-focus input when editing starts
    useEffect(() => {
        if (editingItem && editInputRef.current) {
            editInputRef.current.focus();
        }
    }, [editingItem]);

    const toggleGoal = (id: string) => {
        setExpandedGoals(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const openAddProject = (e: React.MouseEvent, goalId: string) => {
        e.stopPropagation();
        setSelectedGoalId(goalId);
        setIsAddProjectOpen(true);
    };

    const openAddTask = (projectId: string) => {
        setSelectedProjectId(projectId);
        setIsAddTaskOpen(true);
    };

    const startEdit = (e: React.MouseEvent, type: 'goal' | 'project' | 'task', id: string, currentTitle: string) => {
        e.stopPropagation();
        setEditingItem([type, id]);
        setEditValue(currentTitle);
    };

    const saveEdit = () => {
        if (!editingItem || !editValue.trim()) {
            cancelEdit();
            return;
        }
        const [type, id] = editingItem;
        
        if (type === 'goal') updateGoal(id, { title: editValue });
        if (type === 'project') updateProject(id, { title: editValue });
        if (type === 'task') updateTask(id, { title: editValue });

        setEditingItem(null);
        setEditValue('');
    };

    const cancelEdit = () => {
        setEditingItem(null);
        setEditValue('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            saveEdit();
        } else if (e.key === 'Escape') {
            cancelEdit();
        }
    };

    const handleQuickEngage = (e: React.MouseEvent, projectId: string) => {
        e.stopPropagation();
        const projectTasks = tasks.filter(t => t.projectId === projectId && t.status !== TaskStatus.DONE);
        
        if (projectTasks.length > 0) {
            // Pick highest priority or first
            const task = projectTasks[0];
            if (onStartFocus) onStartFocus(task.id);
        } else {
            // Prompt to create one
            if(window.confirm("No active directives in this project. Initialize new directive?")) {
                openAddTask(projectId);
            }
        }
    };

    const handleDirectFocus = (e: React.MouseEvent, taskId: string) => {
        e.stopPropagation();
        if (onStartFocus) onStartFocus(taskId);
    }

    const handleAddGoal = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newGoalTitle.trim()) return;
      addGoal({ id: Date.now().toString(), title: newGoalTitle, type: newGoalType, deadline: newGoalDeadline || new Date().toISOString().split('T')[0], progress: 0 });
      setNewGoalTitle(''); setIsAddGoalOpen(false);
    };

    const handleAddProject = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newProjectTitle.trim() || !selectedGoalId) return;
        addProject({ id: Date.now().toString(), goalId: selectedGoalId, title: newProjectTitle, deadline: newProjectDeadline || new Date().toISOString().split('T')[0] });
        setNewProjectTitle(''); setIsAddProjectOpen(false);
    };

    const handleAddTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTaskTitle.trim() || !selectedProjectId) return;
        addTask({ id: Date.now().toString(), projectId: selectedProjectId, title: newTaskTitle, priority: newTaskPriority, status: TaskStatus.BACKLOG, estimatedMinutes: newTaskMins });
        setNewTaskTitle(''); setIsAddTaskOpen(false);
    };

    const handleDeleteGoal = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if(window.confirm("CONFIRM DELETION: Strategic Objective?")) deleteGoal(id);
    }

    return (
        <div className="max-w-[1400px] mx-auto space-y-8 pb-24">
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-zinc-900 pb-4 gap-4">
                <div>
                    <h2 className="text-2xl md:text-3xl font-black text-white uppercase italic tracking-tight">Mission Control</h2>
                    <p className="text-zinc-500 text-xs font-mono mt-1">Strategic alignment & Project execution.</p>
                </div>
                <Button size="sm" className="gap-2 bg-white text-black hover:bg-zinc-200 w-full md:w-auto" onClick={() => setIsAddGoalOpen(true)}>
                    <Plus size={14} /> New Objective
                </Button>
            </div>

            <div className="space-y-3 md:space-y-1">
                {goals.length === 0 && (
                   <div className="text-center py-20 border border-dashed border-zinc-800 rounded bg-zinc-900/20">
                      <Target className="w-16 h-16 text-zinc-800 mx-auto mb-4" />
                      <p className="text-zinc-500 mb-6 font-mono text-sm uppercase">No Strategic Objectives defined.</p>
                      <Button onClick={() => setIsAddGoalOpen(true)}>Initialize Strategy</Button>
                   </div>
                )}
                
                {goals.map(goal => {
                    const goalProjects = projects.filter(p => p.goalId === goal.id);
                    const isExpanded = expandedGoals[goal.id];
                    const isEditing = editingItem?.[0] === 'goal' && editingItem?.[1] === goal.id;
                    
                    return (
                        <div key={goal.id} className="border border-zinc-800 bg-zinc-950 transition-all duration-300 rounded-sm">
                            {/* GOAL HEADER */}
                            <div 
                                className="p-4 flex flex-col md:flex-row md:items-center gap-4 cursor-pointer hover:bg-zinc-900 transition-colors"
                                onClick={() => !isEditing && toggleGoal(goal.id)}
                            >
                                <div className="flex items-start md:items-center gap-3 md:gap-4 flex-1">
                                    <button className="text-zinc-600 hover:text-white transition-colors mt-1 md:mt-0 p-1">
                                        {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                                    </button>
                                    
                                    <div className="hidden md:block p-2 bg-zinc-900 border border-zinc-800 text-zinc-400">
                                        <Target size={16} />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        {isEditing ? (
                                            <div onClick={e => e.stopPropagation()}>
                                                <input 
                                                    ref={editInputRef}
                                                    className="bg-black border border-primary-500 text-white px-2 py-1 text-base md:text-lg font-bold uppercase w-full outline-none"
                                                    value={editValue}
                                                    onChange={e => setEditValue(e.target.value)}
                                                    onBlur={saveEdit}
                                                    onKeyDown={handleKeyDown}
                                                />
                                                <span className="text-[10px] text-zinc-500 font-mono mt-1 block">PRESS ENTER TO SAVE</span>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 group/title">
                                                <h3 className="text-base md:text-lg font-bold text-white uppercase tracking-tight leading-snug break-words line-clamp-2 flex-1">
                                                    {goal.title}
                                                </h3>
                                                <button 
                                                    onClick={(e) => startEdit(e, 'goal', goal.id, goal.title)}
                                                    className="md:opacity-0 group-hover/title:opacity-100 text-zinc-600 hover:text-white transition-opacity p-1 self-start md:self-auto"
                                                >
                                                    <Edit2 size={12} />
                                                </button>
                                                <span className="text-[9px] bg-zinc-900 text-zinc-500 px-1.5 py-0.5 border border-zinc-800 uppercase tracking-widest w-fit mt-1 md:mt-0">{goal.type}</span>
                                            </div>
                                        )}
                                        
                                        {!isEditing && (
                                            <div className="flex items-center gap-4 mt-2 md:mt-1">
                                                <span className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
                                                    <Calendar size={10} /> {new Date(goal.deadline).toLocaleDateString()}
                                                </span>
                                                <span className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
                                                    <Hash size={10} /> {goalProjects.length} Projects
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 self-end md:self-center ml-10 md:ml-0 mt-2 md:mt-0">
                                     <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        className="h-8 w-8 p-0 text-zinc-600 hover:text-red-500"
                                        onClick={(e) => handleDeleteGoal(e, goal.id)}
                                    >
                                        <Trash2 size={14} />
                                    </Button>
                                    <Button 
                                        size="sm" 
                                        variant="outline" 
                                        className="h-8 text-[10px] gap-1 border-zinc-700 hidden sm:flex"
                                        onClick={(e) => openAddProject(e, goal.id)}
                                    >
                                        <Plus size={10} /> Add Project
                                    </Button>
                                </div>
                            </div>
                            
                            {/* Mobile Add Project Button */}
                            {isExpanded && (
                                <div className="sm:hidden px-4 pb-4">
                                     <Button 
                                        size="sm" 
                                        variant="outline" 
                                        className="w-full h-8 text-[10px] gap-1 border-zinc-700"
                                        onClick={(e) => openAddProject(e, goal.id)}
                                    >
                                        <Plus size={10} /> Add Project
                                    </Button>
                                </div>
                            )}

                            {/* PROJECTS GRID */}
                            {isExpanded && (
                                <div className="border-t border-zinc-800 bg-black/50 p-4 md:p-6 space-y-6">
                                    {goalProjects.length === 0 && (
                                        <div className="text-center py-4 text-zinc-600 text-xs font-mono uppercase">
                                            No execution vectors established.
                                        </div>
                                    )}
                                    {goalProjects.map(proj => {
                                        const projTasks = tasks.filter(t => t.projectId === proj.id);
                                        const isEditingProj = editingItem?.[0] === 'project' && editingItem?.[1] === proj.id;

                                        return (
                                            <div key={proj.id} className="relative pl-4 border-l-2 border-zinc-800 group/proj">
                                                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-2">
                                                    
                                                    {isEditingProj ? (
                                                        <div className="flex-1 mr-4">
                                                            <input 
                                                                ref={editInputRef}
                                                                className="bg-zinc-900 border border-primary-500 text-white px-2 py-1 text-sm font-bold uppercase w-full md:w-64 outline-none"
                                                                value={editValue}
                                                                onChange={e => setEditValue(e.target.value)}
                                                                onBlur={saveEdit}
                                                                onKeyDown={handleKeyDown}
                                                            />
                                                        </div>
                                                    ) : (
                                                        <h4 className="text-zinc-300 font-bold uppercase tracking-wider text-sm flex items-center gap-2 group/title flex-wrap">
                                                            <Briefcase size={14} className="text-zinc-600 shrink-0" />
                                                            <span className="break-words line-clamp-1">{proj.title}</span>
                                                            <button 
                                                                onClick={(e) => startEdit(e, 'project', proj.id, proj.title)}
                                                                className="opacity-0 group-hover/title:opacity-100 text-zinc-600 hover:text-white transition-opacity p-1"
                                                            >
                                                                <Edit2 size={10} />
                                                            </button>
                                                        </h4>
                                                    )}

                                                    <div className="flex items-center gap-2 mt-2 md:mt-0 overflow-x-auto pb-1 md:pb-0 hide-scrollbar">
                                                        <Button 
                                                            size="sm" 
                                                            className="h-6 text-[10px] gap-1 bg-primary-900/20 text-primary-500 border-primary-900/50 hover:bg-primary-500 hover:text-black hover:border-primary-500 whitespace-nowrap" 
                                                            onClick={(e) => handleQuickEngage(e, proj.id)}
                                                        >
                                                            <Zap size={10} fill="currentColor" /> ENGAGE
                                                        </Button>
                                                        <Button size="sm" variant="ghost" className="h-6 text-[10px] gap-1 text-zinc-400 hover:text-white whitespace-nowrap" onClick={() => openAddTask(proj.id)}>
                                                            <Plus size={10} /> ADD TASK
                                                        </Button>
                                                        <button onClick={() => { if(window.confirm('Purge Project?')) deleteProject(proj.id) }} className="text-zinc-700 hover:text-red-500 ml-2">
                                                            <Trash2 size={12} />
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                                    {projTasks.map(task => {
                                                        const isEditingTask = editingItem?.[0] === 'task' && editingItem?.[1] === task.id;
                                                        
                                                        return (
                                                            <div key={task.id} className="bg-zinc-900/50 border border-zinc-800 p-3 flex items-start gap-3 hover:border-zinc-600 transition-colors group/task">
                                                                <div className="mt-0.5">
                                                                    {task.status === TaskStatus.DONE ? (
                                                                        <CheckSquare size={14} className="text-zinc-500" />
                                                                    ) : (
                                                                        <Square size={14} className="text-zinc-600" />
                                                                    )}
                                                                </div>
                                                                
                                                                <div className="flex-1 min-w-0">
                                                                    {isEditingTask ? (
                                                                        <input 
                                                                            ref={editInputRef}
                                                                            className="bg-black border border-primary-500 text-white px-1.5 py-0.5 text-xs font-medium w-full outline-none font-mono"
                                                                            value={editValue}
                                                                            onChange={e => setEditValue(e.target.value)}
                                                                            onBlur={saveEdit}
                                                                            onKeyDown={handleKeyDown}
                                                                        />
                                                                    ) : (
                                                                        <div 
                                                                            className="cursor-pointer group/tasktitle"
                                                                            onClick={(e) => startEdit(e, 'task', task.id, task.title)}
                                                                        >
                                                                            <p className={`text-xs font-medium break-words line-clamp-2 ${task.status === TaskStatus.DONE ? 'text-zinc-600 line-through' : 'text-zinc-300'}`}>
                                                                                {task.title}
                                                                            </p>
                                                                            <div className="flex items-center gap-2 mt-1">
                                                                                <span className="text-[9px] text-zinc-500 uppercase font-mono">{task.priority}</span>
                                                                                <span className="text-[9px] text-zinc-600 font-mono">{task.estimatedMinutes}m</span>
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div className="flex gap-1 items-center">
                                                                    {task.status !== TaskStatus.DONE && !isEditingTask && (
                                                                         <button 
                                                                            onClick={(e) => handleDirectFocus(e, task.id)}
                                                                            className="text-zinc-600 hover:text-primary-500 p-1 md:opacity-0 group-hover/task:opacity-100 transition-opacity"
                                                                            title="Focus Now"
                                                                        >
                                                                            <Play size={12} fill="currentColor" />
                                                                        </button>
                                                                    )}
                                                                    <button 
                                                                        onClick={() => deleteTask(task.id)} 
                                                                        className="text-zinc-700 hover:text-red-500 p-1 md:opacity-0 group-hover/task:opacity-100 transition-opacity"
                                                                        title="Delete Task"
                                                                    >
                                                                        <Trash2 size={12} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                    
                                                    {projTasks.length === 0 && (
                                                        <button onClick={() => openAddTask(proj.id)} className="border border-dashed border-zinc-800 p-3 flex items-center justify-center text-zinc-600 text-xs uppercase hover:text-zinc-400 hover:border-zinc-700 transition-colors">
                                                            <Plus size={12} className="mr-1" /> Add First Task
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Modals */}
            <Modal isOpen={isAddGoalOpen} onClose={() => setIsAddGoalOpen(false)} title="New Objective">
               <form onSubmit={handleAddGoal} className="space-y-4">
                  <div>
                     <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Title</label>
                     <input type="text" className="w-full bg-black border border-zinc-800 p-2 text-white text-sm focus:border-white focus:outline-none" value={newGoalTitle} onChange={e => setNewGoalTitle(e.target.value)} autoFocus />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                      <div>
                         <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Type</label>
                         <select className="w-full bg-black border border-zinc-800 p-2 text-white text-sm" value={newGoalType} onChange={e => setNewGoalType(e.target.value as GoalType)}>
                            {Object.values(GoalType).map(t => <option key={t} value={t}>{t}</option>)}
                         </select>
                      </div>
                      <div>
                         <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Deadline</label>
                         <input type="date" className="w-full bg-black border border-zinc-800 p-2 text-white text-sm" value={newGoalDeadline} onChange={e => setNewGoalDeadline(e.target.value)} />
                      </div>
                  </div>
                  <div className="flex justify-end pt-4"><Button type="submit" className="bg-white text-black">Establish</Button></div>
               </form>
            </Modal>
             
            <Modal isOpen={isAddProjectOpen} onClose={() => setIsAddProjectOpen(false)} title="New Project">
                <form onSubmit={handleAddProject} className="space-y-4">
                    <div>
                        <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Project Name</label>
                        <input type="text" className="w-full bg-black border border-zinc-800 p-2 text-white text-sm focus:border-white focus:outline-none" value={newProjectTitle} onChange={e => setNewProjectTitle(e.target.value)} autoFocus />
                    </div>
                    <div>
                         <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Deadline</label>
                         <input type="date" className="w-full bg-black border border-zinc-800 p-2 text-white text-sm" value={newProjectDeadline} onChange={e => setNewProjectDeadline(e.target.value)} />
                    </div>
                    <div className="flex justify-end pt-4"><Button type="submit" className="bg-white text-black">Deploy</Button></div>
                </form>
            </Modal>

            <Modal isOpen={isAddTaskOpen} onClose={() => setIsAddTaskOpen(false)} title="Tactical Directive">
                <form onSubmit={handleAddTask} className="space-y-4">
                     <div>
                        <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Task</label>
                        <input type="text" className="w-full bg-black border border-zinc-800 p-2 text-white text-sm focus:border-white focus:outline-none" value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} autoFocus />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Time (Min)</label>
                             <input type="number" className="w-full bg-black border border-zinc-800 p-2 text-white text-sm" value={newTaskMins} onChange={e => setNewTaskMins(Number(e.target.value))} />
                        </div>
                        <div>
                             <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Priority</label>
                             <select className="w-full bg-black border border-zinc-800 p-2 text-white text-sm uppercase" value={newTaskPriority} onChange={e => setNewTaskPriority(e.target.value as Priority)}>
                                <option value={Priority.HIGH}>High</option>
                                <option value={Priority.MEDIUM}>Medium</option>
                                <option value={Priority.LOW}>Low</option>
                             </select>
                        </div>
                    </div>
                    <div className="flex justify-end pt-4"><Button type="submit" className="bg-white text-black">Confirm</Button></div>
                </form>
            </Modal>
        </div>
    );
};
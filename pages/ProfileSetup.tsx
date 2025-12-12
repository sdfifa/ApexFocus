import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { Camera, User, Briefcase, Target, ArrowRight, Loader2, Cpu, AlertTriangle } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { motion } from 'framer-motion';
import { GoalType, Priority, TaskStatus } from '../types';

export const ProfileSetup: React.FC = () => {
    const { user, updateProfile, skipOnboarding } = useAuth();
    const { seedData } = useStore();
    
    const [name, setName] = useState(user?.name || '');
    const [occupation, setOccupation] = useState('');
    const [goal, setGoal] = useState('');
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [loadingLogs, setLoadingLogs] = useState<string[]>([]);
    
    // Skip Logic State
    const [showSkipWarning, setShowSkipWarning] = useState(false);

    const addLog = (msg: string) => setLoadingLogs(prev => [...prev.slice(-4), `> ${msg}`]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const generateExecutionPlan = async () => {
        setIsGenerating(true);
        addLog(`Analyzing profile: ${occupation}`);
        addLog(`Target lock: ${goal.substring(0, 20)}...`);
        
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const prompt = `
                ACT AS: Elite Productivity Architect.
                USER PROFILE: ${occupation}, Goal: "${goal}".
                TASK: Generate a JSON seed for a productivity app.
                REQUIREMENTS:
                1. 1 "North Star" Goal (Type: BUSINESS/HEALTH/LEARNING/LIFE).
                2. 2 Projects linked to it.
                3. 6 Tasks (mix of Priority, 2 TODAY, 1 Non-negotiable).
                
                OUTPUT SCHEMA:
                {
                  "goals": [{ "id": "g1", "title": "string", "type": "string", "deadline": "YYYY-MM-DD", "progress": 0 }],
                  "projects": [{ "id": "p1", "goalId": "g1", "title": "string", "deadline": "YYYY-MM-DD" }],
                  "tasks": [{ "id": "t1", "projectId": "p1", "title": "string", "priority": "HIGH/MEDIUM/LOW", "status": "TODAY/BACKLOG", "estimatedMinutes": number, "isNonNegotiable": boolean }]
                }
            `;
            
            addLog("Contacting Neural Net...");

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: { responseMimeType: 'application/json' }
            });

            const responseText = response.text;
            if (responseText) {
                 addLog("Parsing protocols...");
                 const data = JSON.parse(responseText);
                 if (data.goals && data.projects && data.tasks) {
                     seedData(data.goals, data.projects, data.tasks);
                 }
            }

            addLog("Configuration complete.");
            await new Promise(r => setTimeout(r, 800)); 

            updateProfile({
                name,
                occupation,
                mainGoal: goal,
                avatarUrl: avatarPreview || undefined
            });

        } catch (error) {
            console.error("AI Generation failed", error);
            addLog("ERR: Manual Override Engaged");
            updateProfile({
                name,
                occupation,
                mainGoal: goal,
                avatarUrl: avatarPreview || undefined
            });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Validation: If data is insufficient, treat 'Init System' as an attempt to skip/cut corners
        if (goal.length > 3 && occupation.length > 2) {
            generateExecutionPlan();
        } else {
            // Trigger the reverse psychology modal instead of letting them proceed with empty data
            setShowSkipWarning(true);
        }
    };

    const handleSkipClick = () => {
        setShowSkipWarning(true);
    };

    const confirmSkip = () => {
        // SEED GENERIC HIGH-PERFORMANCE DATA ON SKIP
        // This ensures the user lands in a populated, useful state even if they chose mediocrity.
        const DEFAULT_GOALS = [
            { id: 'g1', title: 'Construct Iron Physique', type: GoalType.HEALTH, deadline: '2025-12-31', progress: 0 },
            { id: 'g2', title: 'Achieve Financial Sovereignty', type: GoalType.BUSINESS, deadline: '2025-12-31', progress: 0 },
        ];
        const DEFAULT_PROJECTS = [
            { id: 'p1', goalId: 'g1', title: 'Sleep & Recovery Protocol', deadline: '2025-06-30' },
            { id: 'p2', goalId: 'g2', title: 'High-Income Skill Acquisition', deadline: '2025-06-30' },
        ];
        const DEFAULT_TASKS = [
            { id: 't1', projectId: 'p2', title: 'Deep Work Block: Skill Study', priority: Priority.HIGH, status: TaskStatus.TODAY, estimatedMinutes: 90, isNonNegotiable: true },
            { id: 't2', projectId: 'p1', title: 'Morning Sunlight (15m)', priority: Priority.HIGH, status: TaskStatus.TODAY, estimatedMinutes: 15 },
            { id: 't3', projectId: 'p2', title: 'Audit Weekly Expenses', priority: Priority.MEDIUM, status: TaskStatus.BACKLOG, estimatedMinutes: 45 },
        ];

        seedData(DEFAULT_GOALS, DEFAULT_PROJECTS, DEFAULT_TASKS);

        setShowSkipWarning(false);
        skipOnboarding();
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-black p-4 font-mono">
            <Card className="w-full max-w-xl border-zinc-800 bg-zinc-950 p-0">
                 {/* Terminal Header */}
                 <div className="bg-zinc-900 border-b border-zinc-800 p-3 flex items-center justify-between">
                    <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
                        <div className="w-3 h-3 rounded-full bg-amber-500/20 border border-amber-500/50"></div>
                        <div className="w-3 h-3 rounded-full bg-emerald-500/20 border border-emerald-500/50"></div>
                    </div>
                    <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Identity Calibration</div>
                 </div>

                <div className="p-8">
                    {isGenerating ? (
                        <div className="flex flex-col items-center justify-center py-12 space-y-8">
                            <Cpu size={64} className="text-primary-500 animate-pulse" strokeWidth={1} />
                            <div className="w-full bg-zinc-900 rounded p-4 font-mono text-xs h-32 overflow-hidden border border-zinc-800">
                                {loadingLogs.map((log, i) => (
                                    <div key={i} className="text-emerald-500/80 mb-1">{log}</div>
                                ))}
                                <div className="animate-pulse">_</div>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="text-center space-y-2">
                                <h2 className="text-xl font-bold text-white uppercase tracking-wider">Operator Profile</h2>
                                <p className="text-zinc-500 text-xs">Calibrate system for maximum leverage.</p>
                            </div>

                            <div className="flex justify-center">
                                <div className="relative group">
                                    <div className="w-24 h-24 rounded-sm bg-zinc-900 border border-zinc-700 flex items-center justify-center overflow-hidden">
                                        {avatarPreview ? (
                                            <img src={avatarPreview} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            <User size={32} className="text-zinc-700" />
                                        )}
                                    </div>
                                    <label className="absolute -bottom-2 -right-2 p-2 bg-white text-black rounded-sm cursor-pointer hover:bg-zinc-200 shadow-lg">
                                        <Camera size={14} />
                                        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                                    </label>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Callsign / Name</label>
                                        <input 
                                            type="text" 
                                            className="w-full bg-black border border-zinc-800 p-3 text-white focus:border-primary-500 focus:outline-none text-sm"
                                            placeholder="OPERATOR_NAME"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Role</label>
                                        <input 
                                            type="text" 
                                            className="w-full bg-black border border-zinc-800 p-3 text-white focus:border-primary-500 focus:outline-none text-sm"
                                            placeholder="e.g. FOUNDER"
                                            value={occupation}
                                            onChange={(e) => setOccupation(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Primary Objective (North Star)</label>
                                    <textarea 
                                        className="w-full bg-black border border-zinc-800 p-3 text-white focus:border-primary-500 focus:outline-none text-sm h-28 resize-none leading-relaxed placeholder:text-zinc-700"
                                        placeholder="CONTEXT REQUIRED: What is your current Hell (struggle) and your desired Heaven (outcome)? e.g. 'I want to scale to $50k/mo but I'm trapped in fulfillment' OR 'I need to drop 20lbs but have zero time to cook.'"
                                        value={goal}
                                        onChange={(e) => setGoal(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-zinc-900">
                                <button 
                                    type="button" 
                                    onClick={handleSkipClick}
                                    className="text-zinc-600 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors"
                                >
                                    Skip Config
                                </button>
                                <Button type="submit" className="gap-2 px-6 bg-white text-black hover:bg-zinc-200">
                                    Init System <ArrowRight size={14} />
                                </Button>
                            </div>
                        </form>
                    )}
                </div>
            </Card>

            {/* REVERSE PSYCHOLOGY MODAL */}
            <Modal isOpen={showSkipWarning} onClose={() => setShowSkipWarning(false)} title="CRITICAL WARNING">
                <div className="text-center space-y-6">
                    <div className="flex justify-center mb-4">
                        <AlertTriangle size={48} className="text-red-500 animate-pulse" />
                    </div>
                    
                    <h3 className="text-2xl font-black text-white italic uppercase">Confirm Mediocrity?</h3>
                    
                    <p className="text-zinc-400 text-sm leading-relaxed font-mono">
                        You are about to deploy a generic operating system for a unique life. 
                        <br/><br/>
                        You say you want elite results, but you're cutting corners on step one. 
                        If you can't spend 30 seconds defining your target, you won't hit it.
                        <br/><br/>
                        Do you want to stay average?
                    </p>

                    <div className="flex flex-col gap-3 pt-4">
                        <Button 
                            onClick={() => setShowSkipWarning(false)} 
                            className="w-full h-12 bg-white text-black hover:bg-zinc-200 font-bold"
                        >
                            NO. I'LL DO THE WORK.
                        </Button>
                        <button 
                            onClick={confirmSkip}
                            className="w-full py-3 text-[10px] text-zinc-600 hover:text-red-500 font-bold uppercase tracking-widest transition-colors"
                        >
                            Yes, I accept generic outcomes.
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};
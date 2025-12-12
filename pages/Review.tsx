import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useStore } from '../context/StoreContext';
import { Check, ArrowRight, ClipboardList, BarChart2, Loader2, Save, AlertOctagon, History, TrendingUp, Calendar, Zap, ChevronDown, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type AuditCadence = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';

export const ReviewScreen: React.FC = () => {
    const { stats, tasks, addReview, reviews } = useStore();
    const [view, setView] = useState<'INPUT' | 'HISTORY'>('INPUT');
    const [cadence, setCadence] = useState<AuditCadence>('DAILY');
    
    // Inputs
    const [q1, setQ1] = useState('');
    const [q2, setQ2] = useState('');
    const [q3, setQ3] = useState('');
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    
    // Accountability Gate State
    const [showHollowProtocol, setShowHollowProtocol] = useState(false);

    // Report Card State
    const [showReportCard, setShowReportCard] = useState(false);

    const doneToday = tasks.filter(t => t.status === 'DONE').length;
    const reviewStreak = reviews.length; 

    // CALCULATE TIER
    const hours = stats.totalFocusMinutes / 60;
    let tierName = "TOURIST";
    let tierColor = "text-zinc-500";
    if (hours >= 1000) { tierName = "TITAN"; tierColor = "text-purple-500"; }
    else if (hours >= 200) { tierName = "SAVAGE"; tierColor = "text-red-500"; }
    else if (hours >= 50) { tierName = "OPERATOR"; tierColor = "text-blue-500"; }

    const attemptSubmit = () => {
        // Validation: accountability gate
        if (!q1.trim() && !q2.trim() && !q3.trim()) {
            setShowHollowProtocol(true);
            return;
        }
        submitReview();
    };

    const submitReview = async (forceEmpty: boolean = false) => {
        setIsSubmitting(true);
        setShowHollowProtocol(false);
        
        // Simulate Network/Processing Delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        addReview({
            id: Date.now().toString(),
            date: new Date().toISOString(),
            cadence,
            answers: { 
                q1: forceEmpty ? "SKIPPED - FAILED TO EXECUTE" : q1, 
                q2: forceEmpty ? "SKIPPED - FAILED TO EXECUTE" : q2, 
                q3: forceEmpty ? "SKIPPED - FAILED TO EXECUTE" : q3 
            }
        });

        setIsSubmitting(false);
        setIsSuccess(true);
        
        setTimeout(() => {
            setQ1(''); setQ2(''); setQ3('');
            setIsSuccess(false);
        }, 2000);
    };

    const qs = getQuestions(cadence);

    return (
        <div className="max-w-5xl mx-auto pb-10 space-y-6">
            
            {/* Header / Nav */}
            <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
                <div className="flex gap-4">
                    <button 
                        onClick={() => setView('INPUT')} 
                        className={`text-sm font-bold uppercase tracking-wider transition-colors ${view === 'INPUT' ? 'text-white' : 'text-zinc-600 hover:text-zinc-400'}`}
                    >
                        // Active Log
                    </button>
                    <button 
                        onClick={() => setView('HISTORY')} 
                        className={`text-sm font-bold uppercase tracking-wider transition-colors ${view === 'HISTORY' ? 'text-white' : 'text-zinc-600 hover:text-zinc-400'}`}
                    >
                        // Archives
                    </button>
                </div>
                <Button variant="ghost" className="text-zinc-500 hover:text-primary-500 gap-2" onClick={() => setShowReportCard(true)}>
                    <BarChart2 size={16} /> <span className="hidden sm:inline">VIEW PERFORMANCE</span>
                </Button>
            </div>

            {view === 'INPUT' ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Metrics Panel */}
                    <Card className="p-6 md:col-span-1 bg-zinc-950 border-zinc-900 h-fit">
                        <div className="flex items-center gap-2 mb-6 text-zinc-500">
                            <BarChart2 size={16} />
                            <span className="text-xs font-bold uppercase tracking-widest">Live Telemetry</span>
                        </div>
                        
                        <div className="space-y-6">
                            <div>
                                <p className="text-3xl font-mono font-bold text-white leading-none">{stats.totalFocusMinutes}</p>
                                <p className="text-[10px] text-zinc-600 uppercase tracking-widest mt-1">Total Focus Minutes</p>
                            </div>
                            <div className="w-full h-px bg-zinc-900"></div>
                            <div>
                                <p className="text-3xl font-mono font-bold text-white leading-none">{doneToday}</p>
                                <p className="text-[10px] text-zinc-600 uppercase tracking-widest mt-1">Directives Complete</p>
                            </div>
                            <div className="w-full h-px bg-zinc-900"></div>
                            <div>
                                <p className="text-3xl font-mono font-bold text-white leading-none">{reviewStreak}</p>
                                <p className="text-[10px] text-zinc-600 uppercase tracking-widest mt-1">Review Streak</p>
                            </div>
                        </div>
                    </Card>

                    {/* Audit Form */}
                    <div className="md:col-span-2 space-y-6">
                         {/* Tabs */}
                        <div className="overflow-x-auto">
                            <div className="flex gap-1 mb-4 bg-zinc-900/50 p-1 rounded-sm inline-flex border border-zinc-800 min-w-max">
                                {['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY'].map((c) => (
                                    <button 
                                        key={c}
                                        className={`text-[10px] md:text-xs font-bold px-4 py-2 uppercase tracking-wider rounded-sm transition-all whitespace-nowrap ${cadence === c ? 'bg-zinc-100 text-black' : 'text-zinc-500 hover:text-white'}`}
                                        onClick={() => setCadence(c as AuditCadence)}
                                    >
                                        {c}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <Card className="p-6 md:p-8 border-zinc-800 relative overflow-hidden">
                            <AnimatePresence>
                                {isSuccess && (
                                    <motion.div 
                                        initial={{ opacity: 0 }} 
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute inset-0 bg-zinc-950/90 backdrop-blur-sm z-20 flex flex-col items-center justify-center text-center p-8"
                                    >
                                        <motion.div 
                                            initial={{ scale: 0.8 }} 
                                            animate={{ scale: 1 }}
                                            className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(16,185,129,0.3)]"
                                        >
                                            <Check size={32} className="text-black" strokeWidth={3} />
                                        </motion.div>
                                        <h3 className="text-2xl font-black text-white uppercase italic">Protocol Logged</h3>
                                        <p className="text-zinc-500 font-mono text-xs mt-2 uppercase tracking-widest">Telemetry Updated. Carry On.</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="mb-8 flex items-center gap-4 border-b border-zinc-900 pb-6">
                                <div className="p-3 bg-zinc-900 rounded border border-zinc-800 text-zinc-400">
                                    <ClipboardList size={24} />
                                </div>
                                <div>
                                    <h2 className="text-xl md:text-2xl font-black text-white uppercase italic">
                                        {cadence} DEBRIEF
                                    </h2>
                                    <p className="text-zinc-500 text-xs font-mono uppercase">Brutal Honesty Required.</p>
                                </div>
                            </div>

                            <div className="space-y-8">
                                <div>
                                    <label className="block text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-2">1. {qs.t1}</label>
                                    <textarea 
                                        className="w-full bg-black border border-zinc-800 p-4 text-white focus:border-emerald-500 focus:outline-none h-24 font-mono text-sm resize-none placeholder:text-zinc-800 transition-colors" 
                                        placeholder={qs.p1}
                                        value={q1}
                                        onChange={(e) => setQ1(e.target.value)}
                                    ></textarea>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-red-500 uppercase tracking-widest mb-2">2. {qs.t2}</label>
                                    <textarea 
                                        className="w-full bg-black border border-zinc-800 p-4 text-white focus:border-red-500 focus:outline-none h-24 font-mono text-sm resize-none placeholder:text-zinc-800 transition-colors" 
                                        placeholder={qs.p2}
                                        value={q2}
                                        onChange={(e) => setQ2(e.target.value)}
                                    ></textarea>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-2">3. {qs.t3}</label>
                                    <textarea 
                                        className="w-full bg-black border border-zinc-800 p-4 text-white focus:border-blue-500 focus:outline-none h-24 font-mono text-sm resize-none placeholder:text-zinc-800 transition-colors" 
                                        placeholder={qs.p3}
                                        value={q3}
                                        onChange={(e) => setQ3(e.target.value)}
                                    ></textarea>
                                </div>
                            </div>

                            <div className="flex justify-end pt-8 mt-4 border-t border-zinc-900">
                                <Button 
                                    className="w-full md:w-auto gap-2 bg-white text-black hover:bg-zinc-200 h-12 md:h-10" 
                                    onClick={attemptSubmit}
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                    {isSubmitting ? 'UPLOADING...' : 'COMMIT TO PROTOCOL'}
                                </Button>
                            </div>
                        </Card>
                    </div>
                </div>
            ) : (
                /* HISTORY VIEW */
                <div className="space-y-4">
                    {reviews.length === 0 ? (
                        <div className="p-12 text-center border border-dashed border-zinc-800 rounded bg-zinc-900/20">
                            <History size={48} className="mx-auto text-zinc-700 mb-4" />
                            <h3 className="text-white font-bold uppercase tracking-wider">Archives Empty</h3>
                            <p className="text-zinc-500 text-sm mt-2">No protocols logged. Begin execution to generate data.</p>
                            <Button onClick={() => setView('INPUT')} className="mt-6 bg-white text-black">Log First Protocol</Button>
                        </div>
                    ) : (
                        reviews.map(rev => (
                            <ReviewHistoryItem key={rev.id} review={rev} />
                        ))
                    )}
                </div>
            )}

            {/* MODAL: HOLLOW PROTOCOL (ACCOUNTABILITY) */}
            <Modal isOpen={showHollowProtocol} onClose={() => setShowHollowProtocol(false)} title="ANOMALY DETECTED">
                <div className="text-center space-y-6">
                    <div className="flex justify-center mb-4">
                         <AlertOctagon size={48} className="text-red-500 animate-pulse" />
                    </div>
                    <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Hollow Protocol Detected</h3>
                    <div className="text-left bg-zinc-900/50 p-4 border-l-2 border-red-500">
                        <p className="text-zinc-300 text-sm font-mono leading-relaxed">
                            > You are attempting to file a blank report.<br/>
                            > This is a signal of avoidance.<br/>
                            > Confront the data. Do not look away.
                        </p>
                    </div>
                    <div className="flex flex-col gap-3 pt-4">
                        <Button onClick={() => setShowHollowProtocol(false)} className="bg-white text-black hover:bg-zinc-200 w-full font-bold">
                            I WILL DO THE WORK
                        </Button>
                        <button 
                            onClick={() => submitReview(true)}
                            className="text-[10px] text-zinc-600 hover:text-red-500 uppercase tracking-widest font-bold py-2"
                        >
                            Log Failure & Continue
                        </button>
                    </div>
                </div>
            </Modal>

            {/* MODAL: PERFORMANCE REPORT (SPOTIFY WRAPPED STYLE) */}
            <AnimatePresence>
                {showReportCard && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black flex items-center justify-center p-4 md:p-8"
                    >
                         <button 
                            onClick={() => setShowReportCard(false)}
                            className="absolute top-6 right-6 text-zinc-500 hover:text-white z-50"
                        >
                            CLOSE [ESC]
                        </button>

                        <div className="max-w-2xl w-full space-y-8 relative">
                             {/* Background Elements */}
                             <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 blur-[100px] rounded-full pointer-events-none"></div>
                             <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 blur-[100px] rounded-full pointer-events-none"></div>

                            <motion.div 
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="text-center space-y-2"
                            >
                                <h2 className="text-5xl md:text-7xl font-black text-white italic tracking-tighter uppercase leading-none">
                                    Operational<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-emerald-300">Report Card</span>
                                </h2>
                                <p className="text-zinc-500 font-mono text-xs uppercase tracking-[0.3em]">System Analysis v1.0</p>
                            </motion.div>

                            <div className="grid grid-cols-2 gap-4 md:gap-6">
                                <motion.div 
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: 0.4 }}
                                    className="col-span-2 md:col-span-1 bg-zinc-900/50 border border-zinc-800 p-6 rounded-sm relative overflow-hidden group"
                                >
                                    <div className="absolute top-0 left-0 w-1 h-full bg-primary-500"></div>
                                    <h4 className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2">Operator Tier</h4>
                                    <p className={`text-4xl font-black uppercase italic ${tierColor}`}>{tierName}</p>
                                    <p className="text-zinc-600 text-[10px] mt-2 font-mono">Based on total volume.</p>
                                </motion.div>

                                <motion.div 
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: 0.5 }}
                                    className="col-span-2 md:col-span-1 bg-zinc-900/50 border border-zinc-800 p-6 rounded-sm relative overflow-hidden"
                                >
                                     <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                                    <h4 className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2">Total Volume</h4>
                                    <p className="text-4xl font-black text-white">{(stats.totalFocusMinutes / 60).toFixed(1)}<span className="text-lg text-zinc-500">h</span></p>
                                    <p className="text-zinc-600 text-[10px] mt-2 font-mono">Deep work executed.</p>
                                </motion.div>

                                <motion.div 
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: 0.6 }}
                                    className="col-span-2 bg-zinc-900/50 border border-zinc-800 p-6 rounded-sm relative overflow-hidden flex items-center justify-between"
                                >
                                    <div>
                                        <h4 className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2">Current Streak</h4>
                                        <p className="text-5xl font-black text-white">{stats.currentStreak}</p>
                                    </div>
                                    <div className="opacity-20">
                                        <TrendingUp size={80} />
                                    </div>
                                </motion.div>
                            </div>

                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.8 }}
                                className="flex justify-center"
                            >
                                <Button onClick={() => setShowReportCard(false)} className="bg-white text-black hover:bg-zinc-200 min-w-[200px]">
                                    Resume Operations
                                </Button>
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const ReviewHistoryItem: React.FC<{ review: any }> = ({ review }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="border border-zinc-800 bg-zinc-950 rounded-sm overflow-hidden">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-4 hover:bg-zinc-900 transition-colors"
            >
                <div className="flex items-center gap-4">
                    <div className="p-2 bg-zinc-900 border border-zinc-800 text-zinc-500">
                        <Calendar size={16} />
                    </div>
                    <div className="text-left">
                        <p className="text-white font-bold text-sm uppercase">{new Date(review.date).toLocaleDateString()}</p>
                        <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">{review.cadence} DEBRIEF</p>
                    </div>
                </div>
                <div className="text-zinc-600">
                    {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                </div>
            </button>
            
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ height: 0 }} 
                        animate={{ height: 'auto' }} 
                        exit={{ height: 0 }} 
                        className="overflow-hidden bg-black/50"
                    >
                        <div className="p-4 border-t border-zinc-800 space-y-4">
                            <div>
                                <h5 className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-1">Q1. Wins</h5>
                                <p className="text-sm text-zinc-300 font-mono leading-relaxed">{review.answers.q1}</p>
                            </div>
                            <div>
                                <h5 className="text-[10px] font-bold text-red-500 uppercase tracking-widest mb-1">Q2. Losses</h5>
                                <p className="text-sm text-zinc-300 font-mono leading-relaxed">{review.answers.q2}</p>
                            </div>
                            <div>
                                <h5 className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-1">Q3. Pivot</h5>
                                <p className="text-sm text-zinc-300 font-mono leading-relaxed">{review.answers.q3}</p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

function getQuestions(type: AuditCadence) {
    switch(type) {
        case 'DAILY': return {
            t1: "Execution Audit (Wins)", p1: "> Did you do what you said you would do?",
            t2: "Friction Points", p2: "> Where did you bleed time today?",
            t3: "Tactical Adjustment", p3: "> One change to dominate tomorrow."
        };
        case 'WEEKLY': return {
            t1: "Volume Assessment", p1: "> Did you hit the required input volume?",
            t2: "Constraint Analysis", p2: "> What was the #1 bottleneck this week?",
            t3: "Next Week's Protocol", p3: "> What is the single non-negotiable objective?"
        };
        case 'MONTHLY': return {
            t1: "Macro Outcomes", p1: "> Are you richer, fitter, or smarter than last month?",
            t2: "System Failures", p2: "> Which habit broke down?",
            t3: "Strategic Pivot", p3: "> What do we need to stop doing immediately?"
        };
        case 'QUARTERLY': return {
            t1: "Quarterly Targets", p1: "> Did we hit the OKRs?",
            t2: "Leverage Audit", p2: "> Who do I need to hire/fire?",
            t3: "Next Quarter's Theme", p3: "> Define the war cry."
        };
        default: return {
            t1: "Wins", p1: "> ...", t2: "Losses", p2: "...", t3: "Changes", p3: "..."
        };
    }
}
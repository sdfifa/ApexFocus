import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { Button } from '../components/ui/Button';
import { Play, Pause, Square, FastForward, Disc, Volume2, VolumeX, Shuffle, Trophy, Music, ChevronDown, Check } from 'lucide-react';
import { DEFAULT_FOCUS_DURATION } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';

interface FocusModeProps {
    taskId?: string;
    onComplete: () => void;
}

// Expanded Focus Tracks
const TRACKS = [
    { id: 'brown', name: 'Deep Signal', genre: 'Static', url: 'https://cdn.pixabay.com/audio/2021/08/09/audio_8ed596956b.mp3' },
    { id: 'lofi', name: 'Midnight Lo-Fi', genre: 'Chill', url: 'https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3' },
    { id: 'classical', name: 'Piano Flow', genre: 'Classical', url: 'https://cdn.pixabay.com/audio/2022/03/10/audio_c8c8a73467.mp3' },
    { id: 'synth', name: 'Neon Drive', genre: 'Synthwave', url: 'https://cdn.pixabay.com/audio/2021/11/25/audio_91b32e02f9.mp3' },
    { id: 'binaural', name: '40Hz Gamma', genre: 'Binaural', url: 'https://cdn.pixabay.com/audio/2022/08/02/audio_884fe92c21.mp3' },
];

const HORMOZI_QUOTES = [
    "VOLUME NEGATES LUCK.",
    "YOU DON'T NEED MORE TIME. YOU NEED MORE FOCUS.",
    "WORK WORKS.",
    "OUTWORK YOUR SELF-DOUBT.",
    "THE WORK IS THE SHORTCUT.",
    "POOR PEOPLE TRADE TIME FOR MONEY. RICH PEOPLE TRADE MONEY FOR TIME.",
    "DOING THE BORING WORK IS THE COMPETITIVE ADVANTAGE.",
];

export const FocusMode: React.FC<FocusModeProps> = ({ taskId, onComplete }) => {
    const { tasks, recordSession, completeTask } = useStore();
    const task = tasks.find(t => t.id === taskId);
    
    // Timer State
    const [timeLeft, setTimeLeft] = useState(DEFAULT_FOCUS_DURATION);
    const [initialTime, setInitialTime] = useState(DEFAULT_FOCUS_DURATION);
    const [isActive, setIsActive] = useState(false);
    const [sessionCount, setSessionCount] = useState(1);
    
    // Gamification
    const [showSuccess, setShowSuccess] = useState(false);
    const [successQuote, setSuccessQuote] = useState("");

    // Audio State
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [isMuted, setIsMuted] = useState(false);
    const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
    const [showMusicMenu, setShowMusicMenu] = useState(false);

    // Derived Time Units for Display/Edit
    const hours = Math.floor(timeLeft / 3600);
    const minutes = Math.floor((timeLeft % 3600) / 60);
    const seconds = timeLeft % 60;

    // Audio Management
    useEffect(() => {
        // Initialize Audio Object
        if (!audioRef.current) {
            audioRef.current = new Audio();
            audioRef.current.loop = true;
            audioRef.current.volume = 0.6;
        }

        const audio = audioRef.current;
        
        // Handle Track Changes
        if (audio.src !== TRACKS[currentTrackIndex].url) {
            const wasPlaying = !audio.paused;
            audio.src = TRACKS[currentTrackIndex].url;
            if (wasPlaying) audio.play().catch(e => console.log("Audio switch play prevented", e));
        }

        // Handle Play/Pause based on Active State & Mute
        if (isActive && !isMuted) {
            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.log("Auto-play prevented:", error);
                });
            }
        } else {
            audio.pause();
        }

        return () => {
            // Cleanup on unmount is tricky in React StrictMode, 
            // but we generally want to persist if the component re-renders.
            // We pause only if component unmounts for real navigation.
        };
    }, [isActive, isMuted, currentTrackIndex]);

    // Handle Unmount cleanup specifically
    useEffect(() => {
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, []);

    const changeTrack = (index: number) => {
        setCurrentTrackIndex(index);
        setShowMusicMenu(false);
    };

    const toggleMute = () => {
        setIsMuted(!isMuted);
    };

    // Manual Time Input Handlers
    const handleTimeChange = (type: 'h' | 'm' | 's', value: string) => {
        const val = parseInt(value) || 0;
        let newH = hours;
        let newM = minutes;
        let newS = seconds;

        if (type === 'h') newH = Math.min(val, 23);
        if (type === 'm') newM = Math.min(val, 59);
        if (type === 's') newS = Math.min(val, 59);

        const totalSeconds = newH * 3600 + newM * 60 + newS;
        setTimeLeft(totalSeconds);
        setInitialTime(totalSeconds);
    };

    const handleTimerComplete = useCallback(() => {
        setIsActive(false);
        if (audioRef.current) audioRef.current.pause();

        if (taskId) {
            recordSession({
                id: Date.now().toString(),
                taskId,
                startTime: new Date().toISOString(),
                durationMinutes: Math.floor(initialTime / 60),
                completed: true
            });
        }
        
        // ALWAYS Trigger Gamification (Free focus or Task focus)
        const randomQuote = HORMOZI_QUOTES[Math.floor(Math.random() * HORMOZI_QUOTES.length)];
        setSuccessQuote(randomQuote);
        setShowSuccess(true);
        
        if (!taskId) {
             setSessionCount(prev => prev + 1);
        }
    }, [taskId, recordSession, initialTime]);

    const confirmCompletion = () => {
        if(taskId) completeTask(taskId);
        setShowSuccess(false);
        onComplete();
    };

    useEffect(() => {
        let interval: any;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            handleTimerComplete();
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft, handleTimerComplete]);

    const handleSkip = () => {
        setIsActive(false);
        setTimeLeft(initialTime);
    };

    const setQuickDuration = (mins: number) => {
        const secs = mins * 60;
        setTimeLeft(secs);
        setInitialTime(secs);
    };

    const progress = initialTime > 0 ? ((initialTime - timeLeft) / initialTime) * 100 : 0;

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] relative pb-32">
            
            {/* Gamification Overlay */}
            <AnimatePresence>
                {showSuccess && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-6 text-center backdrop-blur-sm"
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            className="max-w-md w-full border border-zinc-800 bg-zinc-950 p-8 rounded-sm shadow-[0_0_100px_rgba(16,185,129,0.1)] relative overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary-500 to-transparent"></div>
                            
                            <Trophy size={64} className="mx-auto text-primary-500 mb-6 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" strokeWidth={1.5} />
                            
                            <h2 className="text-4xl font-black text-white uppercase italic mb-2 tracking-tighter">Dopamine Hit</h2>
                            <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest mb-8">Protocol Successfully Executed</p>
                            
                            <div className="bg-zinc-900/50 p-6 border-l-2 border-primary-500 mb-8 text-left relative">
                                <span className="absolute -top-3 -left-1 text-4xl text-zinc-700 font-serif">"</span>
                                <p className="text-white font-bold font-mono text-sm leading-relaxed tracking-wide">
                                    {successQuote}
                                </p>
                            </div>

                            <Button onClick={confirmCompletion} className="w-full h-14 bg-white text-black hover:bg-zinc-200 text-sm font-bold tracking-widest">
                                BANK THE WIN
                            </Button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Background Aesthetics */}
            <div className="absolute top-0 left-0 p-8 border-l border-t border-zinc-800 w-24 h-24 md:w-32 md:h-32 opacity-30 hidden md:block"></div>
            <div className="absolute top-0 right-0 p-8 border-r border-t border-zinc-800 w-24 h-24 md:w-32 md:h-32 opacity-30 hidden md:block"></div>

            {/* Audio Controls */}
            <div className="absolute top-0 right-0 md:top-8 md:right-8 z-20 w-full md:w-auto flex justify-end px-4 md:px-0">
                <div className="relative">
                    <div className="flex items-center gap-1 bg-zinc-900/80 backdrop-blur border border-zinc-800 rounded-full px-2 py-1 shadow-lg">
                        <button 
                            onClick={() => setShowMusicMenu(!showMusicMenu)}
                            className="flex items-center gap-2 px-3 py-1.5 hover:bg-zinc-800 rounded-full transition-colors group"
                        >
                            <div className={`w-2 h-2 rounded-full ${isActive && !isMuted ? 'bg-primary-500 animate-pulse' : 'bg-zinc-600'}`}></div>
                            <span className="text-[10px] font-mono font-bold text-zinc-300 uppercase w-24 truncate text-left group-hover:text-white">
                                {TRACKS[currentTrackIndex].name}
                            </span>
                            <ChevronDown size={12} className="text-zinc-500" />
                        </button>
                        
                        <div className="w-px h-4 bg-zinc-800 mx-1"></div>
                        
                        <button onClick={toggleMute} className="p-2 text-zinc-400 hover:text-white transition-colors">
                            {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                        </button>
                    </div>

                    {/* Music Menu Dropdown */}
                    <AnimatePresence>
                        {showMusicMenu && (
                            <motion.div 
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="absolute top-full right-0 mt-2 w-56 bg-zinc-950 border border-zinc-800 rounded shadow-2xl overflow-hidden z-30"
                            >
                                <div className="p-2 bg-zinc-900/50 border-b border-zinc-900">
                                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-2">Select Frequency</span>
                                </div>
                                <div className="py-1">
                                    {TRACKS.map((track, idx) => (
                                        <button
                                            key={track.id}
                                            onClick={() => changeTrack(idx)}
                                            className="w-full text-left px-4 py-3 hover:bg-zinc-900 flex items-center justify-between group transition-colors"
                                        >
                                            <div>
                                                <div className={`text-xs font-bold uppercase ${currentTrackIndex === idx ? 'text-primary-500' : 'text-zinc-400 group-hover:text-white'}`}>
                                                    {track.name}
                                                </div>
                                                <div className="text-[9px] text-zinc-600 font-mono">{track.genre}</div>
                                            </div>
                                            {currentTrackIndex === idx && <Check size={12} className="text-primary-500" />}
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Main Header */}
            <div className="mb-8 md:mb-12 text-center relative z-10 space-y-4 max-w-lg px-4 pt-16 md:pt-0">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-sm">
                    <Disc size={14} className={isActive ? "text-primary-500 animate-spin" : "text-zinc-600"} />
                    <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                        Session {sessionCount}
                    </span>
                </div>
                
                <div>
                    <h2 className="text-2xl md:text-5xl font-black text-white uppercase tracking-tight mb-2 leading-tight">
                        {task ? task.title : 'Deep Focus Protocol'}
                    </h2>
                    {task && <p className="text-zinc-500 font-mono text-xs md:text-sm tracking-widest uppercase">Target Locked</p>}
                </div>
            </div>

            {/* Quick Select Pills (Only when paused) */}
            {!isActive && (
                 <div className="flex gap-2 mb-8 overflow-x-auto max-w-[90vw] pb-2 hide-scrollbar">
                    {[15, 30, 45, 60, 90].map(m => (
                        <button
                            key={m}
                            onClick={() => setQuickDuration(m)}
                            className={`px-4 py-2 rounded-full border text-xs font-bold font-mono transition-all whitespace-nowrap ${
                                Math.floor(initialTime / 60) === m
                                ? 'bg-white text-black border-white' 
                                : 'bg-transparent text-zinc-500 border-zinc-800 hover:border-zinc-600 hover:text-zinc-300'
                            }`}
                        >
                            {m}M
                        </button>
                    ))}
                </div>
            )}

            {/* INTERACTIVE TIMER RING */}
            <div className="relative w-[75vw] h-[75vw] max-w-[400px] max-h-[400px] mb-8 md:mb-12 flex items-center justify-center group/timer">
                 {/* Outer Ring */}
                <div className={`absolute inset-0 rounded-full border transition-colors duration-500 ${isActive ? 'border-zinc-800' : 'border-zinc-800 group-hover/timer:border-zinc-700'}`}></div>
                
                {/* Active Progress Ring */}
                <svg className="w-full h-full transform -rotate-90 absolute inset-0 pointer-events-none" viewBox="0 0 400 400">
                    <circle
                        cx="200"
                        cy="200"
                        r="190"
                        className="stroke-zinc-900"
                        strokeWidth="2"
                        fill="transparent"
                    />
                    <circle
                        cx="200"
                        cy="200"
                        r="190"
                        className={`stroke-white transition-all duration-1000 ease-linear ${!isActive && 'opacity-30'}`}
                        strokeWidth={isActive ? "3" : "1"}
                        fill="transparent"
                        strokeDasharray="1194"
                        strokeDashoffset={1194 - (1194 * progress) / 100}
                        strokeLinecap="square"
                    />
                </svg>

                {/* TIMER CONTENT */}
                <div className="relative z-10 flex flex-col items-center justify-center w-full h-full">
                    {isActive ? (
                        // READ ONLY DISPLAY
                        <div className="text-center">
                            <div className="text-5xl md:text-7xl font-mono font-bold text-white tracking-tighter tabular-nums select-none">
                                {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                            </div>
                            <div className="mt-4">
                                <span className="px-3 py-1 bg-primary-900/20 text-primary-500 text-[10px] font-bold uppercase tracking-[0.2em] animate-pulse border border-primary-900/30">
                                    System Active
                                </span>
                            </div>
                        </div>
                    ) : (
                        // EDITABLE INPUTS
                        <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
                            <div className="flex items-center justify-center gap-2 md:gap-4 mb-2">
                                {/* HOURS */}
                                <div className="flex flex-col items-center">
                                    <input 
                                        type="number" 
                                        value={String(hours).padStart(2, '0')}
                                        onChange={(e) => handleTimeChange('h', e.target.value)}
                                        className="w-16 md:w-24 bg-transparent text-4xl md:text-6xl font-mono font-bold text-white text-center focus:outline-none focus:text-primary-500 placeholder-zinc-700 selection:bg-zinc-800"
                                        placeholder="00"
                                        min="0"
                                        max="23"
                                    />
                                    <span className="text-[9px] text-zinc-600 uppercase tracking-widest mt-2">HRS</span>
                                </div>
                                <span className="text-4xl md:text-6xl text-zinc-700 font-light -mt-6">:</span>
                                
                                {/* MINUTES */}
                                <div className="flex flex-col items-center">
                                    <input 
                                        type="number" 
                                        value={String(minutes).padStart(2, '0')}
                                        onChange={(e) => handleTimeChange('m', e.target.value)}
                                        className="w-16 md:w-24 bg-transparent text-4xl md:text-6xl font-mono font-bold text-white text-center focus:outline-none focus:text-primary-500 placeholder-zinc-700 selection:bg-zinc-800"
                                        placeholder="00"
                                        min="0"
                                        max="59"
                                    />
                                    <span className="text-[9px] text-zinc-600 uppercase tracking-widest mt-2">MIN</span>
                                </div>
                                <span className="text-4xl md:text-6xl text-zinc-700 font-light -mt-6">:</span>

                                {/* SECONDS */}
                                <div className="flex flex-col items-center">
                                    <input 
                                        type="number" 
                                        value={String(seconds).padStart(2, '0')}
                                        onChange={(e) => handleTimeChange('s', e.target.value)}
                                        className="w-16 md:w-24 bg-transparent text-4xl md:text-6xl font-mono font-bold text-zinc-500 focus:text-primary-500 text-center focus:outline-none placeholder-zinc-700 selection:bg-zinc-800"
                                        placeholder="00"
                                        min="0"
                                        max="59"
                                    />
                                    <span className="text-[9px] text-zinc-700 uppercase tracking-widest mt-2">SEC</span>
                                </div>
                            </div>
                            <p className="text-zinc-600 text-[10px] uppercase tracking-wider mt-4">Tap digits to edit</p>
                        </div>
                    )}
                </div>
            </div>

            {/* CONTROLS */}
            <div className="flex items-center gap-4 md:gap-6 relative z-30">
                {!isActive ? (
                    <Button 
                        size="lg" 
                        className="w-32 md:w-40 h-14 md:h-16 text-base md:text-lg gap-3 bg-white text-black hover:bg-zinc-200 shadow-[0_0_30px_rgba(255,255,255,0.1)]" 
                        onClick={() => setIsActive(true)}
                    >
                        <Play fill="currentColor" size={20} /> ENGAGE
                    </Button>
                ) : (
                    <Button 
                        size="lg" 
                        variant="secondary" 
                        className="w-32 md:w-40 h-14 md:h-16 text-base md:text-lg gap-3 bg-zinc-900 border-zinc-700 text-white hover:bg-zinc-800" 
                        onClick={() => setIsActive(false)}
                    >
                        <Pause fill="currentColor" size={20} /> HALT
                    </Button>
                )}
                
                <div className="h-12 w-px bg-zinc-800"></div>

                <Button variant="ghost" onClick={onComplete} title="Abort / Complete" className="text-zinc-500 hover:text-white">
                    <Square size={24} />
                </Button>
                <Button variant="ghost" title="Reset" onClick={handleSkip} className="text-zinc-500 hover:text-white">
                    <FastForward size={24} />
                </Button>
            </div>
        </div>
    );
};
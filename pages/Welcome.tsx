import React from 'react';
import { Button } from '../components/ui/Button';
import { motion } from 'framer-motion';
import { ChevronRight, Terminal } from 'lucide-react';
import { Logo } from '../components/Logo';

interface WelcomeProps {
    onStart: () => void;
}

export const WelcomeScreen: React.FC<WelcomeProps> = ({ onStart }) => {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-black p-6 relative overflow-hidden text-center selection:bg-white selection:text-black">
            
            {/* Minimal Grid Background */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none"></div>

            {/* Top Brand Positioning */}
            <div className="absolute top-8 left-8">
                <Logo size="sm" />
            </div>

            <div className="max-w-3xl w-full relative z-10 space-y-12">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-2"
                >
                    <div className="flex items-center justify-center gap-2 mb-6">
                         <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                         <span className="font-mono text-xs text-zinc-500 uppercase tracking-[0.3em]">System Offline</span>
                    </div>
                    
                    <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter leading-[0.9]">
                        EXECUTION IS<br/>
                        THE ONLY <span className="text-transparent bg-clip-text bg-gradient-to-b from-zinc-100 to-zinc-600">METRIC.</span>
                    </h1>
                </motion.div>

                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.8 }}
                    className="max-w-xl mx-auto"
                >
                    <p className="text-zinc-400 text-lg md:text-xl font-light leading-relaxed">
                        The operating system for operators who reject mediocrity. 
                        Maximize volume. Track leverage. Dominate the day.
                    </p>
                </motion.div>

                <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.8, duration: 0.5 }}
                    className="flex flex-col items-center gap-4"
                >
                    <Button 
                        size="lg" 
                        onClick={onStart} 
                        className="bg-white text-black hover:bg-zinc-200 h-16 px-12 text-base shadow-[0_0_30px_rgba(255,255,255,0.2)] group"
                    >
                        <Terminal size={18} className="mr-3" />
                        INITIALIZE SYSTEM
                        <ChevronRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                    <p className="text-[10px] text-zinc-600 font-mono uppercase tracking-widest mt-4">
                        v1.0.0 // Restricted Access
                    </p>
                </motion.div>
            </div>
        </div>
    );
};
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Loader2, Lock, Terminal, ShieldAlert, ChevronRight, Eye, EyeOff, Globe } from 'lucide-react';
import { Logo } from '../components/Logo';

export const LoginScreen: React.FC = () => {
    const { login } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    
    // Keep name state for profile creation if needed
    const [name] = useState(''); 

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) return;
        setIsLoading(true);
        await new Promise(r => setTimeout(r, 1200));
        await login(email, name || email.split('@')[0] || 'Operator');
        setIsLoading(false);
    };

    const handleSSO = async (provider: string) => {
        setIsLoading(true);
        await new Promise(r => setTimeout(r, 1500));
        await login(`${provider.toLowerCase()}@apex.os`, `${provider} Agent`);
        setIsLoading(false);
    }

    return (
        <div className="min-h-screen flex bg-black font-sans selection:bg-green-500/30">
            {/* LEFT: THE MANIFESTO (Hidden on Mobile) */}
            <div className="hidden lg:flex w-1/2 flex-col justify-center items-center bg-black relative overflow-hidden border-r border-zinc-900">
                {/* Subtle Grid Background */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(20,20,20,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(20,20,20,0.5)_1px,transparent_1px)] bg-[size:40px_40px] opacity-20"></div>
                
                <div className="absolute top-12 left-12">
                   <Logo size="lg" />
                </div>

                <div className="z-10 text-center space-y-6">
                    <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.8 }}
                        className="text-4xl xl:text-5xl font-black text-white tracking-tight drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]"
                    >
                        MEDIOCRITY IS A CHOICE.
                    </motion.h1>
                    
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 }}
                        className="flex items-center justify-center gap-2 text-zinc-600 font-mono text-xs tracking-widest uppercase"
                    >
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                        </span>
                        System Status: RESTRICTED ACCESS
                    </motion.div>
                </div>
            </div>

            {/* RIGHT: THE AIRLOCK */}
            <div className="w-full lg:w-1/2 bg-zinc-950 flex flex-col justify-center items-center p-6 md:p-8 relative">
                {/* Mobile Logo */}
                <div className="lg:hidden absolute top-8 left-8">
                    <Logo size="sm" />
                </div>

                <div className="max-w-md w-full space-y-8">
                    <div className="space-y-2 text-center lg:text-left">
                        <div className="flex items-center justify-center lg:justify-start gap-2 text-green-500 mb-2">
                            <Terminal size={20} />
                            <span className="text-xs font-mono uppercase tracking-widest">Secure Uplink v1.0</span>
                        </div>
                        <h2 className="text-3xl font-bold text-white tracking-tight">Identification Required</h2>
                        <p className="text-zinc-500 text-sm">Enter your credentials to access the command center.</p>
                    </div>

                    {/* SSO Buttons */}
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={() => handleSSO('Google')} className="flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 text-white p-3 rounded transition-all">
                             <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" className="w-4 h-4" alt="G" />
                             <span className="text-xs font-bold uppercase tracking-wide">Google</span>
                        </button>
                        <button onClick={() => handleSSO('LinkedIn')} className="flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 text-white p-3 rounded transition-all">
                             <span className="bg-white text-zinc-900 font-bold w-4 h-4 flex items-center justify-center text-[10px] rounded-sm">in</span>
                             <span className="text-xs font-bold uppercase tracking-wide">LinkedIn</span>
                        </button>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-900"></div></div>
                        <div className="relative flex justify-center text-xs uppercase"><span className="bg-zinc-950 px-2 text-zinc-600 font-mono tracking-widest">Or Manual Entry</span></div>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider">OPERATOR ID</label>
                            <div className="relative group">
                                <input 
                                    type="email" 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-zinc-900/50 border border-zinc-800 text-white px-4 py-4 rounded-lg focus:outline-none focus:border-green-500/50 focus:ring-1 focus:ring-green-500/20 transition-all font-mono placeholder:text-zinc-700"
                                    placeholder="OPERATOR_EMAIL"
                                    required
                                />
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-green-500 transition-colors">
                                    <ShieldAlert size={16} />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider">SECURITY CLEARANCE</label>
                            <div className="relative group">
                                <input 
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-zinc-900/50 border border-zinc-800 text-white px-4 py-4 rounded-lg focus:outline-none focus:border-green-500/50 focus:ring-1 focus:ring-green-500/20 transition-all font-mono placeholder:text-zinc-700"
                                    placeholder="••••••••••••"
                                    required
                                />
                                <button 
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-700 hover:text-white transition-colors"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <motion.button
                            type="submit"
                            disabled={isLoading}
                            whileHover={{ scale: 1.02, backgroundColor: "#22c55e", color: "#000" }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full bg-zinc-800 text-zinc-300 font-bold h-14 rounded-lg flex items-center justify-center gap-3 uppercase tracking-wider transition-colors group"
                        >
                            {isLoading ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <>
                                    INITIALIZE SYSTEM
                                    <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </motion.button>
                    </form>

                    <div className="pt-8 border-t border-zinc-900 text-center">
                        <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-mono">
                            Unauthorized access is strictly prohibited.
                            <br/>Session ID: {Math.random().toString(36).substring(7).toUpperCase()}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
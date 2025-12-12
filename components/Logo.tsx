import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ className = '', showText = true, size = 'md' }) => {
  const sizeClasses = {
    sm: { icon: 'w-6 h-6', text: 'text-sm' },
    md: { icon: 'w-8 h-8', text: 'text-lg' },
    lg: { icon: 'w-12 h-12', text: 'text-2xl' },
  };

  const { icon, text } = sizeClasses[size];

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Tactical Icon */}
      <div className={`relative flex items-center justify-center ${icon} bg-zinc-900 border border-zinc-800 rounded-sm shadow-[0_0_15px_rgba(0,0,0,0.5)] overflow-hidden group`}>
        {/* Animated Scan Line */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary-500/20 to-transparent translate-y-[-100%] group-hover:translate-y-[100%] transition-transform duration-1000"></div>
        
        {/* Triangle / Apex Symbol */}
        <svg viewBox="0 0 24 24" fill="none" className="w-[60%] h-[60%] text-white relative z-10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter">
          <path d="M12 3L3 21H21L12 3Z" className="fill-zinc-950" />
        </svg>
        
        {/* Focus Reticle */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[40%] w-1 h-1 bg-primary-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)] z-20"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[40%] w-[140%] h-[1px] bg-primary-500/20 z-0"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[40%] w-[1px] h-[140%] bg-primary-500/20 z-0"></div>
      </div>

      {/* Text Brand */}
      {showText && (
        <div className="flex flex-col justify-center">
          <h1 className={`${text} font-black tracking-tighter leading-none text-white uppercase`}>
            Apex<span className="text-primary-500">Focus</span>
          </h1>
          <div className="flex items-center gap-1.5 opacity-60">
             <div className="h-[2px] w-full bg-zinc-800"></div>
             <span className="text-[8px] font-mono tracking-widest text-zinc-500 whitespace-nowrap">OS v1.0</span>
          </div>
        </div>
      )}
    </div>
  );
};
import React from 'react';

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  return (
    <div className={`bg-zinc-950 border border-zinc-900 shadow-xl relative overflow-hidden group ${className}`}>
      {/* Optional: Subtle top highlight for 3D effect */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-zinc-800 to-transparent opacity-50"></div>
      {children}
    </div>
  );
};
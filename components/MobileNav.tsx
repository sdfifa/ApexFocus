import React from 'react';
import { LayoutGrid, Radio, Crosshair, ClipboardList, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

interface MobileNavProps {
  activeTab: string;
  onNavigate: (tab: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ activeTab, onNavigate }) => {
  const navItems = [
    { id: 'dashboard', label: 'CMD', icon: LayoutGrid },
    { id: 'goals', label: 'OBJ', icon: Crosshair },
    { id: 'focus', label: 'ENG', icon: Radio },
    { id: 'review', label: 'RPT', icon: ClipboardList },
    { id: 'calendar', label: 'CAL', icon: Calendar },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-black border-t border-zinc-800 z-40 pb-safe shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="relative flex flex-col items-center justify-center w-full h-full space-y-1"
            >
              {isActive && (
                <motion.div 
                  layoutId="activeTabMobile"
                  className="absolute top-0 w-8 h-0.5 bg-primary-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                />
              )}
              
              <div className={`p-1.5 rounded transition-colors ${isActive ? 'text-primary-500' : 'text-zinc-500'}`}>
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              
              <span className={`text-[9px] font-mono font-bold uppercase tracking-widest ${isActive ? 'text-white' : 'text-zinc-600'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
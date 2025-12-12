import React from 'react';
import { LayoutGrid, Radio, Crosshair, Calendar, ClipboardList, LogOut, Settings, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Logo } from './Logo';

interface SidebarProps {
  activeTab: string;
  onNavigate: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onNavigate }) => {
  const { user, logout } = useAuth();
  
  // Tactical renaming
  const navItems = [
    { id: 'dashboard', label: 'Command', icon: LayoutGrid },
    { id: 'focus', label: 'Engage', icon: Radio },
    { id: 'goals', label: 'Objectives', icon: Crosshair },
    { id: 'calendar', label: 'Timeline', icon: Calendar },
    { id: 'review', label: 'Debrief', icon: ClipboardList },
  ];

  return (
    <div className="hidden lg:flex w-64 bg-black border-r border-zinc-900 h-screen flex-col fixed left-0 top-0 z-40 transition-all duration-300">
      {/* Brand */}
      <div className="h-20 flex items-center justify-start px-6 border-b border-zinc-900 bg-zinc-950/30">
        <Logo size="md" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-8 space-y-2 px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`relative w-full flex items-center gap-4 px-3 py-3 rounded group transition-all duration-200 ${
                isActive 
                  ? 'bg-zinc-900 text-white border border-zinc-800' 
                  : 'text-zinc-500 hover:text-white hover:bg-zinc-950'
              }`}
            >
              <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-primary-500 transition-all duration-300 ${isActive ? 'opacity-100' : 'opacity-0'}`}></div>
              <Icon size={18} className={isActive ? "text-primary-500" : "group-hover:text-zinc-300"} />
              <span className={`text-xs font-bold uppercase tracking-wider ${isActive ? 'text-white' : 'text-zinc-500 group-hover:text-zinc-300'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* User Status */}
      <div className="p-4 border-t border-zinc-900">
        <div className="flex items-center gap-3 p-2 rounded border border-transparent hover:border-zinc-800 hover:bg-zinc-950 transition-all cursor-pointer group mb-2">
           <div className="relative">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="OP" className="w-8 h-8 rounded bg-zinc-800 object-cover grayscale group-hover:grayscale-0 transition-all" />
              ) : (
                <div className="w-8 h-8 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500">
                    <User size={14} />
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-black rounded-full flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
              </div>
           </div>
           
           <div className="overflow-hidden">
             <p className="text-xs font-bold text-white truncate uppercase">{user?.name || 'Unknown'}</p>
             <p className="text-[9px] text-zinc-600 font-mono truncate">{user?.occupation || 'OPERATOR'}</p>
           </div>
        </div>

        <button 
            onClick={logout}
            className="w-full flex items-center justify-start gap-3 px-3 py-2 text-zinc-600 hover:text-red-500 hover:bg-red-950/20 rounded transition-colors"
        >
            <LogOut size={16} /> 
            <span className="text-xs font-bold uppercase tracking-wider">Disconnect</span>
        </button>
      </div>
    </div>
  );
};
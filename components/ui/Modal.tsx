import React, { useEffect } from 'react';
import { X, Terminal } from 'lucide-react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-black border border-zinc-800 w-full max-w-lg shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden"
      >
        {/* Decorative Header Bar */}
        <div className="h-1 w-full bg-gradient-to-r from-zinc-800 via-primary-500 to-zinc-800"></div>
        
        <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-950/50">
          <div className="flex items-center gap-2 text-primary-500">
            <Terminal size={14} />
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-300 font-mono">{title}</h3>
          </div>
          <button onClick={onClose} className="text-zinc-600 hover:text-red-500 transition-colors">
            <X size={18} />
          </button>
        </div>
        
        <div className="p-6">
          {children}
        </div>

        {/* Decorative corner markers */}
        <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-zinc-700"></div>
        <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-zinc-700"></div>
      </motion.div>
    </div>,
    document.body
  );
};
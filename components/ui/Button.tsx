import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  ...props 
}) => {
  // Base: Sharp corners or minimal radius, font tracking for technical feel
  const baseStyles = "inline-flex items-center justify-center font-bold uppercase tracking-wider transition-all focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed border";
  
  const variants = {
    primary: "bg-zinc-100 text-black border-zinc-100 hover:bg-zinc-300 hover:border-zinc-300 shadow-[0_0_15px_rgba(255,255,255,0.1)]",
    secondary: "bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-600 hover:text-white hover:bg-zinc-800",
    outline: "bg-transparent text-zinc-400 border-zinc-700 hover:border-zinc-400 hover:text-white",
    danger: "bg-red-900/20 text-red-500 border-red-900/50 hover:bg-red-900/40 hover:border-red-500",
    ghost: "bg-transparent border-transparent text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900",
  };

  const sizes = {
    sm: "px-3 py-1 text-[10px] h-7 rounded-sm",
    md: "px-5 py-2.5 text-xs h-10 rounded",
    lg: "px-8 py-4 text-sm h-14 rounded-md",
  };

  return (
    <motion.button 
      whileHover={{ scale: props.disabled ? 1 : 1.02 }}
      whileTap={{ scale: props.disabled ? 1 : 0.98 }}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} 
      {...props}
    >
      {children}
    </motion.button>
  );
};
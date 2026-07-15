import React from 'react';

export type BadgeVariant = 'accent' | 'dark' | 'outline' | 'success';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'accent',
  children,
  className = '',
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-heading font-black text-[9px] tracking-widest uppercase px-2.5 py-1 rounded-sm border transition-all duration-150';
  
  const variantClasses = {
    accent: 'bg-accent text-white border-accent shadow-sm shadow-accent/20',
    dark: 'bg-surface-3 text-text-secondary border-border-2',
    outline: 'bg-transparent text-text-secondary border-border',
    success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
  };

  return (
    <span className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
};

interface TagProps {
  children: React.ReactNode;
  className?: string;
}

export const Tag: React.FC<TagProps> = ({ children, className = '' }) => (
  <span className={`inline-flex items-center font-heading font-bold text-[10px] tracking-wider text-text-muted border-l-2 border-accent pl-2.5 ${className}`}>
    {children}
  </span>
);

export default Badge;

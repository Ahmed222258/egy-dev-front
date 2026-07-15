import React from 'react';

export type ButtonVariant = 'primary' | 'ghost' | 'outline-accent' | 'dark';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  iconOnly?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  as?: 'button' | 'a';
  href?: string;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  full = false,
  iconOnly = false,
  leftIcon,
  rightIcon,
  children,
  className = '',
  as: Tag = 'button',
  href,
  ...rest
}) => {
  const baseClasses = 'inline-flex items-center justify-center gap-2 font-heading font-bold text-[13px] tracking-widest uppercase rounded-sm border-[1.5px] border-transparent transition-all duration-150 cursor-pointer whitespace-nowrap relative overflow-hidden select-none active:scale-98';

  const sizeClasses = {
    sm: 'px-4 py-2 text-[11px]',
    md: 'px-6 py-3',
    lg: 'px-8 py-4 text-[15px]'
  };

  const variantClasses = {
    primary: 'bg-accent text-white border-accent hover:bg-accent-hover hover:border-accent-hover hover:shadow-red',
    ghost: 'bg-transparent text-white border-border-2 hover:border-text-primary',
    'outline-accent': 'bg-transparent text-accent border-accent hover:bg-accent hover:text-white',
    dark: 'bg-surface-3 text-white border-border-2 hover:bg-surface-2'
  };

  const classes = [
    baseClasses,
    sizeClasses[size],
    variantClasses[variant],
    full ? 'w-full' : '',
    iconOnly ? 'p-2.5 rounded-md' : '',
    className,
  ].filter(Boolean).join(' ');

  if (Tag === 'a') {
    return (
      <a href={href} className={classes} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {leftIcon}
        {children}
        {rightIcon}
      </a>
    );
  }

  return (
    <button className={classes} {...rest}>
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
};

export default Button;

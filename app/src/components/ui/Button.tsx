import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export default function Button({ 
  children, 
  variant = 'secondary', 
  size = 'md', 
  isLoading, 
  className = '', 
  ...props 
}: ButtonProps) {
  const variantClass = variant === 'ghost' ? '' : `btn-${variant}`;
  const sizeStyle = size === 'sm' ? { padding: 'var(--space-xs) var(--space-md)', fontSize: 'var(--text-xs)' } : 
                    size === 'lg' ? { padding: 'var(--space-md) var(--space-2xl)', fontSize: 'var(--text-lg)' } : {};

  return (
    <button 
      className={`btn ${variantClass} ${className}`}
      style={sizeStyle}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? 'Aguarde...' : children}
    </button>
  );
}

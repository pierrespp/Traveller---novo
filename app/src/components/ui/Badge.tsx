import React from 'react';

type BadgeType = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

interface BadgeProps {
  children: React.ReactNode;
  type?: BadgeType;
  className?: string;
}

export default function Badge({ children, type = 'neutral', className = '' }: BadgeProps) {
  const typeClass = type !== 'neutral' ? `badge-${type}` : '';
  
  return (
    <span className={`badge ${typeClass} ${className}`}>
      {children}
    </span>
  );
}

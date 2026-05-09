import React from 'react';

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
  maxWidth?: string;
}

export default function PageContainer({ children, className = '', maxWidth = '1200px' }: PageContainerProps) {
  return (
    <div 
      className={`page-container ${className}`} 
      style={{ maxWidth }}
    >
      {children}
    </div>
  );
}

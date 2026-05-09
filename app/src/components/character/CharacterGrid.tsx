import React from 'react';

interface CharacterGridProps {
  children: React.ReactNode;
}

export default function CharacterGrid({ children }: CharacterGridProps) {
  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
      gap: 'var(--space-xl)' 
    }}>
      {children}
    </div>
  );
}

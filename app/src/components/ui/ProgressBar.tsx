import React from 'react';

interface ProgressBarProps {
  current: number;
  total: number;
  label?: string;
}

export default function ProgressBar({ current, total, label }: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (current / total) * 100));
  
  return (
    <div className="progress-container" style={{ width: '100%', marginBottom: 'var(--space-xl)' }}>
      <div className="flex-between" style={{ marginBottom: 'var(--space-xs)' }}>
        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-text-muted)' }}>
          {label || 'Progresso'}
        </span>
        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-accent)' }}>
          Passo {current} de {total} ({Math.round(percentage)}%)
        </span>
      </div>
      <div style={{ 
        height: '8px', 
        background: 'var(--color-bg-card)', 
        borderRadius: '4px', 
        overflow: 'hidden',
        border: '1px solid var(--color-border)'
      }}>
        <div style={{ 
          height: '100%', 
          width: `${percentage}%`, 
          background: 'var(--color-accent)',
          transition: 'width 0.3s ease-out'
        }} />
      </div>
    </div>
  );
}

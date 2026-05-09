import React from 'react';
import Badge from './Badge';

interface StatBlockProps {
  label: string;
  value: number | string;
  dm?: number | string;
  className?: string;
}

export default function StatBlock({ label, value, dm, className = '' }: StatBlockProps) {
  const dmValue = typeof dm === 'number' ? (dm >= 0 ? `+${dm}` : dm) : dm;
  
  return (
    <div className={`stat-block ${className}`} style={{
      background: 'var(--color-bg-base)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      padding: 'var(--space-md)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      minWidth: '100px'
    }}>
      <span style={{ 
        fontSize: 'var(--text-xs)', 
        color: 'var(--color-text-muted)', 
        fontWeight: 700, 
        textTransform: 'uppercase',
        marginBottom: 'var(--space-xs)'
      }}>
        {label}
      </span>
      <span style={{ 
        fontSize: 'var(--text-2xl)', 
        fontWeight: 700, 
        fontFamily: 'var(--font-serif)',
        color: 'var(--color-text)'
      }}>
        {value}
      </span>
      {dm !== undefined && (
        <Badge type={typeof dm === 'number' && dm >= 0 ? 'success' : 'danger'} style={{ marginTop: 'var(--space-xs)' }}>
          DM {dmValue}
        </Badge>
      )}
    </div>
  );
}

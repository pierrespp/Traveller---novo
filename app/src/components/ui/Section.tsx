import React from 'react';

interface SectionProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export default function Section({ title, description, children, className = '' }: SectionProps) {
  return (
    <section className={`section ${className}`}>
      {(title || description) && (
        <div style={{ marginBottom: 'var(--space-xl)' }}>
          {title && <h2 style={{ marginBottom: 'var(--space-xs)' }}>{title}</h2>}
          {description && <p className="text-muted">{description}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

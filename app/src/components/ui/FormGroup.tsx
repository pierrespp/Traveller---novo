import React from 'react';

interface FormGroupProps {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
  required?: boolean;
}

export default function FormGroup({ label, error, children, className = '', required }: FormGroupProps) {
  return (
    <div className={`form-group ${className}`} style={{ marginBottom: 'var(--space-lg)' }}>
      <label style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>
          {label}
          {required && <span style={{ color: 'var(--color-danger)', marginLeft: '4px' }}>*</span>}
        </span>
        {error && <span style={{ color: 'var(--color-danger)', fontWeight: 400 }}>{error}</span>}
      </label>
      {children}
    </div>
  );
}

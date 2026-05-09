import React from 'react';

export default function Footer() {
  return (
    <footer style={{ 
      marginTop: 'auto', 
      padding: 'var(--space-2xl) 0', 
      borderTop: '1px solid var(--color-border)',
      textAlign: 'center',
      color: 'var(--color-text-muted)',
      fontSize: 'var(--text-sm)'
    }}>
      <div className="page-container">
        <p>© {new Date().getFullYear()} Traveller Character Generator. Baseado nas regras do Traveller.</p>
      </div>
    </footer>
  );
}

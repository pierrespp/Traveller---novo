import React from 'react';
import Link from 'next/link';

export default function Header() {
  return (
    <header className="header" style={{ 
      borderBottom: '1px solid var(--color-border)',
      padding: 'var(--space-lg) 0',
      marginBottom: 'var(--space-2xl)'
    }}>
      <div className="flex-between page-container" style={{ padding: '0 var(--space-xl)' }}>
        <Link href="/" style={{ fontSize: 'var(--text-xl)', fontWeight: 700, fontFamily: 'var(--font-serif)', color: 'var(--color-accent)' }}>
          TRAVELLER
        </Link>
        <nav className="flex" style={{ gap: 'var(--space-xl)' }}>
          <Link href="/" className="text-muted" style={{ fontWeight: 500 }}>Início</Link>
          <Link href="/editor" className="text-muted" style={{ fontWeight: 500 }}>Editor</Link>
        </nav>
      </div>
    </header>
  );
}

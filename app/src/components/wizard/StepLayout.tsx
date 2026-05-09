import React from 'react';
import Card from '../ui/Card';
import ProgressBar from '../ui/ProgressBar';

interface StepLayoutProps {
  title: string;
  subtitle?: string;
  currentStep: number;
  totalSteps: number;
  children: React.ReactNode;
}

export default function StepLayout({ title, subtitle, currentStep, totalSteps, children }: StepLayoutProps) {
  return (
    <div className="fade-in">
      <div style={{ marginBottom: 'var(--space-2xl)' }}>
        <h2 style={{ marginBottom: 'var(--space-sm)' }}>
          Simulação: <span style={{ color: 'var(--color-accent)' }}>{title}</span>
        </h2>
        <ProgressBar current={currentStep} total={totalSteps} label="Progresso da Simulação" />
      </div>
      
      <Card title={subtitle}>
        {children}
      </Card>
    </div>
  );
}

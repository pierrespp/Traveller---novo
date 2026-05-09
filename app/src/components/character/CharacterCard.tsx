import React from 'react';
import Link from 'next/link';
import Card from '../ui/Card';
import Badge from '../ui/Badge';

interface CharacterCardProps {
  id: string;
  name: string;
  species: string;
  career?: string;
  age?: number;
  status?: string;
}

export default function CharacterCard({ id, name, species, career, age, status }: CharacterCardProps) {
  return (
    <Link href={`/character/${id}`} style={{ textDecoration: 'none' }}>
      <Card 
        title={name} 
        subtitle={species}
        className="fade-in"
        footer={
          <div className="flex-between">
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
              {career || 'Sem Carreira'} {age ? `| ${age} anos` : ''}
            </span>
            <Badge type={status === 'Ativo' ? 'success' : 'neutral'}>
              {status || 'Em Criação'}
            </Badge>
          </div>
        }
      >
        <div style={{ minHeight: '40px', display: 'flex', alignItems: 'center' }}>
          <p style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
            {career ? `Viajante experiente no setor.` : `Iniciando sua jornada pelas estrelas.`}
          </p>
        </div>
      </Card>
    </Link>
  );
}

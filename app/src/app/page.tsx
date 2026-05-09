"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/layout/MainLayout";
import PageContainer from "@/components/layout/PageContainer";
import Section from "@/components/ui/Section";
import Button from "@/components/ui/Button";
import CharacterGrid from "@/components/character/CharacterGrid";
import CharacterCard from "@/components/character/CharacterCard";

interface Character {
  id: string;
  name: string;
  species: string;
  status: string;
  totalTerms: number;
  updatedAt: string;
}

export default function Home() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/characters")
      .then((res) => res.json())
      .then((data) => {
        setCharacters(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load characters", err);
        setLoading(false);
      });
  }, []);

  const startNewCharacter = async () => {
    try {
      const res = await fetch("/api/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Desconhecido" }),
      });
      const data = await res.json();
      if (data.id) {
        router.push(`/create/${data.id}`);
      }
    } catch (err) {
      console.error("Failed to create character", err);
    }
  };

  return (
    <MainLayout>
      <PageContainer>
        <Section 
          title="Terminais de Viajantes" 
          description="Selecione um viajante existente ou inicie uma nova simulação de vida."
        >
          <div className="flex-between" style={{ marginBottom: "var(--space-2xl)" }}>
            <div />
            <Button variant="primary" onClick={startNewCharacter}>
              + Novo Viajante
            </Button>
          </div>

          {loading ? (
            <div style={{ textAlign: "center", padding: "var(--space-3xl)", color: "var(--color-text-muted)" }}>
              <div className="fade-in">Estabelecendo link de dados com a Marinha...</div>
            </div>
          ) : characters.length === 0 ? (
            <div style={{ textAlign: "center", padding: "var(--space-3xl)", color: "var(--color-text-muted)" }}>
              <div className="fade-in">Nenhum viajante encontrado nos registros imperiais.</div>
            </div>
          ) : (
            <CharacterGrid>
              {characters.map((char) => (
                <CharacterCard
                  key={char.id}
                  id={char.id}
                  name={char.name}
                  species={char.species}
                  career={char.status === 'CREATING' ? 'Em Treinamento' : 'Viajante'}
                  status={char.status === 'CREATING' ? 'Em Criação' : 'Ativo'}
                />
              ))}
            </CharacterGrid>
          )}
        </Section>
      </PageContainer>
    </MainLayout>
  );
}

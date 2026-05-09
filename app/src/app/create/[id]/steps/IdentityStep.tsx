"use client";

import { useState } from "react";
import FormGroup from "@/components/ui/FormGroup";
import Button from "@/components/ui/Button";

export default function IdentityStep({ character, onComplete }: { character: any, onComplete: (data: any) => void }) {
  const [name, setName] = useState(character.name === "Desconhecido" ? "" : character.name);
  const [species, setSpecies] = useState(character.species || "Humano");
  const [gender, setGender] = useState(character.gender || "");
  const [homeworld, setHomeworld] = useState(character.homeworld || "");
  const [tradeCodes, setTradeCodes] = useState(character.homeworldTrade || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    
    onComplete({
      name,
      species,
      gender,
      homeworld,
      homeworldTrade: tradeCodes
    });
  };

  return (
    <div className="fade-in">
      <form onSubmit={handleSubmit}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-xl)", marginBottom: "var(--space-2xl)" }}>
          <FormGroup label="Nome Completo" required>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="Ex: Alexander Jamison"
              required 
            />
          </FormGroup>
          
          <FormGroup label="Espécie">
            <select value={species} onChange={(e) => setSpecies(e.target.value)}>
              <option value="Humano">Humano (Padrão Imperial)</option>
              <option value="Aslan">Aslan</option>
              <option value="Vargr">Vargr</option>
            </select>
            <p className="text-muted" style={{ fontSize: "var(--text-xs)", marginTop: "var(--space-xs)" }}>
              Humanos rolam 2d6 para todos os atributos biológicos.
            </p>
          </FormGroup>
          
          <FormGroup label="Gênero (Opcional)">
            <input 
              type="text" 
              value={gender} 
              onChange={(e) => setGender(e.target.value)} 
            />
          </FormGroup>
          
          <FormGroup label="Idade Biológica Inicial">
            <input 
              type="number" 
              value={18} 
              disabled 
              style={{ opacity: 0.7 }}
            />
            <p className="text-muted" style={{ fontSize: "var(--text-xs)", marginTop: "var(--space-xs)" }}>
              Todos os viajantes iniciam aos 18 anos.
            </p>
          </FormGroup>
        </div>

        <h4 style={{ marginBottom: "var(--space-lg)", paddingBottom: "var(--space-sm)", borderBottom: "1px solid var(--color-border)" }}>Mundo de Origem</h4>
        
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-xl)", marginBottom: "var(--space-2xl)" }}>
          <FormGroup label="Nome do Planeta (UWP Opcional)">
            <input 
              type="text" 
              value={homeworld} 
              onChange={(e) => setHomeworld(e.target.value)} 
              placeholder="Ex: Regina (A788899-C)"
            />
          </FormGroup>
          
          <FormGroup label="Códigos de Comércio (Trade Codes)">
            <input 
              type="text" 
              value={tradeCodes} 
              onChange={(e) => setTradeCodes(e.target.value)} 
              placeholder="Ex: In, Ht, Ri"
            />
            <p className="text-muted" style={{ fontSize: "var(--text-xs)", marginTop: "var(--space-xs)" }}>
              Separados por vírgula (Ex: In, Ht). Isso definirá suas perícias iniciais.
            </p>
          </FormGroup>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <Button type="submit" variant="primary" disabled={!name}>
            Confirmar e Prosseguir →
          </Button>
        </div>
      </form>
    </div>
  );
}

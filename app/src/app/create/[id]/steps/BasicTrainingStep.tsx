"use client";

import { useState } from "react";

export default function BasicTrainingStep({ character, ruleset, onComplete }: { character: any, ruleset: any, onComplete: (data: any) => void }) {
  const [completed, setCompleted] = useState(false);

  const stepState = JSON.parse(character.stepState || '{}');
  const careerId = stepState.careerId;
  const careerDef = ruleset.careers.find((c: any) => c.id === careerId);

  // Check if this is the first term of the first career
  const isFirstTerm = character.totalTerms === 0 || (character.totalTerms === 1 && stepState.universityCompleted);

  // If not first term, skip basic training automatically
  if (!isFirstTerm && !completed) {
    setTimeout(() => onComplete({}), 100);
    return null;
  }

  const serviceSkills = careerDef?.skillTables?.service || [];

  const handleConfirm = async () => {
    setCompleted(true);
    
    // Convert string array to objects (handling "drive|flyer" choices by picking the first for simplicity in this MVP)
    const skillsToAdd = serviceSkills.map((skillKey: string) => {
      const actualId = skillKey.includes('|') ? skillKey.split('|')[0] : skillKey;
      const skillDef = ruleset.skills.find((s: any) => s.id === actualId);
      
      return {
        skillId: actualId,
        skillNamePt: skillDef?.namePt || actualId,
        level: 0
      };
    });

    try {
      await fetch(`/api/characters/${character.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ADD_SKILLS",
          payload: { skills: skillsToAdd }
        })
      });
      
      onComplete({});
    } catch (err) {
      console.error("Failed to add basic training skills", err);
    }
  };

  if (!careerDef) return <div>Erro: Carreira não encontrada.</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ color: "var(--accent)" }}>Treinamento Básico: {careerDef.namePt}</h3>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: "0.5rem" }}>
          Como este é o seu primeiro termo em sua primeira carreira, você recebe todas as Perícias de Serviço no Nível 0 automaticamente.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        {serviceSkills.map((skillKey: string, idx: number) => {
          const actualId = skillKey.includes('|') ? skillKey.split('|')[0] : skillKey;
          const skillDef = ruleset.skills.find((s: any) => s.id === actualId);
          
          return (
            <div 
              key={idx}
              style={{ 
                background: "rgba(16, 185, 129, 0.1)",
                border: "1px solid var(--success)",
                padding: "1rem", 
                borderRadius: "8px", 
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <h4 style={{ color: "var(--success)" }}>
                {skillDef?.namePt || actualId}
              </h4>
              <span className="badge green">Nível 0</span>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button 
          className="primary" 
          onClick={handleConfirm} 
          disabled={completed}
        >
          {completed ? "Salvando..." : "Receber Treinamento Básico →"}
        </button>
      </div>
    </div>
  );
}

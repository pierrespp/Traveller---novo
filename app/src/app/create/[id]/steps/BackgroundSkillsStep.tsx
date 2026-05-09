"use client";

import { useState, useMemo } from "react";
import { calculateDM } from "@/lib/rules-engine";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";

export default function BackgroundSkillsStep({ character, ruleset, onComplete }: { character: any, ruleset: any, onComplete: (data: any) => void }) {
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);

  // Array of valid background skills for ALL worlds
  const universalBackgroundSkills = [
    "admin", "animals", "art", "athletics", "carouse", "drive", "electronics", 
    "flyer", "language", "mechanic", "medic", "profession", "science", "seafarer", 
    "streetwise", "survival", "vaccSuit"
  ];

  // Number of skills allowed
  const eduDm = calculateDM(character.edu || 0);
  const maxSkills = Math.max(1, 3 + eduDm);

  const availableSkills = useMemo(() => {
    return ruleset.skills.filter((s: any) => universalBackgroundSkills.includes(s.id));
  }, [ruleset]);

  const toggleSkill = (skillId: string) => {
    if (selectedSkills.includes(skillId)) {
      setSelectedSkills(selectedSkills.filter(id => id !== skillId));
    } else if (selectedSkills.length < maxSkills) {
      setSelectedSkills([...selectedSkills, skillId]);
    }
  };

  const handleConfirm = async () => {
    if (selectedSkills.length < maxSkills) return;

    const skillsToAdd = selectedSkills.map(skillId => {
      const skillDef = ruleset.skills.find((s: any) => s.id === skillId);
      return {
        skillId,
        skillNamePt: skillDef?.namePt || skillId,
        specialty: null,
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
      console.error("Failed to save background skills", err);
    }
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: "var(--space-xl)" }}>
        <h3 style={{ color: "var(--color-accent)", margin: 0 }}>Perícias Prévias (Background Skills)</h3>
        <p className="text-muted" style={{ fontSize: "var(--text-sm)", marginTop: "var(--space-xs)" }}>
          O ambiente em que o personagem cresceu (<strong>{character.homeworld || "Desconhecido"}</strong>) fornece o seu pacote inicial de competências básicas.
        </p>
      </div>

      <div style={{ 
        background: "var(--color-bg-base)", 
        border: "1px solid var(--color-border)", 
        padding: "var(--space-lg)", 
        borderRadius: "var(--radius-md)", 
        marginBottom: "var(--space-2xl)", 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center" 
      }}>
        <div>
          <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", textTransform: "uppercase" }}>Capacidade de Aprendizado</div>
          <div style={{ fontWeight: 600 }}>Educação (EDU) {character.edu} → DM {eduDm > 0 ? `+${eduDm}` : eduDm}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", textTransform: "uppercase" }}>Seleções Restantes</div>
          <div style={{ fontSize: "var(--text-xl)", fontWeight: 700, color: selectedSkills.length === maxSkills ? "var(--color-success)" : "var(--color-accent)" }}>
            {maxSkills - selectedSkills.length} / {maxSkills}
          </div>
        </div>
      </div>

      <div style={{ marginBottom: "var(--space-2xl)" }}>
        <h4 style={{ marginBottom: "var(--space-lg)", fontSize: "var(--text-xs)", textTransform: "uppercase", letterSpacing: "1px", color: "var(--color-text-muted)" }}>
          Selecione {maxSkills} Perícias para receber no Nível 0
        </h4>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "var(--space-md)" }}>
          {availableSkills.map((skill: any) => {
            const isSelected = selectedSkills.includes(skill.id);
            const isDisabled = !isSelected && selectedSkills.length >= maxSkills;
            
            return (
              <button
                key={skill.id}
                disabled={isDisabled}
                onClick={() => toggleSkill(skill.id)}
                className={isSelected ? "primary" : ""}
                style={{
                  textAlign: "left",
                  padding: "var(--space-md)",
                  background: isSelected ? "var(--color-accent)" : "var(--color-bg-base)",
                  color: isSelected ? "var(--color-primary)" : "var(--color-text)",
                  border: `1px solid ${isSelected ? "var(--color-accent)" : "var(--color-border)"}`,
                  borderRadius: "var(--radius-sm)",
                  opacity: isDisabled ? 0.4 : 1,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  cursor: isDisabled ? "not-allowed" : "pointer",
                  transition: "all 0.2s"
                }}
              >
                <span style={{ fontWeight: 600 }}>{skill.namePt}</span>
                {isSelected && <span style={{ fontWeight: 700 }}>✓</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-between">
        <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", fontStyle: "italic", maxWidth: "400px" }}>
          Nota: Perícias de Nível 0 anulam a penalidade de -3 para leigos, permitindo que você realize testes básicos sem desvantagem.
        </div>
        <Button 
          variant="primary" 
          onClick={handleConfirm} 
          disabled={selectedSkills.length < maxSkills}
        >
          Confirmar Seleção →
        </Button>
      </div>
    </div>
  );
}

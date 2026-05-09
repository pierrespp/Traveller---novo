"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

export default function CareerSelectStep({ character, ruleset, onComplete }: { character: any, ruleset: any, onComplete: (data: any) => void }) {
  const [selectedCareer, setSelectedCareer] = useState<string | null>(null);

  const careers = ruleset.careers || [];

  const handleConfirm = () => {
    if (!selectedCareer) return;

    const careerDef = careers.find((c: any) => c.id === selectedCareer);
    if (!careerDef) return;

    onComplete({
      careerId: selectedCareer,
      careerNamePt: careerDef.namePt
    });
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: "var(--space-xl)" }}>
        <h3 style={{ color: "var(--color-accent)", margin: 0 }}>Seleção de Carreira</h3>
        <p className="text-muted" style={{ fontSize: "var(--text-sm)", marginTop: "var(--space-xs)" }}>
          Escolha a carreira que deseja pleitear neste termo. Se for reprovado no teste de Qualificação, você irá para o Draft ou se tornará um Errante.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "var(--space-lg)", marginBottom: "var(--space-2xl)" }}>
        {careers.map((career: any) => {
          const isSelected = selectedCareer === career.id;
          
          return (
            <div 
              key={career.id}
              onClick={() => setSelectedCareer(career.id)}
              style={{ 
                background: isSelected ? "var(--color-bg-card)" : "var(--color-bg-base)",
                border: `1px solid ${isSelected ? "var(--color-accent)" : "var(--color-border)"}`,
                padding: "var(--space-lg)", 
                borderRadius: "var(--radius-md)", 
                cursor: "pointer",
                transition: "all 0.2s",
                boxShadow: isSelected ? "var(--shadow-md)" : "none",
                transform: isSelected ? "translateY(-2px)" : "none"
              }}
            >
              <div className="flex-between" style={{ marginBottom: "var(--space-sm)" }}>
                <h4 style={{ margin: 0, color: isSelected ? "var(--color-accent)" : "var(--color-text)" }}>
                  {career.namePt}
                </h4>
                {isSelected && <Badge type="success">Selecionado</Badge>}
              </div>
              <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-xs)", marginBottom: "var(--space-sm)" }}>
                  <Badge type="neutral">Qualificação: {career.qualification.attribute.toUpperCase()} {career.qualification.target}+</Badge>
                </div>
                <div>
                  <strong style={{ color: "var(--color-text)", display: "block", marginBottom: "4px" }}>Designações:</strong>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                    {career.assignments.map((a: any) => (
                      <span key={a.id} style={{ background: "var(--color-border)", padding: "2px 6px", borderRadius: "2px" }}>{a.namePt}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button 
          variant="primary" 
          onClick={handleConfirm} 
          disabled={!selectedCareer}
        >
          Tentar Qualificação →
        </Button>
      </div>
    </div>
  );
}

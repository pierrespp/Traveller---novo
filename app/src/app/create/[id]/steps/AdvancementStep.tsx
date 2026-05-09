"use client";

import { useState } from "react";
import { advancementCheck } from "@/lib/rules-engine";

export default function AdvancementStep({ character, ruleset, onComplete }: { character: any, ruleset: any, onComplete: (data: any) => void }) {
  const [result, setResult] = useState<any>(null);

  const stepState = JSON.parse(character.stepState || '{}');
  const careerId = stepState.careerId;
  const careerDef = ruleset.careers.find((c: any) => c.id === careerId);

  const assignment = careerDef?.assignments?.[0]; // Simplified for MVP
  const attrKey = assignment?.advancement.attribute || "int";
  const attrValue = character[attrKey] || 0;
  
  // Calculate terms in this career
  const termsInCareer = character.terms?.filter((t: any) => t.careerId === careerId).length || 1;

  const rollAdvancement = () => {
    // Determine target, Drifters don't really have advancement in the same way, but let's just use 7 if undefined
    const target = assignment?.advancement.target || 7;
    
    const check = advancementCheck(attrValue, target, termsInCareer, 0);
    setResult(check);
  };

  const handleConfirm = () => {
    if (!result) return;
    
    const data: any = {
      advancementRoll: result.total,
      advancementSuccess: result.success
    };

    if (result.forcedOut) {
      // Mustering out logic will catch this later
    }

    onComplete(data);
  };

  if (!careerDef) return <div>Erro: Carreira não encontrada.</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ color: "var(--accent)" }}>Promoção (Advancement): {careerDef.namePt}</h3>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: "0.5rem" }}>
          Teste para ver se você sobe de patente ou ganha mais reconhecimento neste termo.
        </p>
      </div>

      {!result ? (
        <div style={{ textAlign: "center", padding: "3rem", background: "var(--bg-panel)", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
          <div style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>
            Teste de {attrKey.toUpperCase()}: Alvo {assignment?.advancement.target || 7}+
          </div>
          <button className="primary" onClick={rollAdvancement} style={{ fontSize: "1.25rem", padding: "1rem 2rem" }}>
            🎲 Rolar Promoção
          </button>
        </div>
      ) : (
        <div>
          <div style={{ 
            background: "var(--bg-panel)", border: `1px solid ${result.success ? "var(--success)" : "var(--border-color)"}`,
            padding: "2rem", borderRadius: "8px", marginBottom: "2rem", textAlign: "center"
          }}>
            <h3 style={{ color: result.success ? "var(--success)" : "var(--text-main)", marginBottom: "1rem" }}>
              {result.success ? "Promovido!" : "Sem promoção neste termo."}
            </h3>
            <div style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "1rem" }}>
              Rolou: {result.total} <span style={{ fontSize: "1rem", color: "var(--text-muted)" }}>(Alvo: {result.target})</span>
            </div>
            
            {result.forcedOut && (
              <div className="badge red" style={{ marginTop: "1rem" }}>
                Forçado a Sair: Rolagem menor ou igual aos anos na carreira. Você deve sair após este termo.
              </div>
            )}
            
            {result.success && (
              <p style={{ color: "var(--text-muted)", marginTop: "1rem" }}>
                Você ganhou um Rank nesta carreira e rolará uma perícia bônus extra.
              </p>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button className="primary" onClick={handleConfirm}>
              Avançar para Perícias do Termo →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

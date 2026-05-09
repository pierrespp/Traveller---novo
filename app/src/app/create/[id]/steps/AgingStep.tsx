"use client";

import { useState } from "react";
import { agingRoll, shouldAge } from "@/lib/rules-engine";

export default function AgingStep({ character, ruleset, onComplete }: { character: any, ruleset: any, onComplete: (data: any) => void }) {
  const [result, setResult] = useState<any>(null);

  // A term just finished. Total terms includes the one we just finished.
  const terms = character.totalTerms;
  const needsAging = shouldAge(terms);
  const currentAge = 18 + (terms * 4);

  // Auto-skip if not old enough
  if (!needsAging && !result) {
    setTimeout(() => onComplete({}), 100);
    return null;
  }

  const rollForAging = () => {
    const check = agingRoll(terms);
    setResult(check);
  };

  const handleConfirm = async () => {
    if (!result) return;
    
    // Apply effects if any
    if (result.effects.length > 0) {
      const updatePayload: any = {};
      
      result.effects.forEach((effect: any) => {
        // If crisis, there's a choice involved, but for MVP we auto-apply exactly what's requested.
        // Actually the rules-engine returned predefined reductions for now.
        const key = `current${effect.attribute.charAt(0).toUpperCase() + effect.attribute.slice(1)}`;
        if (character[key] !== undefined) {
          updatePayload[key] = Math.max(1, character[key] - effect.reduction);
        }
      });
      
      try {
        await fetch(`/api/characters/${character.id}/step`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "UPDATE_STEP",
            payload: updatePayload
          })
        });
      } catch (err) {
        console.error("Failed to update attributes from aging", err);
      }
    }
    
    onComplete({});
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ color: "var(--accent)" }}>Efeitos do Envelhecimento</h3>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: "0.5rem" }}>
          Ao final do seu {terms}º termo, você atingiu {currentAge} anos. A partir do 4º termo (34 anos), você deve testar os efeitos físicos do envelhecimento.
        </p>
      </div>

      {!result ? (
        <div style={{ textAlign: "center", padding: "3rem", background: "var(--bg-panel)", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
          <div style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>
            Teste de Envelhecimento: 2d6 - {terms} (Termos)
          </div>
          <button className="primary" onClick={rollForAging} style={{ fontSize: "1.25rem", padding: "1rem 2rem" }}>
            🎲 Rolar Envelhecimento
          </button>
        </div>
      ) : (
        <div>
          <div style={{ 
            background: "var(--bg-panel)", border: `1px solid ${result.effects.length === 0 ? "var(--success)" : "var(--warning)"}`,
            padding: "2rem", borderRadius: "8px", marginBottom: "2rem", textAlign: "center"
          }}>
            <h3 style={{ color: result.effects.length === 0 ? "var(--success)" : "var(--warning)", marginBottom: "1rem" }}>
              {result.effects.length === 0 ? "Nenhum efeito permanente." : "Você sente o peso da idade."}
            </h3>
            <div style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "1rem" }}>
              Resultado: {result.result} <span style={{ fontSize: "1rem", color: "var(--text-muted)" }}>(Rolou: {result.roll.total} - {terms})</span>
            </div>
            
            {result.effects.length > 0 && (
              <div style={{ marginTop: "1rem", textAlign: "left", background: "rgba(245, 158, 11, 0.1)", padding: "1rem", borderRadius: "4px" }}>
                <h4 style={{ color: "var(--warning)", marginBottom: "0.5rem" }}>Reduções Físicas:</h4>
                <ul style={{ paddingLeft: "1.5rem" }}>
                  {result.effects.map((ef: any, idx: number) => (
                    <li key={idx}>
                      {ef.attribute.toUpperCase()}: -{ef.reduction}
                    </li>
                  ))}
                </ul>
                {result.crisis && (
                  <div className="badge red" style={{ marginTop: "1rem" }}>
                    Crise de Envelhecimento! Procure tratamento médico imediato.
                  </div>
                )}
              </div>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button className="primary" onClick={handleConfirm}>
              Avançar →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

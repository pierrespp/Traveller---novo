"use client";

import { useState } from "react";
import { survivalCheck, roll1d6 } from "@/lib/rules-engine";

export default function SurvivalStep({ character, ruleset, onComplete }: { character: any, ruleset: any, onComplete: (data: any) => void }) {
  const [result, setResult] = useState<any>(null);
  const [mishapResult, setMishapResult] = useState<any>(null);

  const stepState = JSON.parse(character.stepState || '{}');
  const careerId = stepState.careerId;
  const careerDef = ruleset.careers.find((c: any) => c.id === careerId);

  // Pick the first assignment if the user hasn't selected one yet. 
  // In a full implementation we'd have a separate step to select assignments.
  // For simplicity, we default to the first assignment in this MVP.
  const assignment = careerDef?.assignments?.[0];
  const attrKey = assignment?.survival.attribute || "end";
  const attrValue = character[attrKey] || 0;

  const rollSurvival = () => {
    // Check if there are bonuses
    const bonus = 0; // simplified
    
    // Some careers like Drifter have automatic survival? No, drifter has survival rolls too
    const check = survivalCheck(attrValue, assignment?.survival.target || 8, bonus);
    setResult(check);

    if (!check.success) {
      // Roll mishap
      const mRoll = roll1d6();
      const mishapText = careerDef.mishaps[mRoll.total.toString()] || "Desastre desconhecido.";
      setMishapResult({
        roll: mRoll.total,
        text: mishapText
      });
    }
  };

  const handleConfirm = () => {
    if (!result) return;
    
    const data: any = {
      survived: result.success
    };

    if (!result.success) {
      data.mishapRoll = mishapResult.roll;
      data.mishapResult = mishapResult.text;
      // Note: If failed survival, they are forced out and go directly to MUSTERING_OUT or AGING
      // In this MVP, we will set a flag so the next steps know to skip.
      // But we need to define the skip logic.
    }
    
    // If failed, they lose the benefit roll for this term (except some special rules).
    onComplete(data);
  };

  if (!careerDef) return <div>Erro: Carreira não encontrada.</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ color: "var(--accent)" }}>Sobrevivência: {careerDef.namePt} ({assignment?.namePt})</h3>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: "0.5rem" }}>
          Você deve provar que não pereceu ou foi demitido durante os 4 anos deste termo.
        </p>
      </div>

      {!result ? (
        <div style={{ textAlign: "center", padding: "3rem", background: "var(--bg-panel)", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
          <div style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>
            Teste de {attrKey.toUpperCase()}: Alvo {assignment?.survival.target}+
          </div>
          <button className="primary" onClick={rollSurvival} style={{ fontSize: "1.25rem", padding: "1rem 2rem" }}>
            🎲 Rolar Sobrevivência
          </button>
        </div>
      ) : (
        <div>
          <div style={{ 
            background: "var(--bg-panel)", border: `1px solid ${result.success ? "var(--success)" : "var(--danger)"}`,
            padding: "2rem", borderRadius: "8px", marginBottom: "2rem", textAlign: "center"
          }}>
            <h3 style={{ color: result.success ? "var(--success)" : "var(--danger)", marginBottom: "1rem" }}>
              {result.success ? "Sobreviveu!" : "Falhou na Sobrevivência."}
            </h3>
            <div style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "1rem" }}>
              Rolou: {result.total} <span style={{ fontSize: "1rem", color: "var(--text-muted)" }}>(Alvo: {result.target})</span>
            </div>
            {result.naturalTwo && (
              <p style={{ color: "var(--danger)", fontWeight: "bold", marginTop: "1rem" }}>
                Falha Automática: Você rolou um 2 natural (Olhos de Cobra).
              </p>
            )}
          </div>

          {!result.success && mishapResult && (
            <div style={{ padding: "1.5rem", background: "rgba(239, 68, 68, 0.1)", border: "1px solid var(--danger)", borderRadius: "8px", marginBottom: "2rem" }}>
              <h4 style={{ color: "var(--danger)", marginBottom: "0.5rem" }}>
                Incidente (Mishap): Resultado {mishapResult.roll}
              </h4>
              <p style={{ color: "var(--text-main)", fontSize: "1rem" }}>
                {mishapResult.text}
              </p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: "1rem" }}>
                O termo foi abortado. Você perde a rolagem de Benefícios de Saída (Mustering Out) deste termo e é forçado a abandonar esta carreira.
              </p>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button className="primary" onClick={handleConfirm}>
              {result.success ? "Avançar para Eventos →" : "Continuar para Envelhecimento/Saída →"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

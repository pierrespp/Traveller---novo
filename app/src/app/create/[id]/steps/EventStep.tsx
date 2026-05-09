"use client";

import { useState } from "react";
import { roll2d6 } from "@/lib/rules-engine";

export default function EventStep({ character, ruleset, onComplete }: { character: any, ruleset: any, onComplete: (data: any) => void }) {
  const [result, setResult] = useState<any>(null);

  const stepState = JSON.parse(character.stepState || '{}');
  const careerId = stepState.careerId;
  const careerDef = ruleset.careers.find((c: any) => c.id === careerId);

  const rollEvent = () => {
    const roll = roll2d6();
    const eventText = careerDef?.events[roll.total.toString()] || "Evento desconhecido.";
    
    setResult({
      roll: roll.total,
      text: eventText
    });
  };

  const handleConfirm = () => {
    if (!result) return;
    
    // In a full game, events could automatically apply skills or modifiers.
    // In this MVP, we save the text, and the player would manually adjust their sheet later,
    // or we'd have a complex parser. We just save the event result.
    onComplete({
      eventRoll: result.roll,
      eventResult: result.text
    });
  };

  if (!careerDef) return <div>Erro: Carreira não encontrada.</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ color: "var(--accent)" }}>Evento de Carreira: {careerDef.namePt}</h3>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: "0.5rem" }}>
          Role na tabela de eventos para descobrir o que aconteceu com você durante este termo de 4 anos.
        </p>
      </div>

      {!result ? (
        <div style={{ textAlign: "center", padding: "3rem", background: "var(--bg-panel)", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
          <div style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>
            Tabela de Eventos (2d6)
          </div>
          <button className="primary" onClick={rollEvent} style={{ fontSize: "1.25rem", padding: "1rem 2rem" }}>
            🎲 Rolar Evento
          </button>
        </div>
      ) : (
        <div>
          <div style={{ 
            background: "var(--bg-panel)", border: `1px solid var(--accent)`,
            padding: "2rem", borderRadius: "8px", marginBottom: "2rem", textAlign: "center"
          }}>
            <h3 style={{ color: "var(--accent)", marginBottom: "1rem" }}>
              Resultado: {result.roll}
            </h3>
            <div style={{ fontSize: "1.25rem", color: "var(--text-main)" }}>
              {result.text === "__TODO__" ? (
                <span style={{ color: "var(--warning)" }}>
                  ⚠️ Evento não definido no ruleset. (Use o Editor para preencher)
                </span>
              ) : (
                result.text
              )}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button className="primary" onClick={handleConfirm}>
              Avançar para Promoção (Advancement) →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

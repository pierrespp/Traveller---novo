"use client";

import { useState } from "react";
import { qualificationCheck, draftRoll } from "@/lib/rules-engine";

export default function QualificationStep({ character, ruleset, onComplete }: { character: any, ruleset: any, onComplete: (data: any) => void }) {
  const [result, setResult] = useState<any>(null);
  const [draftResult, setDraftResult] = useState<any>(null);

  // We read the choice stored in stepState.careerId from previous step
  const stepState = JSON.parse(character.stepState || '{}');
  const careerId = stepState.careerId;
  const careerDef = ruleset.careers.find((c: any) => c.id === careerId);

  // Determine attribute value
  const attrKey = careerDef?.qualification.attribute;
  const attrValue = attrKey === 'none' ? 0 : character[attrKey];

  const rollQualification = () => {
    if (attrKey === 'none') {
      setResult({ success: true, message: "Qualificação automática." });
      return;
    }

    // Number of previous careers (simplify by looking at terms)
    // A proper implementation would count distinct careerIds in character.terms
    const previousCareers = Array.from(new Set(character.terms?.map((t: any) => t.careerId) || [])).length;
    
    // Check if there are bonuses from pre-career (e.g. university)
    const bonus = 0; // simplified for now

    const check = qualificationCheck(attrValue, careerDef.qualification.target, previousCareers, bonus);
    setResult(check);
  };

  const handleDraft = () => {
    const d = draftRoll();
    const draftCareer = ruleset.careers.find((c: any) => c.id === d.careerId);
    setDraftResult({
      roll: d.roll,
      careerId: d.careerId,
      careerNamePt: draftCareer?.namePt || d.careerId,
      isDraft: true
    });
  };

  const handleDrifter = () => {
    setDraftResult({
      careerId: "drifter",
      careerNamePt: "Errante",
      isDrifter: true
    });
  };

  const handleConfirm = () => {
    // If we have a draft/drifter result, we use that career instead
    if (draftResult) {
      onComplete({
        careerId: draftResult.careerId,
        careerNamePt: draftResult.careerNamePt,
        drafted: !!draftResult.isDraft,
        isDrifter: !!draftResult.isDrifter
      });
    } else if (result?.success) {
      // Create the Term record in the database
      onComplete({
        careerId: careerDef.id,
        careerNamePt: careerDef.namePt
      });
    }
  };

  if (!careerDef) return <div>Erro: Carreira não encontrada.</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ color: "var(--accent)" }}>Qualificação: {careerDef.namePt}</h3>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: "0.5rem" }}>
          Para ingressar nesta carreira, você deve passar no teste de admissão.
        </p>
      </div>

      {!result ? (
        <div style={{ textAlign: "center", padding: "3rem", background: "var(--bg-panel)", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
          <div style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>
            Teste de {attrKey.toUpperCase()}: Alvo {careerDef.qualification.target}+
          </div>
          <button className="primary" onClick={rollQualification} style={{ fontSize: "1.25rem", padding: "1rem 2rem" }}>
            🎲 Rolar Qualificação
          </button>
        </div>
      ) : (
        <div>
          <div style={{ 
            background: "var(--bg-panel)", border: `1px solid ${result.success ? "var(--success)" : "var(--danger)"}`,
            padding: "2rem", borderRadius: "8px", marginBottom: "2rem", textAlign: "center"
          }}>
            <h3 style={{ color: result.success ? "var(--success)" : "var(--danger)", marginBottom: "1rem" }}>
              {result.success ? "Admitido!" : "Rejeitado."}
            </h3>
            {attrKey !== 'none' && (
              <div style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "1rem" }}>
                Rolou: {result.total} <span style={{ fontSize: "1rem", color: "var(--text-muted)" }}>(Alvo: {result.target})</span>
              </div>
            )}
            {!result.success && !draftResult && (
              <p style={{ color: "var(--text-muted)", marginTop: "1rem" }}>
                Você não possui os requisitos para ingressar nesta carreira. Você deve se submeter ao Draft (Recrutamento Forçado) ou seguir a vida como Errante.
              </p>
            )}
          </div>

          {!result.success && !draftResult && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "2rem" }}>
              <div style={{ padding: "1.5rem", border: "1px solid var(--border-color)", borderRadius: "8px", textAlign: "center" }}>
                <h4 style={{ marginBottom: "1rem" }}>O Draft (1d6)</h4>
                <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
                  O governo o alocará em uma carreira militar ou civil contra a sua vontade. Só pode ser feito uma vez por vida.
                </p>
                <button 
                  className="primary" 
                  onClick={handleDraft}
                  disabled={character.draftUsed}
                >
                  {character.draftUsed ? "Draft já utilizado" : "🎲 Rolar no Draft"}
                </button>
              </div>

              <div style={{ padding: "1.5rem", border: "1px solid var(--border-color)", borderRadius: "8px", textAlign: "center" }}>
                <h4 style={{ marginBottom: "1rem" }}>Errante (Drifter)</h4>
                <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
                  Você aceita o fracasso e vagueia pela galáxia. A qualificação é automática.
                </p>
                <button className="primary" onClick={handleDrifter}>
                  Tornar-se Errante
                </button>
              </div>
            </div>
          )}

          {draftResult && (
             <div style={{ padding: "1.5rem", background: "rgba(59, 130, 246, 0.1)", border: "1px solid var(--accent)", borderRadius: "8px", textAlign: "center", marginBottom: "2rem" }}>
               <h4 style={{ color: "var(--accent)", marginBottom: "0.5rem" }}>
                 Novo Destino: {draftResult.careerNamePt}
               </h4>
               {draftResult.roll && (
                 <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
                   Você tirou {draftResult.roll.total} no Draft.
                 </p>
               )}
             </div>
          )}

          {(result.success || draftResult) && (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button className="primary" onClick={handleConfirm}>
                Iniciar Treinamento Básico →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

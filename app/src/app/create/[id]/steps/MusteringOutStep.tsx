"use client";

import { useState } from "react";
import { calculateMusteringOutRolls, roll1d6 } from "@/lib/rules-engine";

export default function MusteringOutStep({ character, ruleset, onComplete }: { character: any, ruleset: any, onComplete: (data: any) => void }) {
  const [rollsDone, setRollsDone] = useState(0);
  const [results, setResults] = useState<any[]>([]);

  const stepState = JSON.parse(character.stepState || '{}');
  const careerId = stepState.careerId;
  const careerDef = ruleset.careers.find((c: any) => c.id === careerId);

  // Simplified MVP: we calculate rolls based on the current term's career. 
  // Technically, we should check if they are actually leaving the career. 
  // If they continue in the SAME career next term, they DON'T muster out yet.
  // But for the MVP, let's treat every term as discrete or ask them at the end.
  // Actually, the rules say you only Muster Out when you LEAVE the career or finish creation.
  // Let's implement this step as the end of the term decision: "Continuar ou Sair?".
  
  // Actually, let's rename this step to "End Of Term" logically, but we'll stick to MUSTERING_OUT for the UI.
  // We'll give the user the option: "Continuar na mesma carreira" ou "Sair (Mustering Out)".

  const [decision, setDecision] = useState<string | null>(null);

  const handleContinue = () => {
    // Skip mustering out, go back to Survival for the next term (or Qualification if they want to change).
    // For simplicity, we just complete this step with a flag.
    onComplete({ action: "CONTINUE_CAREER" });
  };

  const handleLeave = () => {
    setDecision("LEAVE");
  };

  const termsInCareer = character.terms?.filter((t: any) => t.careerId === careerId).length || 1;
  // Get max rank achieved
  const maxRank = Math.max(...(character.terms?.filter((t: any) => t.careerId === careerId).map((t:any) => t.rankEnlisted) || [0]), 0);
  
  const totalRolls = calculateMusteringOutRolls(termsInCareer, maxRank);

  const rollBenefit = (type: 'cash' | 'benefits') => {
    const r = roll1d6();
    // DM+1 if Rank 5+ (simplified)
    const dm = maxRank >= 5 ? 1 : 0;
    let finalRoll = r.total + dm - 1; // 0-indexed
    if (finalRoll > 6) finalRoll = 6;
    if (finalRoll < 0) finalRoll = 0;

    const value = careerDef.musteringOut[type][finalRoll];
    
    setResults([...results, { type, roll: r.total, value }]);
    setRollsDone(rollsDone + 1);
  };

  const finishMusteringOut = async () => {
    // Process results
    let credits = character.credits;
    const items: any[] = [];

    results.forEach(res => {
      if (res.type === 'cash') {
        credits += parseInt(res.value) || 0;
      } else {
        items.push({ name: res.value, type: 'GEAR' });
      }
    });

    try {
      // Update credits
      await fetch(`/api/characters/${character.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_STEP",
          payload: { credits }
        })
      });

      // We should also add items, but we skip API for that in this MVP.
      
      onComplete({ action: "FINISHED_CAREER" });
    } catch (err) {
      console.error(err);
    }
  };

  if (!careerDef) return <div>Erro: Carreira não encontrada.</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ color: "var(--accent)" }}>Fim do Termo: {careerDef.namePt}</h3>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: "0.5rem" }}>
          Você concluiu {termsInCareer} termo(s) nesta carreira. Deseja continuar servindo ou se aposentar/mudar de vida?
        </p>
      </div>

      {!decision ? (
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", marginBottom: "2rem" }}>
          <button className="primary" onClick={handleContinue} style={{ padding: "1rem 2rem", fontSize: "1.25rem" }}>
            Continuar nesta Carreira (Novo Termo)
          </button>
          <button onClick={handleLeave} style={{ padding: "1rem 2rem", fontSize: "1.25rem" }}>
            Sair (Mustering Out)
          </button>
        </div>
      ) : (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", marginBottom: "2rem" }}>
            <div>
              <h4 style={{ marginBottom: "1rem" }}>Benefícios de Saída ({totalRolls - rollsDone} restantes)</h4>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
                Você ganha {termsInCareer} rolagens por termos servidos + {Math.floor(maxRank/2)} por patente.
              </p>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <button 
                  className="primary" 
                  onClick={() => rollBenefit('cash')} 
                  disabled={rollsDone >= totalRolls || results.filter(r => r.type === 'cash').length >= 3}
                >
                  Dinheiro (Máx 3 rolagens na vida)
                </button>
                <button 
                  className="primary" 
                  onClick={() => rollBenefit('benefits')} 
                  disabled={rollsDone >= totalRolls}
                >
                  Benefícios Materiais
                </button>
              </div>
            </div>

            <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border-color)", padding: "1rem", borderRadius: "8px" }}>
              <h4 style={{ marginBottom: "1rem", color: "var(--accent)" }}>Seus Benefícios</h4>
              {results.length === 0 ? (
                <p style={{ color: "var(--text-muted)" }}>Nenhum benefício rolado.</p>
              ) : (
                <ul style={{ listStyle: "none", padding: 0 }}>
                  {results.map((res, idx) => (
                    <li key={idx} style={{ marginBottom: "0.5rem", padding: "0.5rem", background: "var(--bg-color)", borderRadius: "4px" }}>
                      {res.type === 'cash' ? `Créditos: Cr$ ${res.value}` : `Item: ${res.value}`}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button 
              className="primary" 
              onClick={finishMusteringOut} 
              disabled={rollsDone < totalRolls}
            >
              Concluir Saída →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

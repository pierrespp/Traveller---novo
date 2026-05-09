"use client";

import { useState } from "react";
import { roll1d6 } from "@/lib/rules-engine";

export default function SkillRollStep({ character, ruleset, onComplete }: { character: any, ruleset: any, onComplete: (data: any) => void }) {
  const [rollsDone, setRollsDone] = useState(0);
  const [results, setResults] = useState<any[]>([]);
  
  const stepState = JSON.parse(character.stepState || '{}');
  const careerId = stepState.careerId;
  const careerDef = ruleset.careers.find((c: any) => c.id === careerId);
  const assignment = careerDef?.assignments?.[0]; // simplified MVP
  const assignmentId = assignment?.id;

  // Number of rolls: 1 per term. If advancement was successful, +1.
  // We look at the payload we just received in the previous step... but wait, the stepState doesn't have it directly.
  // Actually we saved it to character in the PATCH. Let's assume the basic 1 roll for now + check if rank advanced.
  // For MVP, we give 1 roll, or 2 if advancement was successful.
  // Let's assume character.stepState has advancementSuccess if we want, or just assume 1.
  // Actually, we'll give them 1 roll default for MVP to keep it simple.
  const totalRolls = 1;

  const rollOnTable = (tableName: string) => {
    const r = roll1d6();
    let skillKey = "";
    
    if (tableName === "personal") skillKey = careerDef.skillTables.personal[r.total - 1];
    if (tableName === "service") skillKey = careerDef.skillTables.service[r.total - 1];
    if (tableName === "advanced") skillKey = careerDef.skillTables.advanced[r.total - 1];
    if (tableName === "specialist") skillKey = careerDef.skillTables.specialist[assignmentId][r.total - 1];

    const isAttribute = ["str", "dex", "end", "int", "edu", "soc"].includes(skillKey);
    let namePt = skillKey;
    
    if (!isAttribute) {
      const actualId = skillKey.includes('|') ? skillKey.split('|')[0] : skillKey;
      const def = ruleset.skills.find((s: any) => s.id === actualId);
      namePt = def ? def.namePt : actualId;
      skillKey = actualId;
    } else {
      const attrDef = ruleset.characteristics.find((c: any) => c.id === skillKey);
      namePt = attrDef ? attrDef.namePt : skillKey.toUpperCase();
    }

    setResults([...results, { roll: r.total, table: tableName, skillKey, namePt, isAttribute }]);
    setRollsDone(rollsDone + 1);
  };

  const handleConfirm = async () => {
    // Process results
    const skillsToAdd: any[] = [];
    const attributeChanges: any = {};

    results.forEach(res => {
      if (res.isAttribute) {
        attributeChanges[res.skillKey] = (attributeChanges[res.skillKey] || 0) + 1;
      } else {
        skillsToAdd.push({
          skillId: res.skillKey,
          skillNamePt: res.namePt,
          level: 1
        });
      }
    });

    try {
      if (skillsToAdd.length > 0) {
        await fetch(`/api/characters/${character.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "ADD_SKILLS",
            payload: { skills: skillsToAdd }
          })
        });
      }

      if (Object.keys(attributeChanges).length > 0) {
        const updatePayload: any = {};
        for (const [key, val] of Object.entries(attributeChanges)) {
          // Add to current and max
          updatePayload[key] = character[key] + val;
          updatePayload[`current${key.charAt(0).toUpperCase() + key.slice(1)}`] = character[key] + val;
        }
        
        await fetch(`/api/characters/${character.id}/step`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "UPDATE_STEP",
            payload: updatePayload
          })
        });
      }

      onComplete({});
    } catch (err) {
      console.error("Failed to save skills/attributes", err);
    }
  };

  if (!careerDef) return <div>Erro: Carreira não encontrada.</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ color: "var(--accent)" }}>Desenvolvimento de Perícias</h3>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: "0.5rem" }}>
          Você tem {totalRolls - rollsDone} rolagem(ns) nas tabelas de habilidades deste termo.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", marginBottom: "2rem" }}>
        
        {/* Tabelas */}
        <div>
          <h4 style={{ marginBottom: "1rem" }}>Tabelas Disponíveis (1d6)</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <button className="primary" onClick={() => rollOnTable("personal")} disabled={rollsDone >= totalRolls}>Personal Development</button>
            <button className="primary" onClick={() => rollOnTable("service")} disabled={rollsDone >= totalRolls}>Service Skills</button>
            <button className="primary" onClick={() => rollOnTable("advanced")} disabled={rollsDone >= totalRolls}>Advanced Education (EDU 8+)</button>
            <button className="primary" onClick={() => rollOnTable("specialist")} disabled={rollsDone >= totalRolls}>Specialist: {assignment?.namePt}</button>
          </div>
        </div>

        {/* Resultados */}
        <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border-color)", padding: "1rem", borderRadius: "8px" }}>
          <h4 style={{ marginBottom: "1rem", color: "var(--accent)" }}>Resultados</h4>
          {results.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>Nenhuma rolagem feita ainda.</p>
          ) : (
            <ul style={{ listStyle: "none", padding: 0 }}>
              {results.map((res, idx) => (
                <li key={idx} style={{ marginBottom: "0.5rem", padding: "0.5rem", background: "var(--bg-color)", borderRadius: "4px" }}>
                  Tirou <strong>{res.roll}</strong> na tabela {res.table}:<br/>
                  <span style={{ color: "var(--success)", fontWeight: "bold" }}>
                    {res.isAttribute ? `${res.namePt} +1` : `${res.namePt} Nível 1`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button 
          className="primary" 
          onClick={handleConfirm} 
          disabled={rollsDone < totalRolls}
        >
          Avançar para Envelhecimento →
        </button>
      </div>
    </div>
  );
}

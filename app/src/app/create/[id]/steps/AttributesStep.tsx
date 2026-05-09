"use client";

import { useState } from "react";
import { generateAttributes, getDMDescription } from "@/lib/rules-engine";
import Button from "@/components/ui/Button";
import StatBlock from "@/components/ui/StatBlock";
import Badge from "@/components/ui/Badge";

export default function AttributesStep({ character, ruleset, onComplete }: { character: any, ruleset: any, onComplete: (data: any) => void }) {
  const [attributes, setAttributes] = useState<any>(null);
  
  const hasExistingAttributes = character.str > 0 || character.dex > 0;

  const handleRoll = () => {
    const generated = generateAttributes();
    
    if (character.species === "Aslan") {
      generated.str += 2;
      generated.dex -= 2;
      if (generated.dex < 1) generated.dex = 1;
    } else if (character.species === "Vargr") {
      generated.str -= 1;
      generated.dex += 1;
      generated.end -= 1;
      if (generated.str < 1) generated.str = 1;
      if (generated.end < 1) generated.end = 1;
    }
    
    setAttributes(generated);
  };

  const handleConfirm = () => {
    if (!attributes && !hasExistingAttributes) return;
    
    if (attributes) {
      onComplete({
        str: attributes.str,
        dex: attributes.dex,
        end: attributes.end,
        int: attributes.int,
        edu: attributes.edu,
        soc: attributes.soc,
        currentStr: attributes.str,
        currentDex: attributes.dex,
        currentEnd: attributes.end,
      });
    } else {
      onComplete({});
    }
  };

  const displayAttrs = attributes || {
    str: character.str, dex: character.dex, end: character.end,
    int: character.int, edu: character.edu, soc: character.soc
  };

  return (
    <div className="fade-in">
      <div className="flex-between" style={{ marginBottom: "var(--space-xl)" }}>
        <h3 style={{ margin: 0, color: "var(--color-accent)" }}>Características Biológicas e Mentais</h3>
        {!attributes && !hasExistingAttributes && (
          <Button variant="primary" onClick={handleRoll}>
            🎲 Rolar Atributos (2d6 x6)
          </Button>
        )}
        {attributes && (
          <Button variant="secondary" size="sm" onClick={handleRoll}>
            Rolar Novamente
          </Button>
        )}
      </div>

      {(!attributes && !hasExistingAttributes) ? (
        <div style={{ 
          padding: "var(--space-3xl)", 
          textAlign: "center", 
          background: "var(--color-bg-base)", 
          borderRadius: "var(--radius-md)", 
          border: "1px dashed var(--color-border)" 
        }}>
          <p className="text-muted" style={{ marginBottom: "var(--space-lg)" }}>
            As características formam o núcleo de processamento mecânico do seu viajante. 
            Clique no botão acima para iniciar a geração aleatória.
          </p>
          {character.species !== "Humano" && (
            <Badge type="info">
              Modificadores da espécie {character.species} serão aplicados.
            </Badge>
          )}
        </div>
      ) : (
        <div>
          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", 
            gap: "var(--space-md)", 
            marginBottom: "var(--space-2xl)" 
          }}>
            {ruleset.characteristics.filter((c: any) => c.id !== 'psi').map((charDef: any) => {
              const val = displayAttrs[charDef.id];
              const { dm } = getDMDescription(val);
              
              return (
                <StatBlock 
                  key={charDef.id} 
                  label={`${charDef.namePt} (${charDef.id.toUpperCase()})`} 
                  value={val} 
                  dm={dm} 
                />
              );
            })}
          </div>

          <div style={{ 
            background: "rgba(212, 165, 116, 0.05)", 
            borderLeft: "4px solid var(--color-accent)", 
            padding: "var(--space-lg)", 
            borderRadius: "0 var(--radius-sm) var(--radius-sm) 0", 
            marginBottom: "var(--space-2xl)" 
          }}>
            <p style={{ fontSize: "var(--text-sm)", margin: 0 }}>
              <strong>DM (Dice Modifier):</strong> É o bônus ou penalidade aplicado em todos os testes envolvendo esta característica.
            </p>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button variant="primary" onClick={handleConfirm}>
              Confirmar e Prosseguir →
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

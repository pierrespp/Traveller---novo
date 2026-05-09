"use client";

import { useEffect, useState } from "react";
import { getDMDescription } from "@/lib/rules-engine";
import { useRouter, useParams } from "next/navigation";
import MainLayout from "@/components/layout/MainLayout";
import PageContainer from "@/components/layout/PageContainer";
import Section from "@/components/ui/Section";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import StatBlock from "@/components/ui/StatBlock";
import Button from "@/components/ui/Button";

export default function CharacterSheetPage() {
  const params = useParams();
  const id = params.id as string;
  const [character, setCharacter] = useState<any>(null);
  const [ruleset, setRuleset] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetch(`/api/characters/${id}`).then(r => r.json()),
      fetch(`/api/ruleset`).then(r => r.json())
    ]).then(([charData, ruleData]) => {
      setCharacter(charData);
      setRuleset(ruleData);
    });
  }, [id]);

  if (!character || !ruleset) {
    return (
      <MainLayout>
        <PageContainer>
          <div style={{ textAlign: "center", padding: "var(--space-3xl)", color: "var(--color-text-muted)" }}>
            <div className="fade-in">Acessando banco de dados da Marinha Imperial...</div>
          </div>
        </PageContainer>
      </MainLayout>
    );
  }

  const age = character.age + (character.totalTerms * 4);

  return (
    <MainLayout>
      <PageContainer>
        <div className="fade-in">
          <div className="flex-between" style={{ marginBottom: "var(--space-2xl)", borderBottom: "1px solid var(--color-border)", paddingBottom: "var(--space-lg)" }}>
            <div>
              <h1 style={{ margin: 0, color: "var(--color-accent)" }}>{character.name}</h1>
              <div style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)", marginTop: "var(--space-xs)" }}>
                {character.species} | {character.gender || "Não-especificado"} | Idade: {age} | Termos: {character.totalTerms}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "var(--text-2xl)", fontWeight: 700, color: "var(--color-success)", fontFamily: "var(--font-mono)" }}>
                Cr$ {character.credits.toLocaleString()}
              </div>
              <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Pensões: Cr$ {character.pension} | Dívidas: Cr$ {character.debt}
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "var(--space-2xl)" }}>
            {/* Sidebar */}
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-xl)" }}>
              
              <Card title="Características">
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--space-md)" }}>
                  {["str", "dex", "end", "int", "edu", "soc"].map(attr => {
                    const val = character[`current${attr.charAt(0).toUpperCase() + attr.slice(1)}`] || character[attr] || 0;
                    const { dm } = getDMDescription(val);
                    
                    return (
                      <StatBlock 
                        key={attr} 
                        label={attr} 
                        value={val} 
                        dm={dm} 
                      />
                    );
                  })}
                </div>
              </Card>

              <Card title="Perícias">
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)" }}>
                  {character.skills.length === 0 ? (
                    <p className="text-muted" style={{ fontSize: "var(--text-sm)", textAlign: "center", padding: "var(--space-md)" }}>
                      Nenhuma perícia registrada.
                    </p>
                  ) : (
                    character.skills.sort((a:any, b:any) => b.level - a.level).map((skill: any) => (
                      <div key={skill.id} className="flex-between" style={{ 
                        background: "var(--color-bg-base)", 
                        padding: "var(--space-sm) var(--space-md)", 
                        borderRadius: "var(--radius-sm)",
                        border: "1px solid var(--color-border)"
                      }}>
                        <div>
                          <span style={{ fontWeight: 600 }}>{skill.skillNamePt}</span>
                          {skill.specialty && <span className="text-muted" style={{ fontSize: "var(--text-xs)", marginLeft: "var(--space-sm)" }}>({skill.specialty})</span>}
                        </div>
                        <Badge type={skill.level > 0 ? "info" : "neutral"}>{skill.level}</Badge>
                      </div>
                    ))
                  )}
                </div>
              </Card>

            </div>

            {/* Main Content */}
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-xl)" }}>
              
              <Card title="Histórico de Serviço">
                {character.terms.length === 0 ? (
                  <div style={{ 
                    color: "var(--color-text-muted)", 
                    padding: "var(--space-3xl)", 
                    textAlign: "center", 
                    border: "1px dashed var(--color-border)", 
                    borderRadius: "var(--radius-md)" 
                  }}>
                    Nenhum termo de serviço registrado nos arquivos imperiais.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-lg)" }}>
                    {character.terms.sort((a:any, b:any) => a.termNumber - b.termNumber).map((term: any, idx: number) => (
                      <div key={term.id} style={{ 
                        background: "var(--color-bg-base)", 
                        padding: "var(--space-lg)", 
                        borderRadius: "var(--radius-md)", 
                        border: "1px solid var(--color-border)",
                        borderLeft: `4px solid ${term.survived ? "var(--color-accent)" : "var(--color-danger)"}` 
                      }}>
                        <div className="flex-between" style={{ marginBottom: "var(--space-sm)" }}>
                          <h4 style={{ margin: 0 }}>Termo {idx + 1}: {term.careerNamePt}</h4>
                          <Badge type="info">Rank {term.rankEnlisted}</Badge>
                        </div>
                        
                        {term.eventResult && (
                          <div style={{ fontSize: "var(--text-sm)", marginBottom: "var(--space-xs)" }}>
                            <strong className="text-muted">Evento:</strong> {term.eventResult}
                          </div>
                        )}
                        
                        {!term.survived && (
                          <div style={{ fontSize: "var(--text-sm)", color: "var(--color-danger)", marginTop: "var(--space-sm)" }}>
                            <strong>Incidente:</strong> {term.mishapResult}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <div style={{ textAlign: "right" }}>
                <Button variant="primary" onClick={() => window.open(`/api/characters/${character.id}/export`, '_blank')}>
                  ⬇️ Exportar JSON (VTT)
                </Button>
              </div>

            </div>
          </div>
        </div>
      </PageContainer>
    </MainLayout>
  );
}

"use client";

import { useEffect, useState } from "react";
import MainLayout from "@/components/layout/MainLayout";
import PageContainer from "@/components/layout/PageContainer";
import Section from "@/components/ui/Section";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import FormGroup from "@/components/ui/FormGroup";
import Badge from "@/components/ui/Badge";

export default function RulesetEditor() {
  const [ruleset, setRuleset] = useState<any>(null);
  const [selectedCareer, setSelectedCareer] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'events' | 'mishaps'>('events');
  const [formData, setFormData] = useState<any>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/ruleset')
      .then(res => res.json())
      .then(data => {
        setRuleset(data);
        if (data.careers.length > 0) {
          setSelectedCareer(data.careers[0].id);
        }
      });
  }, []);

  useEffect(() => {
    if (ruleset && selectedCareer) {
      const career = ruleset.careers.find((c: any) => c.id === selectedCareer);
      if (career) {
        setFormData({
          events: { ...career.events },
          mishaps: { ...career.mishaps }
        });
      }
    }
  }, [ruleset, selectedCareer]);

  const handleSave = async () => {
    if (!selectedCareer) return;
    setSaving(true);
    try {
      const res = await fetch('/api/ruleset', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          careerId: selectedCareer,
          events: formData.events,
          mishaps: formData.mishaps
        })
      });
      if (res.ok) {
        alert("Salvo com sucesso!");
        // Update local state
        const updatedRuleset = { ...ruleset };
        const careerIndex = updatedRuleset.careers.findIndex((c: any) => c.id === selectedCareer);
        updatedRuleset.careers[careerIndex].events = formData.events;
        updatedRuleset.careers[careerIndex].mishaps = formData.mishaps;
        setRuleset(updatedRuleset);
      } else {
        alert("Erro ao salvar.");
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (table: 'events' | 'mishaps', roll: string, value: string) => {
    setFormData((prev: any) => ({
      ...prev,
      [table]: {
        ...prev[table],
        [roll]: value
      }
    }));
  };

  if (!ruleset) {
    return (
      <MainLayout>
        <PageContainer>
          <div style={{ textAlign: "center", padding: "var(--space-3xl)", color: "var(--color-text-muted)" }}>
            <div className="fade-in">Sincronizando com o Banco de Dados de Regras...</div>
          </div>
        </PageContainer>
      </MainLayout>
    );
  }

  const selectedCareerObj = ruleset.careers.find((c: any) => c.id === selectedCareer);

  return (
    <MainLayout>
      <PageContainer>
        <div className="fade-in">
          <Section 
            title="Editor de Regras (MgT2e)" 
            description="Preencha as tabelas de Eventos e Incidentes (Mishaps) para cada carreira disponível no setor."
          >
            <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "var(--space-2xl)" }}>
              
              {/* Sidebar: Carrers */}
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
                <h3 style={{ fontSize: "var(--text-xs)", textTransform: "uppercase", color: "var(--color-text-muted)", letterSpacing: "1px", margin: 0 }}>Carreiras Disponíveis</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-xs)" }}>
                  {ruleset.careers.map((career: any) => (
                    <button 
                      key={career.id}
                      onClick={() => setSelectedCareer(career.id)}
                      className={selectedCareer === career.id ? "primary" : ""}
                      style={{ 
                        textAlign: "left", 
                        padding: "var(--space-sm) var(--space-md)",
                        justifyContent: "flex-start",
                        borderRadius: "var(--radius-sm)",
                        background: selectedCareer === career.id ? "var(--color-accent)" : "transparent",
                        color: selectedCareer === career.id ? "var(--color-primary)" : "var(--color-text-muted)",
                        borderColor: selectedCareer === career.id ? "var(--color-accent)" : "transparent",
                        transition: "all 0.2s"
                      }}
                    >
                      {career.namePt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Main Editor */}
              <div>
                <Card 
                  title={selectedCareerObj?.namePt || "Selecione uma Carreira"}
                  subtitle={activeTab === 'events' ? "Tabela de Eventos (2d6)" : "Tabela de Incidentes (1d6)"}
                  footer={
                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      <Button variant="primary" onClick={handleSave} isLoading={saving}>
                        Salvar Alterações
                      </Button>
                    </div>
                  }
                >
                  <div style={{ display: "flex", gap: "var(--space-md)", marginBottom: "var(--space-xl)" }}>
                    <Button 
                      variant={activeTab === 'events' ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => setActiveTab('events')} 
                    >
                      Eventos
                    </Button>
                    <Button 
                      variant={activeTab === 'mishaps' ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => setActiveTab('mishaps')}
                    >
                      Incidentes
                    </Button>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-lg)" }}>
                    {activeTab === 'events' && formData.events && Object.keys(formData.events).sort((a,b) => parseInt(a)-parseInt(b)).map(roll => (
                      <div key={`event-${roll}`} style={{ display: "grid", gridTemplateColumns: "40px 1fr", gap: "var(--space-md)" }}>
                        <div style={{ 
                          fontWeight: 700, 
                          color: "var(--color-accent)", 
                          paddingTop: "var(--space-sm)", 
                          textAlign: "center",
                          fontSize: "var(--text-lg)",
                          fontFamily: "var(--font-serif)"
                        }}>
                          {roll}
                        </div>
                        <textarea 
                          value={formData.events[roll]} 
                          onChange={(e) => handleInputChange('events', roll, e.target.value)}
                          placeholder="Descreva o evento ocorrido..."
                          style={{ minHeight: "80px", resize: "vertical" }}
                        />
                      </div>
                    ))}

                    {activeTab === 'mishaps' && formData.mishaps && Object.keys(formData.mishaps).sort((a,b) => parseInt(a)-parseInt(b)).map(roll => (
                      <div key={`mishap-${roll}`} style={{ display: "grid", gridTemplateColumns: "40px 1fr", gap: "var(--space-md)" }}>
                        <div style={{ 
                          fontWeight: 700, 
                          color: "var(--color-danger)", 
                          paddingTop: "var(--space-sm)", 
                          textAlign: "center",
                          fontSize: "var(--text-lg)",
                          fontFamily: "var(--font-serif)"
                        }}>
                          {roll}
                        </div>
                        <textarea 
                          value={formData.mishaps[roll]} 
                          onChange={(e) => handleInputChange('mishaps', roll, e.target.value)}
                          placeholder="Descreva o incidente ocorrido..."
                          style={{ minHeight: "80px", resize: "vertical" }}
                        />
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

            </div>
          </Section>
        </div>
      </PageContainer>
    </MainLayout>
  );
}

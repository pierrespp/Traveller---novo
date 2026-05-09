"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import MainLayout from "@/components/layout/MainLayout";
import PageContainer from "@/components/layout/PageContainer";
import StepLayout from "@/components/wizard/StepLayout";
import Button from "@/components/ui/Button";

// Placeholder components for the steps
import IdentityStep from "./steps/IdentityStep";
import AttributesStep from "./steps/AttributesStep";
import BackgroundSkillsStep from "./steps/BackgroundSkillsStep";
import PreCareerStep from "./steps/PreCareerStep";
import CareerSelectStep from "./steps/CareerSelectStep";
import QualificationStep from "./steps/QualificationStep";
import BasicTrainingStep from "./steps/BasicTrainingStep";
import SurvivalStep from "./steps/SurvivalStep";
import EventStep from "./steps/EventStep";
import AdvancementStep from "./steps/AdvancementStep";
import SkillRollStep from "./steps/SkillRollStep";
import AgingStep from "./steps/AgingStep";
import MusteringOutStep from "./steps/MusteringOutStep";
import FinalizeStep from "./steps/FinalizeStep";

const STEPS = [
  "IDENTITY",
  "ATTRIBUTES",
  "BACKGROUND_SKILLS",
  "PRE_CAREER",
  "CAREER_SELECT",
  "QUALIFICATION",
  "BASIC_TRAINING",
  "SURVIVAL",
  "EVENT",
  "ADVANCEMENT",
  "SKILL_ROLL",
  "AGING",
  "MUSTERING_OUT",
  "FINALIZE"
];

const STEP_LABELS: Record<string, string> = {
  IDENTITY: "Identidade & Origens",
  ATTRIBUTES: "Atributos Físicos e Mentais",
  BACKGROUND_SKILLS: "Perícias de Base",
  PRE_CAREER: "Educação Pré-Carreira",
  CAREER_SELECT: "Seleção de Carreira",
  QUALIFICATION: "Teste de Qualificação",
  BASIC_TRAINING: "Treinamento Básico",
  SURVIVAL: "Teste de Sobrevivência",
  EVENT: "Eventos de Carreira",
  ADVANCEMENT: "Promoção e Avanço",
  SKILL_ROLL: "Aquisição de Perícias",
  AGING: "Efeitos de Envelhecimento",
  MUSTERING_OUT: "Benefícios de Saída",
  FINALIZE: "Finalização do Personagem"
};

export default function CreateCharacterPage() {
  const params = useParams();
  const id = params.id as string;
  const [character, setCharacter] = useState<any>(null);
  const [ruleset, setRuleset] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadData = async () => {
    try {
      const [charRes, ruleRes] = await Promise.all([
        fetch(`/api/characters/${id}`),
        fetch(`/api/ruleset`)
      ]);
      
      if (!charRes.ok) throw new Error(`Char API error: ${charRes.status}`);
      if (!ruleRes.ok) throw new Error(`Ruleset API error: ${ruleRes.status}`);

      const charData = await charRes.json();
      const ruleData = await ruleRes.json();
      
      setCharacter(charData);
      setRuleset(ruleData);
      setLoading(false);
    } catch (err) {
      console.error("Failed to load data", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  const updateCharacter = async (data: any, nextStep: string) => {
    try {
      const currentStepState = JSON.parse(character.stepState || '{}');
      const stepState = JSON.stringify({ 
        ...currentStepState, 
        ...data, 
        currentStep: nextStep 
      });
      
      const res = await fetch(`/api/characters/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_STEP",
          payload: { ...data, stepState }
        })
      });
      
      if (res.ok) {
        if (nextStep === "DONE") {
          router.push(`/character/${id}`);
        } else {
          loadData(); // reload character to get new state
        }
      }
    } catch (err) {
      console.error("Failed to update step", err);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <PageContainer>
          <div style={{ textAlign: "center", padding: "var(--space-3xl)", color: "var(--color-text-muted)" }}>
            <div className="fade-in">Carregando matriz de simulação vital...</div>
          </div>
        </PageContainer>
      </MainLayout>
    );
  }

  if (!character) {
    return (
      <MainLayout>
        <PageContainer>
          <div style={{ textAlign: "center", padding: "var(--space-3xl)", color: "var(--color-danger)" }}>
            Viajante não encontrado nos registros.
          </div>
        </PageContainer>
      </MainLayout>
    );
  }

  const stepState = JSON.parse(character.stepState || '{"currentStep":"IDENTITY"}');
  const currentStep = stepState.currentStep;
  const stepIndex = STEPS.indexOf(currentStep);

  return (
    <MainLayout>
      <PageContainer>
        <StepLayout 
          title={character.name} 
          subtitle={STEP_LABELS[currentStep] || currentStep}
          currentStep={stepIndex + 1}
          totalSteps={STEPS.length}
        >
          {currentStep === "IDENTITY" && (
            <IdentityStep character={character} onComplete={(data) => updateCharacter(data, "ATTRIBUTES")} />
          )}
          {currentStep === "ATTRIBUTES" && (
            <AttributesStep character={character} ruleset={ruleset} onComplete={(data) => updateCharacter(data, "BACKGROUND_SKILLS")} />
          )}
          {currentStep === "BACKGROUND_SKILLS" && (
            <BackgroundSkillsStep character={character} ruleset={ruleset} onComplete={(data) => updateCharacter(data, "PRE_CAREER")} />
          )}
          {currentStep === "PRE_CAREER" && (
            <PreCareerStep character={character} ruleset={ruleset} onComplete={(data) => updateCharacter(data, "CAREER_SELECT")} />
          )}
          {currentStep === "CAREER_SELECT" && (
            <CareerSelectStep character={character} ruleset={ruleset} onComplete={(data) => updateCharacter(data, "QUALIFICATION")} />
          )}
          {currentStep === "QUALIFICATION" && (
            <QualificationStep character={character} ruleset={ruleset} onComplete={(data) => updateCharacter(data, "BASIC_TRAINING")} />
          )}
          {currentStep === "BASIC_TRAINING" && (
            <BasicTrainingStep character={character} ruleset={ruleset} onComplete={(data) => updateCharacter(data, "SURVIVAL")} />
          )}
          {currentStep === "SURVIVAL" && (
            <SurvivalStep character={character} ruleset={ruleset} onComplete={(data) => {
              updateCharacter(data, data.survived ? "EVENT" : "AGING");
            }} />
          )}
          {currentStep === "EVENT" && (
            <EventStep character={character} ruleset={ruleset} onComplete={(data) => updateCharacter(data, "ADVANCEMENT")} />
          )}
          {currentStep === "ADVANCEMENT" && (
            <AdvancementStep character={character} ruleset={ruleset} onComplete={(data) => updateCharacter(data, "SKILL_ROLL")} />
          )}
          {currentStep === "SKILL_ROLL" && (
            <SkillRollStep character={character} ruleset={ruleset} onComplete={(data) => updateCharacter(data, "AGING")} />
          )}
          {currentStep === "AGING" && (
            <AgingStep character={character} ruleset={ruleset} onComplete={(data) => updateCharacter(data, "MUSTERING_OUT")} />
          )}
          {currentStep === "MUSTERING_OUT" && (
            <MusteringOutStep character={character} ruleset={ruleset} onComplete={(data) => {
              if (data.action === "CONTINUE_CAREER") updateCharacter({}, "SURVIVAL"); 
              else if (data.action === "FINISHED_CAREER") updateCharacter({}, "FINALIZE");
              else updateCharacter(data, "FINALIZE");
            }} />
          )}
          {currentStep === "FINALIZE" && (
            <FinalizeStep character={character} ruleset={ruleset} onComplete={(data) => {
              if (data.action === "NEW_CAREER_TERM") updateCharacter({}, "CAREER_SELECT");
              else updateCharacter(data, "DONE");
            }} />
          )}
          
          {STEPS.indexOf(currentStep) === -1 && (
            <div style={{ textAlign: "center", padding: "var(--space-3xl) 0" }}>
              <h3 style={{ marginBottom: "var(--space-md)" }}>Etapa {currentStep} em Construção</h3>
              <p className="text-muted" style={{ marginBottom: "var(--space-xl)" }}>O fluxo para esta etapa está sendo implementado.</p>
              <Button variant="primary" onClick={() => updateCharacter({}, STEPS[stepIndex + 1] || "DONE")}>
                Forçar Avanço de Simulação
              </Button>
            </div>
          )}
        </StepLayout>
      </PageContainer>
    </MainLayout>
  );
}

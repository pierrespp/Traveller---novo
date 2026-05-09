"use client";

import { useState } from "react";
import { taskCheck } from "@/lib/rules-engine";

export default function PreCareerStep({ character, ruleset, onComplete }: { character: any, ruleset: any, onComplete: (data: any) => void }) {
  const [choice, setChoice] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const skipPreCareer = () => {
    onComplete({});
  };

  const attemptUniversity = () => {
    // University: EDU 6+
    const check = taskCheck(0, character.edu, 6);
    setResult({
      type: 'university',
      ...check,
      message: check.success 
        ? "Você foi admitido na Universidade. Suas características serão atualizadas na próxima etapa."
        : "Sua inscrição foi rejeitada."
    });
  };

  const attemptAcademy = () => {
    // Academy: END 8+ (simplificação para Fuzileiros/Exército genérico)
    const check = taskCheck(0, character.end, 8);
    setResult({
      type: 'academy',
      ...check,
      message: check.success 
        ? "Você foi admitido na Academia Militar."
        : "Você falhou nos testes físicos da Academia."
    });
  };

  const handleConfirm = () => {
    if (!result) return skipPreCareer();
    
    // Save state
    const data: any = {};
    
    if (result.success) {
      if (result.type === 'university') {
        data.universityCompleted = true; // In reality this is just admission, but we simplify for now
        data.edu = character.edu + 1;
        data.currentEdu = character.edu + 1;
      } else if (result.type === 'academy') {
        data.academyCompleted = true;
      }
      
      // Both consume 1 term
      data.totalTerms = character.totalTerms + 1;
    }
    
    onComplete(data);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ color: "var(--accent)" }}>Educação Pré-Carreira</h3>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: "0.5rem" }}>
          Antes de entrar no mercado de trabalho, você pode tentar ingressar em uma instituição de ensino superior. 
          Isso consome 1 Termo (4 anos).
        </p>
      </div>

      {!result ? (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem", marginBottom: "2rem" }}>
          <div 
            onClick={() => setChoice('skip')}
            style={{ 
              background: choice === 'skip' ? "rgba(59, 130, 246, 0.2)" : "var(--bg-color)",
              border: `1px solid ${choice === 'skip' ? "var(--accent)" : "var(--border-color)"}`,
              padding: "1.5rem", borderRadius: "8px", cursor: "pointer", textAlign: "center"
            }}
          >
            <div style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>⏭️</div>
            <h4 style={{ marginBottom: "0.5rem" }}>Pular</h4>
            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
              Vá direto para a seleção de carreira aos 18 anos.
            </p>
          </div>

          <div 
            onClick={() => setChoice('university')}
            style={{ 
              background: choice === 'university' ? "rgba(59, 130, 246, 0.2)" : "var(--bg-color)",
              border: `1px solid ${choice === 'university' ? "var(--accent)" : "var(--border-color)"}`,
              padding: "1.5rem", borderRadius: "8px", cursor: "pointer", textAlign: "center"
            }}
          >
            <div style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>🎓</div>
            <h4 style={{ marginBottom: "0.5rem" }}>Universidade</h4>
            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
              Admissão: EDU 6+<br/>
              Benefícios: EDU +1, 2 Perícias
            </p>
          </div>

          <div 
            onClick={() => setChoice('academy')}
            style={{ 
              background: choice === 'academy' ? "rgba(59, 130, 246, 0.2)" : "var(--bg-color)",
              border: `1px solid ${choice === 'academy' ? "var(--accent)" : "var(--border-color)"}`,
              padding: "1.5rem", borderRadius: "8px", cursor: "pointer", textAlign: "center"
            }}
          >
            <div style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>⚔️</div>
            <h4 style={{ marginBottom: "0.5rem" }}>Academia Militar</h4>
            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
              Admissão: END/INT 8+<br/>
              Benefícios: Service Skills 0, Bônus Comissão
            </p>
          </div>
        </div>
      ) : (
        <div style={{ 
          background: "var(--bg-panel)", border: `1px solid ${result.success ? "var(--success)" : "var(--danger)"}`,
          padding: "2rem", borderRadius: "8px", marginBottom: "2rem", textAlign: "center"
        }}>
          <h3 style={{ color: result.success ? "var(--success)" : "var(--danger)", marginBottom: "1rem" }}>
            {result.success ? "Aprovado!" : "Rejeitado."}
          </h3>
          <div style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "1rem", color: "white" }}>
            Rolou: {result.total} <span style={{ fontSize: "1rem", color: "var(--text-muted)" }}>(Alvo: {result.target})</span>
          </div>
          <p style={{ color: "var(--text-muted)" }}>{result.message}</p>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem" }}>
        {!result && choice === 'skip' && (
          <button className="primary" onClick={skipPreCareer}>Pular Ensino Superior →</button>
        )}
        {!result && choice === 'university' && (
          <button className="primary" onClick={attemptUniversity}>Fazer Teste de Admissão (Universidade) →</button>
        )}
        {!result && choice === 'academy' && (
          <button className="primary" onClick={attemptAcademy}>Fazer Teste Físico (Academia) →</button>
        )}
        {result && (
          <button className="primary" onClick={handleConfirm}>Prosseguir →</button>
        )}
      </div>
    </div>
  );
}

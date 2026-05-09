"use client";

import { useState } from "react";

export default function FinalizeStep({ character, ruleset, onComplete }: { character: any, ruleset: any, onComplete: (data: any) => void }) {
  const handleNewTerm = () => {
    // Go to career select for a new term, or straight to Qualification
    onComplete({ action: "NEW_CAREER_TERM" });
  };

  const finishCreation = async () => {
    try {
      await fetch(`/api/characters/${character.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_STEP",
          payload: { status: "READY" }
        })
      });
      onComplete({ action: "FINALIZE" });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="animate-fade-in" style={{ textAlign: "center", padding: "3rem 0" }}>
      <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>✨</div>
      <h3 style={{ color: "var(--accent)", fontSize: "2rem", marginBottom: "1rem" }}>
        Encruzilhada da Vida
      </h3>
      <p style={{ color: "var(--text-muted)", fontSize: "1.125rem", marginBottom: "3rem", maxWidth: "600px", margin: "0 auto 3rem auto" }}>
        Você concluiu sua carreira anterior. Agora você tem {character.age + (character.totalTerms * 4)} anos. 
        Deseja iniciar uma nova carreira ou finalizar a criação e começar a jogar?
      </p>

      <div style={{ display: "flex", gap: "2rem", justifyContent: "center" }}>
        <button 
          style={{ padding: "1.5rem 2rem", fontSize: "1.25rem", background: "var(--bg-color)" }}
          onClick={handleNewTerm}
        >
          Iniciar Nova Carreira (Novo Termo)
        </button>
        
        <button 
          className="primary" 
          style={{ padding: "1.5rem 2rem", fontSize: "1.25rem" }}
          onClick={finishCreation}
        >
          Finalizar Criação do Personagem →
        </button>
      </div>
    </div>
  );
}

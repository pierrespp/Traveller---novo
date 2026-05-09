/**
 * Traveller MgT2e — Rules Engine
 * Funções puras para cálculos de regras. Não acessa banco de dados.
 * Lê dados do ruleset.json passado como parâmetro.
 */

// ─── Tipos ───────────────────────────────────────────────

export interface DiceResult {
  rolls: number[];
  total: number;
}

export interface CheckResult {
  roll: DiceResult;
  dm: number;
  total: number;
  target: number;
  success: boolean;
  effect: number;
  naturalTwo: boolean;
}

export interface AgingResult {
  roll: DiceResult;
  totalTerms: number;
  result: number;
  effects: { attribute: string; reduction: number }[];
  crisis: boolean;
}

export type BoonBane = 'normal' | 'boon' | 'bane';

// ─── Dados (Dice) ────────────────────────────────────────

/** Rola N dados de S faces */
export function rollDice(n: number, sides: number): DiceResult {
  const rolls: number[] = [];
  for (let i = 0; i < n; i++) {
    rolls.push(Math.floor(Math.random() * sides) + 1);
  }
  return { rolls, total: rolls.reduce((a, b) => a + b, 0) };
}

/** Rola 2d6 com possível Boon ou Bane */
export function roll2d6(mode: BoonBane = 'normal'): DiceResult {
  if (mode === 'normal') {
    return rollDice(2, 6);
  }
  const r = rollDice(3, 6);
  const sorted = [...r.rolls].sort((a, b) => a - b);
  if (mode === 'boon') {
    // manter os 2 maiores
    const kept = sorted.slice(1);
    return { rolls: r.rolls, total: kept[0] + kept[1] };
  }
  // bane: manter os 2 menores
  const kept = sorted.slice(0, 2);
  return { rolls: r.rolls, total: kept[0] + kept[1] };
}

export function roll1d6(): DiceResult {
  return rollDice(1, 6);
}

// ─── Modificador de Característica (DM) ──────────────────

/** Calcula DM a partir do valor bruto: floor((V - 7) / 3) */
export function calculateDM(value: number): number {
  return Math.floor((value - 7) / 3);
}

/** Tabela DM completa para display */
export function getDMDescription(value: number): { dm: number; label: string } {
  const dm = calculateDM(value);
  const labels: Record<number, string> = {
    [-3]: 'Incapacitado',
    [-2]: 'Severamente debilitado',
    [-1]: 'Abaixo da média',
    [0]: 'Média populacional',
    [1]: 'Acima da média',
    [2]: 'Excepcional',
    [3]: 'Ápice da espécie',
  };
  return { dm, label: labels[dm] || 'Fora de escala' };
}

// ─── Background Skills ──────────────────────────────────

/** Quantas background skills o personagem recebe: 3 + EDU DM (mínimo 1) */
export function getBackgroundSkillCount(edu: number): number {
  return Math.max(1, 3 + calculateDM(edu));
}

// ─── Task Checks ─────────────────────────────────────────

/** Executa um teste de tarefa padrão */
export function taskCheck(
  skillLevel: number,
  attributeValue: number,
  target: number = 8,
  difficultyDM: number = 0,
  situationalDM: number = 0,
  mode: BoonBane = 'normal'
): CheckResult {
  const roll = roll2d6(mode);
  const dm = calculateDM(attributeValue) + skillLevel + difficultyDM + situationalDM;
  const total = roll.total + dm;
  const naturalTwo = roll.rolls.length >= 2 &&
    roll.rolls[0] === 1 && roll.rolls[1] === 1;
  return {
    roll,
    dm,
    total,
    target,
    success: !naturalTwo && total >= target,
    effect: total - target,
    naturalTwo,
  };
}

/** Teste de qualificação de carreira */
export function qualificationCheck(
  attributeValue: number,
  target: number,
  previousCareersCount: number,
  bonusDM: number = 0
): CheckResult {
  const penaltyDM = -previousCareersCount; // DM-1 por carreira anterior
  return taskCheck(0, attributeValue, target, penaltyDM + bonusDM);
}

/** Teste de sobrevivência */
export function survivalCheck(
  attributeValue: number,
  target: number,
  bonusDM: number = 0
): CheckResult {
  return taskCheck(0, attributeValue, target, bonusDM);
}

/** Teste de avanço */
export function advancementCheck(
  attributeValue: number,
  target: number,
  termsInCareer: number,
  bonusDM: number = 0
): CheckResult & { forcedOut: boolean } {
  const result = taskCheck(0, attributeValue, target, bonusDM);
  // Se natural roll <= termos na carreira, forçado a sair
  const forcedOut = result.roll.total <= termsInCareer;
  return { ...result, forcedOut };
}

// ─── Envelhecimento ──────────────────────────────────────

/** Aplica envelhecimento. Retorna efeitos nos atributos */
export function agingRoll(totalTerms: number): AgingResult {
  const roll = roll2d6();
  const result = roll.total - totalTerms;
  const effects: { attribute: string; reduction: number }[] = [];
  let crisis = false;

  if (result <= -6) {
    // Reduzir 3 físicos em 2 + 1 mental em 1
    effects.push({ attribute: 'str', reduction: 2 });
    effects.push({ attribute: 'dex', reduction: 2 });
    effects.push({ attribute: 'end', reduction: 2 });
    effects.push({ attribute: 'int', reduction: 1 }); // ou edu/soc — escolha do jogador
    crisis = true;
  } else if (result === -5) {
    effects.push({ attribute: 'str', reduction: 2 });
    effects.push({ attribute: 'dex', reduction: 2 });
    effects.push({ attribute: 'end', reduction: 2 });
  } else if (result === -4) {
    // Reduzir 2 físicos em 2, 1 físico em 1
    effects.push({ attribute: 'str', reduction: 2 });
    effects.push({ attribute: 'dex', reduction: 2 });
    effects.push({ attribute: 'end', reduction: 1 });
  } else if (result === -3) {
    // Reduzir 1 físico em 2, 2 físicos em 1
    effects.push({ attribute: 'str', reduction: 2 });
    effects.push({ attribute: 'dex', reduction: 1 });
    effects.push({ attribute: 'end', reduction: 1 });
  } else if (result === -2) {
    effects.push({ attribute: 'str', reduction: 1 });
    effects.push({ attribute: 'dex', reduction: 1 });
    effects.push({ attribute: 'end', reduction: 1 });
  } else if (result === -1) {
    effects.push({ attribute: 'str', reduction: 1 });
    effects.push({ attribute: 'dex', reduction: 1 });
  } else if (result === 0) {
    effects.push({ attribute: 'end', reduction: 1 });
  }
  // result >= 1: sem efeito

  return { roll, totalTerms, result, effects, crisis };
}

/** Verifica se envelhecimento se aplica (a partir do 4º termo, 34+ anos) */
export function shouldAge(totalTerms: number): boolean {
  return totalTerms >= 4;
}

// ─── Mustering Out ───────────────────────────────────────

/** Calcula número de rolls de benefícios: termos na carreira + rank/2 arredondado para baixo */
export function calculateMusteringOutRolls(termsInCareer: number, rank: number): number {
  return (termsInCareer || 0) + Math.floor((rank || 0) / 2);
}

/** Verifica limite de cash rolls (max 3 no total da criação) */
export function canRollCash(cashRollsUsed: number): boolean {
  return cashRollsUsed < 3;
}

// ─── Draft ───────────────────────────────────────────────

const DRAFT_TABLE: Record<number, string> = {
  1: 'navy',
  2: 'army',
  3: 'marine',
  4: 'merchant',
  5: 'scout',
  6: 'agent',
};

export function draftRoll(): { roll: DiceResult; careerId: string } {
  const roll = roll1d6();
  return { roll, careerId: DRAFT_TABLE[roll.total] };
}

// ─── Injuries ────────────────────────────────────────────

export interface InjuryResult {
  roll: DiceResult;
  description: string;
  effects: { attribute: string; reduction: number | string }[];
}

export function injuryRoll(): InjuryResult {
  const roll = roll1d6();
  const table: Record<number, InjuryResult> = {
    1: {
      roll,
      description: 'Quase Morreu',
      effects: [
        { attribute: '_physical_choice', reduction: '1d6' },
        { attribute: '_physical_other1', reduction: 2 },
        { attribute: '_physical_other2', reduction: 2 },
      ],
    },
    2: {
      roll,
      description: 'Gravemente Ferido',
      effects: [{ attribute: '_physical_choice', reduction: '1d6' }],
    },
    3: {
      roll,
      description: 'Perda de Olho/Membro',
      effects: [{ attribute: '_str_or_dex', reduction: 2 }],
    },
    4: {
      roll,
      description: 'Cicatrizes',
      effects: [{ attribute: '_physical_choice', reduction: 2 }],
    },
    5: {
      roll,
      description: 'Ferido',
      effects: [{ attribute: '_physical_choice', reduction: 1 }],
    },
    6: {
      roll,
      description: 'Ferimentos Leves',
      effects: [],
    },
  };
  return table[roll.total];
}

// ─── Pension ─────────────────────────────────────────────

/** Calcula pensão anual baseada em termos contínuos na mesma carreira */
export function calculatePension(termsInSameCareer: number, careerId: string): number {
  // Batedores, Errantes e Prisioneiros não têm pensão
  const noPension = ['scout', 'drifter', 'prisoner'];
  if (noPension.includes(careerId)) return 0;
  if (termsInSameCareer < 5) return 0;
  // 5 termos = 10.000, +2.000 por termo além do 5º
  return 10000 + Math.max(0, termsInSameCareer - 5) * 2000;
}

// ─── Skill Limits ────────────────────────────────────────

/** Verifica se o total de skills não excede 3 * (INT + EDU) */
export function getMaxSkillTotal(intValue: number, eduValue: number): number {
  return 3 * (intValue + eduValue);
}

/** Calcula soma total dos níveis de perícia */
export function getCurrentSkillTotal(skills: { level: number }[]): number {
  return skills.reduce((sum, s) => sum + s.level, 0);
}

/** Verifica se pode adicionar skill sem exceder limite */
export function canAddSkill(
  currentTotal: number,
  maxTotal: number,
  addLevel: number = 1
): boolean {
  return currentTotal + addLevel <= maxTotal;
}

// ─── Utilidades de Criação ───────────────────────────────

/** Gera array de 6 atributos com 2d6 cada */
export function generateAttributes(): {
  str: number; dex: number; end: number;
  int: number; edu: number; soc: number;
  rolls: DiceResult[];
} {
  const attrs = ['str', 'dex', 'end', 'int', 'edu', 'soc'] as const;
  const results: Record<string, number> = {};
  const rolls: DiceResult[] = [];
  for (const attr of attrs) {
    const r = roll2d6();
    results[attr] = r.total;
    rolls.push(r);
  }
  return {
    str: results.str, dex: results.dex, end: results.end,
    int: results.int, edu: results.edu, soc: results.soc,
    rolls,
  };
}

/** Calcula idade com base em termos */
export function calculateAge(totalTerms: number, preCareerTerms: number = 0): number {
  return 18 + (totalTerms + preCareerTerms) * 4;
}

/** Verifica penalidade de idade para qualificação militar */
export function getAgePenaltyDM(age: number): number {
  if (age >= 30) return -2;
  return 0;
}

/** Pre-career: penalidade por tentativas tardias */
export function getPreCareerPenalty(attemptNumber: number): number {
  // 1ª tentativa = 0, 2ª = -1, 3ª = -2
  return -Math.max(0, attemptNumber - 1);
}

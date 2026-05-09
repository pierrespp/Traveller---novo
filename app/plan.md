

## FASE 1: Foundation & Design System (Semana 1)

### 1.1 Estrutura de Arquivos CSS
```
src/styles/
├─ theme.css          # Variáveis de design (cores, fontes, spacing)
├─ globals.css        # Base: imports, reset, body styles (ATUALIZAR)
├─ components.css     # Classes reutilizáveis: .card, .badge, .btn, etc
├─ layout.css         # Layout containers: .page-layout, .sidebar, etc
├─ typography.css     # Estilos de texto: headings, body, mono
└─ animations.css     # Transições e fadeins sutis
```

### 1.2 Design Tokens Concretos (theme.css)
```css
/* Cores - Paleta Traveller */
--color-primary: #1a3a52;          /* Azul náutico escuro */
--color-primary-light: #2a5a7f;    /* Azul náutico médio */
--color-primary-lighter: #3d7aa5;  /* Azul náutico claro */
--color-accent: #d4a574;           /* Ouro/sépia */
--color-accent-dark: #b8885c;      /* Ouro escuro */
--color-text: #f5f5f5;             /* Texto principal */
--color-text-muted: #b0b0b0;       /* Texto secundário */
--color-bg-base: #0f1419;          /* Background principal */
--color-bg-card: #17212a;          /* Bg cards/sections */
--color-bg-input: #0f1419;         /* Bg inputs */
--color-border: #2a3a4a;           /* Borders */
--color-success: #7cb342;          /* Verde natural */
--color-warning: #ffa726;          /* Laranja */
--color-danger: #ef5350;           /* Vermelho */

/* Tipografia */
--font-serif: 'Crimson Text', Georgia, serif;      /* Títulos */
--font-sans: 'Inter', -apple-system, sans-serif;   /* Corpo */
--font-mono: 'JetBrains Mono', monospace;          /* Dados */

/* Spacing System (8px base) */
--space-xs: 4px;
--space-sm: 8px;
--space-md: 12px;
--space-lg: 16px;
--space-xl: 24px;
--space-2xl: 32px;
--space-3xl: 48px;

/* Border Radius */
--radius-sharp: 2px;
--radius-sm: 4px;
--radius-md: 8px;
--radius-lg: 12px;

/* Shadows - Sutis (não sci-fi glowy) */
--shadow-sm: 0 1px 2px rgba(0,0,0,0.3);
--shadow-md: 0 2px 6px rgba(0,0,0,0.3);
--shadow-lg: 0 4px 12px rgba(0,0,0,0.3);

/* Font Sizes */
--text-xs: 0.75rem;
--text-sm: 0.875rem;
--text-base: 1rem;
--text-lg: 1.125rem;
--text-xl: 1.5rem;
--text-2xl: 2rem;
--text-3xl: 2.5rem;

/* Line Heights */
--lh-tight: 1.25;
--lh-normal: 1.5;
--lh-relaxed: 1.75;
```

### 1.3 Atualizar globals.css
**Remover:**
- Gradientes sci-fi (radial-gradient, linear-gradient com blue)
- SVG pattern background
- Glowy box-shadows (`box-shadow: 0 0 10px var(--accent-glow)`)
- Tipografia monospace em heading

**Adicionar:**
- Import de Crimson Text (Google Fonts)
- Background limpo (cor sólida + padrão suave ou sem padrão)
- Nova paleta de cores via CSS vars
- Body font: Crimson para headings (via classe), Inter para body
- Shadows sutis

**Novo globals.css (esboço):**
```css
@import url('https://fonts.googleapis.com/css2?family=Crimson+Text:ital@0;1&family=Inter:wght@400;500;600;700&display=swap');
@import url('./styles/theme.css');

:root {
  /* Aplicar todas as vars de theme.css aqui */
}

body {
  background-color: var(--color-bg-base);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  line-height: var(--lh-normal);
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-serif);
  font-weight: 700;
  line-height: var(--lh-tight);
}

h1 { font-size: var(--text-3xl); }
h2 { font-size: var(--text-2xl); }
h3 { font-size: var(--text-xl); }
h4 { font-size: var(--text-lg); }
h5, h6 { font-size: var(--text-base); }

/* Remover estilos sci-fi de botões */
button {
  background: var(--color-primary);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: var(--space-sm) var(--space-lg);
  cursor: pointer;
  font-family: var(--font-sans);
  transition: all 0.2s;
}

button:hover:not(:disabled) {
  background: var(--color-primary-light);
  border-color: var(--color-accent);
  /* SEM glow */
}

button.primary {
  background: var(--color-accent);
  color: var(--color-primary);
}

button.primary:hover:not(:disabled) {
  background: var(--color-accent-dark);
}

/* Inputs */
input, select, textarea {
  background: var(--color-bg-input);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: var(--space-sm);
  font-family: var(--font-sans);
}

input:focus, select:focus, textarea:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: 0 0 0 2px rgba(212, 165, 116, 0.1);
}
```

## FASE 2: Componentes Reutilizáveis (Semana 2)

### 2.1 Estrutura de Componentes
```
src/components/
├─ layout/
│  ├─ PageContainer.tsx      (wrapper div com padding/max-width)
│  ├─ Header.tsx             (navbar com logo Traveller)
│  ├─ Footer.tsx             (rodapé simples)
│  └─ MainLayout.tsx         (layout padrão: header+main+footer)
│
├─ ui/
│  ├─ Card.tsx               (cartão base com padding, border, shadow)
│  ├─ Section.tsx            (divisor de seção com título)
│  ├─ Badge.tsx              (tags de status: criação, ativo, falha)
│  ├─ Button.tsx             (variantes: primary, secondary, danger)
│  ├─ FormGroup.tsx          (label + input wrapper)
│  ├─ StatBlock.tsx          (exibe um atributo com valor + DM)
│  ├─ ProgressBar.tsx        (barra de progresso dos 14 steps)
│  └─ Modal.tsx              (modal básico para confirmações)
│
├─ character/
│  ├─ CharacterCard.tsx      (card compacto para home - nome, espécie, status)
│  ├─ AttributeRow.tsx       (linha: STR 10 [DM +1])
│  ├─ SkillRow.tsx           (linha: Pilotagem-2 (Nave))
│  └─ TermRow.tsx            (linha: Termo 1 | Marinha | Sobreviveu)
│
└─ wizard/
   ├─ StepLayout.tsx         (layout: título step, progress bar, inputs, botões)
   └─ StepNav.tsx            (botões: Anterior, Próximo, Finalizar)
```

### 2.2 Componentes Específicos a Criar

**Card.tsx**
```typescript
interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export default function Card({ title, children, className }: CardProps) {
  return (
    <div className={`card ${className || ''}`}>
      {title && <h3 className="card-title">{title}</h3>}
      {children}
    </div>
  );
}
```
CSS: `background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: var(--space-lg); box-shadow: var(--shadow-sm);`

**StatBlock.tsx** (exibe STR 10 [DM +1])
```typescript
interface StatBlockProps {
  label: string;
  value: number;
  dm?: number;
}
```
Layout: label (small) | value (large) | badge com DM

**Badge.tsx**
```typescript
type BadgeType = 'info' | 'success' | 'warning' | 'danger';
```
Cores: info → azul, success → verde, warning → laranja, danger → vermelho

Mais 8-10 componentes pequenos (~50 linhas cada)

## FASE 3: Refactor de Páginas (Semana 3)

### 3.1 Home Page (/page.tsx)

**Mudanças concretas:**
```
ANTES (inline styles, grid genérico):
- div com flex justify-space-between
- h2 com color: var(--accent)
- div grid minmax(300px, 1fr)

DEPOIS (componentes reutilizáveis):
- usar <MainLayout>
- usar <PageContainer>
- usar <Section title="Personagens">
- grid de <CharacterCard> componentes
- botão "+ Novo Viajante" usando <Button variant="primary">
```

**Tarefas específicas:**
1. Remover `useRouter` logic se possível para componente separado
2. Extrair lista de personagens para `<CharacterGrid>` subcomponente
3. Usar `<Card>` wrapper no lugar do div.card inline
4. Aplicar estilos via componentes, não inline `style={{...}}`

### 3.2 Character Sheet (/character/[id]/page.tsx)

**Layout Novo (mais temático):**
```
┌─────────────────────────────────────┐
│ Header: Nome | Espécie | Idade      │
│ Credits/Pension em destaque         │
└─────────────────────────────────────┘
┌──────────────┬──────────────────────┐
│  Atributos   │  Perícias & Histórico│
│              │                      │
│ <StatBlock>  │  <SkillList>         │
│ STR 10 +1    │  <TermList>          │
│ DEX 11 +1    │                      │
│ ... (6x)     │                      │
└──────────────┴──────────────────────┘
```

**Tarefas:**
1. Substituir seção de atributos por loop `<StatBlock>` (usar novo componente)
2. Substituir seção de perícias por `<SkillList>` (novo subcomponente)
3. Substituir seção histórico por `<TermList>` (novo subcomponente)
4. Remover todos os `style={{}}` inline
5. Usar `<Card title="...">` para containers

### 3.3 Wizard (/create/[id]/page.tsx)

**Estrutura nova:**
```
<StepLayout>
  <ProgressBar currentStep={4} totalSteps={14}>
  <StepContent>
    {/* Renderizar componente do step atual */}
  </StepContent>
  <StepNav onPrevious={...} onNext={...} />
</StepLayout>
```

**Steps ainda não implementados (13 steps):**
- ✅ 1. Identity (nome, espécie, gênero)
- ❌ 2. Attributes (2d6 para cada)
- ❌ 3. Background Skills
- ❌ ... 4-13
- ✅ 14. Finalize

**Tarefas:**
1. Implementar `<StepLayout>` wrapper
2. Implementar `<StepNav>` com prev/next/finish
3. Implementar `<ProgressBar>` (14 passos)
4. Criar componentes para 11 steps faltantes (~100 linhas cada com forms)
5. Refatorar steps existentes para usar componentes reutilizáveis

### 3.4 Ruleset Editor (/editor/page.tsx)

**Mudanças:**
1. Aplicar novo tema de cores
2. Substituir textarea por `<FormGroup>` componentes
3. Adicionar <Card> containers
4. Remover estilos inline

## FASE 4: Assets & Polishing (Semana 4)

### 4.1 Assets Necessários
- ✅ Fonts já importadas via Google Fonts (Crimson Text, Inter)
- ❌ Favicon com logo Traveller (se quiser um novo)
- ❌ Possivelmente um padrão subtle para background (opcional)
- ❌ Ícones para: career, skills, survival, advancement (se quiser)

### 4.2 Responsividade
- Grid de personagens: `grid-template-columns: repeat(auto-fill, minmax(250px, 1fr))` no mobile
- Character sheet: Stack vertical em mobile (sem sidebar 2-col)
- Wizard: Full width, com inputs responsivos

### 4.3 Estados & Feedback
- Loading: "Acessando banco de dados da Marinha..." → className com opacity
- Error: Card vermelha com mensagem
- Empty: "Nenhum viajante encontrado nos registros" → temático

### 4.4 Animações Sutis
```css
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Remover transform sci-fi (translateY com glow) */
button:hover {
  transform: none; /* sem efeito */
  transition: all 0.2s ease;
}
```

## Arquivos a Criar vs Modificar

### Novos arquivos (~25):
```
src/components/layout/{PageContainer,Header,Footer,MainLayout}.tsx
src/components/ui/{Card,Section,Badge,Button,FormGroup,StatBlock,ProgressBar,Modal}.tsx
src/components/character/{CharacterCard,AttributeRow,SkillRow,TermRow,CharacterGrid}.tsx
src/components/wizard/{StepLayout,StepNav}.tsx
src/styles/{theme.css,components.css,layout.css,typography.css,animations.css}
```

### Modificar (5 páginas principais):
```
src/app/page.tsx                    (home)
src/app/character/[id]/page.tsx     (sheet)
src/app/create/[id]/page.tsx        (wizard)
src/app/editor/page.tsx             (editor)
src/app/globals.css                 (theme base)
src/app/layout.tsx                  (importar fontes)
```

### Remover (1):
```
src/app/page.module.css             (nunca usado)
```

## Sequência de Implementação (Ordem Crítica)

1. ✅ Atualizar `theme.css` + `globals.css` (colorir tudo de novo com nova paleta)
2. ✅ Criar componentes base (`Card`, `Badge`, `Button`) - tudo rápido
3. ✅ Criar componentes específicos (`StatBlock`, `CharacterCard`, etc)
4. ✅ Refatorar `page.tsx` (home) - mais simples
5. ✅ Refatorar `character/[id]/page.tsx` (sheet) - médio
6. ✅ Refatorar `create/[id]/page.tsx` (wizard) - complexo, precisa de 11 steps
7. ✅ Refatorar `editor/page.tsx`
8. ✅ Polishing, animações, responsividade

## Definition of Done (Validação por Fase)

**Fase 1:**
- [ ] `src/styles/theme.css` criado com todas as vars
- [ ] `globals.css` refatorado com nova paleta
- [ ] Background não tem mais gradientes sci-fi
- [ ] Tipografia: Crimson em H1-H6, Inter em body
- [ ] Buttons não têm mais glow azul

**Fase 2:**
- [ ] 8+ componentes reutilizáveis em `src/components/`
- [ ] Cada componente tem props bem-definidas
- [ ] Nenhum `style={{}}` inline nos componentes
- [ ] Componentes usam CSS vars de `theme.css`

**Fase 3:**
- [ ] Home: usa `<CharacterCard>` + `<Button>` 
- [ ] Sheet: usa `<StatBlock>` + `<Card>` + novo layout
- [ ] Wizard: usa `<StepLayout>` + `<ProgressBar>`
- [ ] Todas as páginas: 0 estilos inline, 100% componentes

**Fase 4:**
- [ ] Responsividade testada mobile+tablet+desktop
- [ ] Animações sutis (sem glowy)
- [ ] Estados (loading/error/empty) tratados
- [ ] Visual parece "authentic RPG tabletop", não "AI chatbot"
- [ ] Performance ≥ antes (sem regressão)



---
# To-dos (4)
- [ ] **Fase 1**: Criar `src/styles/` com theme.css e atualizar globals.css (cores, tipografia, remove sci-fi)
- [ ] **Fase 2**: Criar 15+ componentes reutilizáveis em `src/components/` (Card, Button, StatBlock, CharacterCard, etc)
- [ ] **Fase 3**: Refatorar 5 páginas (home, character sheet, wizard, editor) para usar componentes e remover inline styles
- [ ] **Fase 4**: Polishing - responsividade, animações sutis, estados loading/error, testes visuais
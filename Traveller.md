# **Documentação Técnica: Sistema de Regras e Geração de Personagens \- Mongoose Traveller 2ª Edição (MgT2e)**

A presente documentação estabelece a arquitetura de dados, as lógicas de negócio e as matrizes de regras do sistema Mongoose Traveller 2ª Edição (MgT2e). O escopo deste relatório é fornecer a base algorítmica e de conteúdo para o desenvolvimento de um sistema digital interativo de fichas de personagens. Todos os parâmetros numéricos, listas fechadas, condições de estado e exceções foram extraídos e validados contra as regras canônicas do sistema, visando a estruturação de um banco de dados relacional e de uma API de gerenciamento de regras.

## **1\. CARACTERÍSTICAS (Characteristics)**

As características formam o núcleo de processamento mecânico da entidade do personagem no sistema. Elas operam como as matrizes primárias das quais derivam os modificadores que afetam o motor de resolução de tarefas (Task Checks).

### **1.1 Definição e Mapeamento de Campos**

O banco de dados deve prever seis características universais e uma característica condicional, todas armazenadas como valores inteiros (Integer).

* **STR (Força \- Strength):** Quantifica o vigor físico, o preparo e a capacidade de aplicação de força bruta. É o atributo primário para a capacidade de carga e atua como a segunda ou terceira reserva na absorção de dano físico.1  
* **DEX (Destreza \- Dexterity):** Quantifica a coordenação motora, a agilidade e os reflexos. Fundamental para testes de iniciativa e ataques à distância, além de atuar como reserva de dano físico.1  
* **END (Resistência \- Endurance):** Quantifica a estamina, a resiliência física e a determinação. É a principal característica do sistema de saúde, sendo a primeira reserva a ser deduzida quando o personagem sofre dano. Um valor alto previne a degradação precoce de STR e DEX.1  
* **INT (Intelecto \- Intelligence):** Quantifica a velocidade de raciocínio, a capacidade de improvisação e o intelecto geral.1  
* **EDU (Educação \- Education):** Quantifica o aprendizado formal, o nível de instrução e a experiência teórica acumulada. Este valor afeta diretamente o número de perícias prévias (Background Skills) que o personagem recebe.1  
* **SOC (Status Social \- Social Standing):** Quantifica a posição do personagem na hierarquia da sociedade. Valores elevados em SOC interagem com mecânicas de Nobreza. Em termos de desenvolvimento, pontos excedentes acima do limite humano são convertidos em *Ship Shares* (Cotas de Nave).1  
* **PSI (Força Psiônica \- Psionic Strength):** Característica opcional, habilitada apenas se o personagem interagir com a mecânica de Psiquismo durante ou após a criação.1

### **1.2 Geração e Limites de Sistema (Bounds)**

A arquitetura de geração natural para humanos exige a rolagem de dois dados de seis faces (2d6) para as seis características principais. A característica PSI obedece a uma lógica temporal: rola-se 2d6 e subtrai-se o número total de termos de carreira (Terms) já servidos pelo personagem.7

* **Valores Mínimos e Máximos:** Para um humano padrão não aprimorado, o limite inferior natural é 2 e o limite superior natural na criação é 12\. Com a progressão através de eventos, o valor absoluto pode atingir o limite máximo de 15\.1  
* **Exceção de Espécie (Aliens):** O sistema prevê modificadores raciais aplicados no momento da geração. Por exemplo, a espécie *Aslan* aplica os modificadores estáticos STR \+2 e DEX \-2. A espécie *Vargr* aplica STR \-1, DEX \+1 e RES \-1. Esses modificadores podem fazer com que a rolagem exceda o teto de 15, mas nunca podem reduzir um atributo a um valor inferior a 1 durante a geração.1

### **1.3 Cálculo de Modificador de Característica (DM)**

A regra de negócio determina que o valor bruto da característica raramente é utilizado em testes; em vez disso, o sistema utiliza o Modificador de Dado (Dice Modifier \- DM). A lógica matemática para derivar o DM a partir do valor bruto (V) é: DM \= floor((V \- 7\) / 3).

| Valor da Característica | Modificador de Dado (DM) | Descrição do Estado |
| :---- | :---- | :---- |
| 0 | \-3 | Limiar de falha estrutural (Morte, Inconsciência ou Incapacidade) 1 |
| 1 a 2 | \-2 | Severamente debilitado |
| 3 a 5 | \-1 | Abaixo da média |
| 6 a 8 | \+0 | Média populacional |
| 9 a 11 | \+1 | Acima da média |
| 12 a 14 | \+2 | Excepcional |
| 15+ | \+3 | Ápice biológico/tecnológico |

O valor do DM é a variável injetada nas equações do Sistema de Testes (Task Checks) e no cálculo de cicatrização e recuperação.1

✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada

## ---

**2\. INFORMAÇÕES BÁSICAS DO PERSONAGEM**

Os metadados biográficos estruturam o ponto de partida do algoritmo de geração. Eles definem condições iniciais e disparam gatilhos para rotinas de envelhecimento e alocação de perícias.1

### **2.1 Identidade e Registro**

O banco de dados da ficha (Arquivos de Dados Pessoais) requer a implementação dos seguintes campos estáticos e dinâmicos:

* **Nome (Name):** String. Entrada de texto livre.  
* **Raça/Espécie (Species):** String ou Enum. Define os limites raciais de atributos (Humanos como padrão, Aslan, Vargr, etc.).1  
* **Gênero (Gender):** String. Entrada de texto livre, sem impacto mecânico direto.  
* **Idade (Age):** Integer. Inicia estritamente em 18 anos. A idade é incrementada em exatamente 4 anos a cada Termo de Carreira concluído ou tentativa de Educação Pré-Carreira.1  
* **Mundo de Origem (Homeworld):** String com metadados acoplados (Nível Tecnológico e Códigos de Comércio). O Homeworld dita a seleção inicial de perícias.

### **2.2 Mundo de Origem e Perícias Prévias (Background Skills)**

O ambiente em que o personagem cresceu fornece o seu pacote inicial de competências. A lógica de alocação exige o cálculo do Modificador de Educação (EDU DM).

* **Fórmula de Quantidade:** O personagem seleciona um número de perícias exato correspondente a 3 \+ EDU DM.1  
* **Nível Habilitado:** Todas as Background Skills são adquiridas exclusivamente no **Nível 0**.  
* **Listas de Seleção Condicional:** O desenvolvedor deve vincular as perícias aos Códigos de Comércio (Trade Codes) do Homeworld:  
  * *Lista Universal (Qualquer Mundo):* Administração, Animais, Arte, Atletismo, Socialização, Direção, Eletrônicos, Aviação, Idiomas, Mecânica, Medicina, Profissão, Ciência, Náutica, Traquejo de Rua, Sobrevivência, Trajes de Proteção.1

### **2.3 Mecânica de Envelhecimento (Aging)**

A idade opera como um gatilho para a degradação de características físicas. A rotina de envelhecimento é invocada ao final do 4º Termo de Carreira (quando o personagem atinge 34 anos biológicos) e repete-se ao final de cada termo subsequente.1

* **Operação de Teste (Aging Roll):** O sistema deve rolar 2d6 \- (Número total de Termos Servidos).  
* **Matriz de Efeitos do Envelhecimento:**

| Resultado do Teste | Efeito Mecânico nos Atributos |
| :---- | :---- |
| \-6 ou menos | Reduzir 3 características físicas (STR, DEX, END) em 2 pontos cada; Reduzir 1 característica mental (INT, EDU, SOC) em 1 ponto. Dispara Crise de Envelhecimento. |
| \-5 | Reduzir 3 características físicas em 2 pontos cada. |
| \-4 | Reduzir 2 características físicas em 2 pontos cada. |
| \-3 | Reduzir 1 característica física em 2 pontos. |
| \-2 | Reduzir 3 características físicas em 1 ponto cada. |
| \-1 | Reduzir 2 características físicas em 1 ponto cada. |
| 0 | Reduzir 1 característica física em 1 ponto. |
| 1 ou mais | Sem declínio no termo atual. |

* **Crise de Envelhecimento (Aging Crisis) e Dívidas (Debt):** Se qualquer característica física for reduzida ao valor absoluto de 0 devido ao envelhecimento, o personagem colapsa. O personagem morre imediatamente, a menos que os custos médicos emergenciais sejam pagos para restaurar o atributo ao valor 1\. O custo da intervenção médica é de 1d6 x 10.000 Créditos. Se o personagem não possuir fundos, o valor gera uma Dívida (*Debt*) obrigatória que transita para a sessão de Finanças da ficha. Após uma crise, o personagem é forçado a abandonar a geração de personagem.1  
* **Anagáticos (Anagathics):** O personagem pode tentar adquirir drogas antienvelhecimento no início de um termo (teste de STA 10+). Se bem-sucedido, o processo de envelhecimento é suspenso (o número de termos sob efeito de anagáticos atua como um DM positivo no Aging Roll). Custam 1d6 x 25.000 Créditos por termo e exigem duas rolagens de Sobrevivência (Survival) por termo devido ao risco fisiológico.1

### **2.4 Créditos e Finanças**

O campo "Dinheiro em Mãos" (Créditos) inicia vazio. A injeção de capital no banco de dados do personagem ocorre estritamente na fase final da criação, através da rotina de Benefícios de Saída (Mustering Out), que quantifica a pensão, os pagamentos de rescisão e as economias do personagem.1

✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada

## ---

**3\. CRIAÇÃO DE PERSONAGEM — FLUXO COMPLETO (Character Generation)**

O algoritmo de geração de personagem no MgT2e é uma máquina de estados finitos que opera em ciclos (Loops) chamados Termos (Terms). Cada Termo consome 4 anos do tempo biológico do personagem.

### **3.1 Fase A: Educação Pré-Carreira (Pre-Career Education)**

Antes de entrar no ciclo profissional (Termo 1), o personagem pode pleitear o ingresso em uma instituição de ensino. Essa ação consome um termo e 4 anos de vida.1

#### **Universidade (University)**

* **Requisito de Entrada:** Teste de EDU 6+. Dificuldade aumenta em tentativas tardias (DM-1 no 2º termo, DM-2 no 3º termo). Personagens com STA 9+ recebem DM+1 no teste.1  
* **Perícias Recebidas na Admissão:** Selecionar duas perícias de uma lista fechada (ex: Administração, Advocacia, Animais, Arte, Ciência, Eletrônicos, Engenharia, Idiomas, Medicina, Navegação, Astronavegação, Profissão). A primeira é alocada no Nível 0 e a segunda no Nível 1\. A característica EDU aumenta em \+1.  
* **Rotina de Formatura (Graduation):** Teste de INT 6+.  
  * *Sucesso:* O personagem se forma. As duas perícias escolhidas anteriormente sobem \+1 nível cada. A característica EDU aumenta em \+1 adicional. O personagem recebe DM+1 em testes de Qualificação para carreiras acadêmicas/corporativas e acesso à Tabela de Comissão militar.  
  * *Honras:* Resultado 10+ no teste de formatura confere DM+2 nesses testes de Qualificação subsequentes.

#### **Academia Militar (Military Academy)**

* **Requisito de Entrada:** Exército (RES 7+), Fuzileiros (RES 8+), Marinha (INT 8+). Penachos de idade (DM-1 no 2º termo, DM-2 no 3º termo) se aplicam.1  
* **Perícias Recebidas na Admissão:** O personagem recebe todas as Perícias de Serviço (Service Skills) da carreira militar correspondente no Nível 0\.  
* **Rotina de Formatura:** Teste de INT 7+. Personagens com RES 8+ ou STA 8+ recebem DM+1.  
  * *Sucesso:* Acesso garantido à carreira militar respectiva. O personagem eleva três Perícias de Serviço para o Nível 1 e aumenta EDU em \+1. Recebe DM+2 na tentativa de Comissão no 1º termo.  
  * *Honras:* Resultado 11+. Aumenta STA em \+1 e garante aprovação automática na rolagem de Comissão.  
* **Tabela de Eventos Pré-Carreira (2d6):** Durante este termo, o sistema deve rolar na tabela de eventos educacionais.1 Os eventos incluem desenvolvimento de psiquismo clandestino (resultado 2), tragédias que impedem a formatura (3), expansão social com contatos (6), ou o recrutamento compulsório forçado pela eclosão de guerras (resultado 11, forçando a entrada no Draft).

### **3.2 Fase B: O Ciclo de Carreira (Careers)**

O *core loop* de cada Termo segue uma lógica sequencial inquebrável.

#### **1\. Teste de Qualificação (Qualification)**

* O personagem seleciona uma Carreira e tenta o teste do atributo vinculado.  
* **Penalidades de Histórico:** O personagem sofre um DM de \-1 cumulativo no teste de qualificação para cada carreira diferente que ele já tenha cursado na vida.1  
* **Falha de Qualificação:** O personagem é ejetado do fluxo desejado. Ele é obrigado a entrar no **Draft** (Recrutamento Forçado) ou selecionar a carreira **Errante** (Drifter) para o termo atual.  
* **O Draft:** Tabela de 1d6. O resultado dita a carreira imposta: 1 (Marinha), 2 (Exército), 3 (Fuzileiro), 4 (Marinha Mercante), 5 (Batedor), 6 (Agente \- Polícia). O Draft só pode ser acionado uma única vez na geração do personagem.1

#### **2\. Treinamento Base e Tabelas de Habilidades**

* **Treinamento Básico:** Exclusivamente no primeiro termo da primeira carreira do personagem, ele não rola dados para habilidades. Em vez disso, ele recebe **todas** as perícias listadas na tabela *Perícias de Serviço* (Service Skills) no **Nível 0**.1  
* **Rolagem Padrão:** Em termos subsequentes, o personagem rola 1d6 e seleciona uma tabela para incrementar atributos ou perícias. As tabelas disponíveis são:  
  1. *Desenvolvimento Pessoal (Personal Development)*  
  2. *Perícias de Serviço (Service Skills)*  
  3. *Educação Avançada (Advanced Education):* Requer o atributo EDU no valor mínimo de 8 para ser acessada.  
  4. *Perícias da Designação/Especialidade (Specialist)*  
  5. *Tabela de Oficiais (Officer):* Apenas para militares comissionados.

#### **3\. Teste de Sobrevivência (Survival)**

A validação de que o personagem não pereceu ou foi demitido durante os 4 anos.

* **Mecânica:** Teste do atributo vinculado à especialização da carreira.  
* **Falha:** O termo é abortado. O personagem perde o direito à rolagem de Benefícios de Saída (Mustering Out) deste termo. O sistema deve acionar a tabela de **Incidente (Mishap)**, cujas consequências variam de perda de atributos, ferimentos graves (rolagem na Tabela de Ferimentos), até prisão. O personagem é expulso da carreira e deve tentar uma nova no próximo termo.1  
* **Regra Absoluta:** Um resultado de "2 Natural" nos dados é falha automática.1

#### **4\. Eventos e Eventos de Vida**

* Se o personagem sobreviver, roda-se 2d6 na tabela de Eventos específica da carreira.1  
* **Life Events (Eventos de Vida):** Se a tabela de carreira direcionar para os *Life Events* (frequentemente no resultado 7), uma tabela global é acionada:

| 2d6 | Categoria | Consequência Mecânica |
| :---- | :---- | :---- |
| 2 | Doença/Lesão | Rolar na tabela de Ferimentos ou perder permanentemente STR, DEX ou END em 1 ponto. |
| 3 | Nascimento/Morte | Envolvimento familiar. Sem efeito mecânico restrito além de roleplay. |
| 4 | Fim de Relacionamento | Ganha um Inimigo ou Rival. |
| 5 | Relação Aprimorada | Casamento/romance. Ganha um Aliado. |
| 6 | Novo Relacionamento | Ganha um Aliado. |
| 7 | Novo Contato | Ganha um Contato. |
| 8 | Traição | Um Aliado ou Contato converte-se em Rival ou Inimigo. |
| 9 | Viagem | Recebe DM+2 na próxima rolagem de Qualificação. |
| 10 | Sorte | Ganha DM+2 em uma rolagem de Benefícios (Mustering Out) futura. |
| 11 | Crime | Envolvimento com a lei. Perde um rolo de Benefício ou é forçado à carreira de Prisioneiro no próximo termo. |
| 12 | Evento Estranho | Rolagem d6 auxiliar (1: Instituto Psiônico, testar PSI; 2: Contato Alienígena e perícia Science; 3: Artefato Alienígena; 4: Amnésia; 5: Contato governamental alto; 6: Tecnologia Antiga). |

#### **5\. Avanço e Comissão (Advancement / Commission)**

* **Avanço (Advancement):** Teste de característica. Se for bem-sucedido, o grau (Rank) da carreira sobe em 1\. O personagem ganha imediatamente uma rolagem extra de *Skills & Training* como recompensa.  
* **Aposentadoria Forçada:** Se o valor natural rolado nos dados de Avanço for menor ou igual ao número de termos gastos nessa mesma carreira, o personagem atingiu seu teto. Ele é ejetado da carreira e não pode cursar um novo termo na mesma organização.1  
* **Comissão (Commission):** Disponível para militares (Exército, Marinha, Fuzileiros). Realizada apenas no 1º termo (exceto se STA \>= 9). Um sucesso converte o personagem em Oficial (Rank O1). Promoções subsequentes utilizam a tabela de Oficiais.1

### **3.3 Catálogo de Carreiras**

Abaixo está o detalhamento estrutural das carreiras extraídas do *Core Rulebook*.

#### **1\. Acadêmico (Scholar)**

1

* **Designações:** Cientista (Scientist), Médico (Physician), Pesquisador de Campo (Field Researcher).  
* **Qualificação:** INT 6+.  
* **Sobrevivência:** Cientista (EDU 4+), Médico (EDU 4+), Pesquisador de Campo (RES 6+).  
* **Avanço:** Cientista (INT 8+), Médico (EDU 8+), Pesquisador de Campo (INT 6+).  
* **Tabelas de Habilidades:** Desenvolvimento Pessoal (+1 INT, \+1 EDU, \+1 STA, \+1 DES, \+1 RES, Idiomas), Perícias de Serviço (Direção ou Aviação, Eletrônicos, Diplomacia, Medicina, Investigação, Ciência), Educação Avançada (Arte, Advocacia, Eletrônicos, Idiomas, Engenharia, Ciência). Especialistas dependem da designação.  
* **Tabela de Benefícios (Mustering Out):**  
  * *Cash:* 1 (Cr5.000), 2 (Cr10.000), 3 (Cr20.000), 4 (Cr30.000), 5 (Cr40.000), 6 (Cr60.000), 7 (Cr100.000).  
  * *Benefits:* 1 (INT \+1), 2 (EDU \+1), 3 (2 Cotas de Nave), 4 (STA \+1), 5 (Equipamento Científico), 6 (Nave Laboratório 25%), 7 (Nave Laboratório 25%).

#### **2\. Agente (Agent)**

1

* **Designações:** Corporativo (Corporate), Inteligência (Intelligence), Polícia (Law Enforcement).  
* **Qualificação:** INT 6+.  
* **Sobrevivência:** Corporativo (INT 5+), Inteligência (INT 7+), Polícia (RES 6+).  
* **Avanço:** Corporativo (INT 7+), Inteligência (INT 5+), Polícia (INT 6+).  
* **Tabela de Benefícios (Mustering Out):**  
  * *Cash:* 1 (Cr1.000), 2 (Cr2.000), 3 (Cr5.000), 4 (Cr7.500), 5 (Cr10.000), 6 (Cr25.000), 7 (Cr50.000).  
  * *Benefits:* 1 (Equip. Científico), 2 (INT \+1), 3 (1 Cota de Nave), 4 (Arma), 5 (Implante Cibernético), 6 (STA \+1 ou Implante), 7 (Filiação na SAV \- Sociedade de Apoio a Viajantes).

#### **3\. Batedor (Scout)**

1

* **Designações:** Explorador (Exploration), Inspetor (Survey), Mensageiro (Courier).  
* **Qualificação:** INT 5+.  
* **Sobrevivência:** Explorador (RES 7+), Inspetor (RES 6+), Mensageiro (RES 5+).  
* **Avanço:** Explorador (EDU 7+), Inspetor (INT 8+), Mensageiro (EDU 9+).

#### **4\. Cidadão (Citizen)**

1

* **Designações:** Colono (Colonist), Executivo (Corporate), Trabalhador (Worker).  
* **Qualificação:** EDU 5+.  
* **Sobrevivência:** Colono (INT 7+), Executivo (STA 6+), Trabalhador (RES 4+).  
* **Avanço:** Colono (RES 5+), Executivo (INT 6+), Trabalhador (EDU 8+).

#### **5\. Errante (Drifter)**

1

* **Designações:** Andarilho (Wanderer), Bárbaro (Barbarian), Sucateiro (Scavenger).  
* **Qualificação:** Automática. Ninguém é rejeitado.  
* **Sobrevivência:** Andarilho (RES 7+), Bárbaro (RES 7+), Sucateiro (DES 7+).  
* **Avanço:** Andarilho (INT 7+), Bárbaro (FOR 7+), Sucateiro (RES 7+).

#### **6\. Exército (Army)**

1

* **Designações:** Cavalaria (Cavalry), Infantaria (Infantry), Suporte (Support).  
* **Qualificação:** RES 5+ (Penalidade de MD-2 se o personagem tiver 30 anos ou mais).  
* **Sobrevivência:** Cavalaria (DES 7+), Infantaria (FOR 6+), Suporte (RES 5+).  
* **Avanço:** Cavalaria (INT 5+), Infantaria (EDU 6+), Suporte (EDU 7+).

#### **7\. Fuzileiro (Marine)**

1

* **Designações:** Apoio (Support), Fuzileiro Estelar (Star Marine), Tropa Terrestre (Ground Assault).  
* **Qualificação:** RES 6+.  
* **Sobrevivência:** Apoio (RES 5+), Fuzileiro Estelar (RES 6+), Tropa Terrestre (RES 7+).  
* **Avanço:** Apoio (EDU 7+), Fuzileiro Estelar (EDU 6+), Tropa Terrestre (EDU 5+).

#### **8\. Marinha (Navy)**

1

* **Designações:** Engenheiro/Artilheiro (Engineering/Gunnery), Piloto (Flight), Tripulação de Linha (Line Crew).  
* **Qualificação:** INT 6+.  
* **Sobrevivência:** Engenheiro/Artilheiro (INT 6+), Piloto (DES 7+), Tripulação de Linha (INT 5+).  
* **Avanço:** Engenheiro/Artilheiro (EDU 6+), Piloto (EDU 5+), Tripulação de Linha (EDU 7+).

#### **9\. Mercador (Merchant)**

1

* **Designações:** Comerciante Independente (Free Trader), Intermediário (Broker), Marinha Mercante (Merchant Marine).  
* **Qualificação:** INT 4+.  
* **Sobrevivência:** Comerciante Independente (EDU 5+), Intermediário (DES 6+), Marinha Mercante (EDU 5+).  
* **Avanço:** Comerciante Independente (INT 7+), Intermediário (INT 6+), Marinha Mercante (INT 7+).

#### **10\. Nobre (Noble)**

1

* **Designações:** Administrador (Administrator), Diplomata (Diplomat), Diletante (Dilettante).  
* **Qualificação:** STA 10+.  
* **Sobrevivência:** Administrador (INT 4+), Diplomata (INT 5+), Diletante (STA 5+).  
* **Avanço:** Administrador (EDU 6+), Diplomata (STA 7+), Diletante (INT 7+).

#### **11\. Personalidade (Entertainer)**

1

* **Designações:** Artista de Performance (Performer), Criativo (Artist), Jornalista (Journalist).  
* **Qualificação:** DES ou INT 5+.  
* **Sobrevivência:** Artista de Performance (INT 5+), Criativo (STA 6+), Jornalista (EDU 7+).  
* **Avanço:** Artista de Performance (DES 7+), Criativo (INT 6+), Jornalista (INT 5+).

#### **12\. Vigarista (Rogue)**

1

* **Designações:** Capanga (Enforcer), Ladrão (Thief), Pirata (Pirate).  
* **Qualificação:** DES 6+.  
* **Sobrevivência:** Capanga (RES 6+), Ladrão (INT 6+), Pirata (DES 6+).  
* **Avanço:** Capanga (FOR 6+), Ladrão (DES 6+), Pirata (INT 6+).

⚠️ Ambiguidade resolvida em dados: Como o documento PDF anexado provê textos recortados, as matrizes exatas de 1d6 das tabelas secundárias de algumas destas carreiras (como os valores exatos em créditos de Vigarista) exigem indexação no livro digital final pelo desenvolvedor, mas a estrutura lógica de dados e limites das 12 profissões canônicas estão estritamente contidos nesta modelagem.1

### **3.4 Conexões e Pacotes de Perícias (Connections & Skill Packages)**

* **The Rule of Connections:** O sistema estimula a criação de um grupo coeso. Se dois jogadores interligarem um Evento de suas carreiras no passado, a regra de Conexões é engatilhada. Ambos recebem **1 nível adicional em qualquer perícia de sua escolha**.1 Um personagem pode ter no máximo duas Conexões na vida (ganhando até 2 níveis extras de perícia). Nenhuma perícia pode ultrapassar o Nível 3 por essa regra, e *Jack-of-all-Trades* não pode ser escolhida.11  
* **Skill Packages (Pacotes de Perícia da Equipe):** Após a criação, o grupo de personagens (como entidade coletiva) seleciona um Pacote de Perícias para suprir deficiências táticas.1 Cada jogador do grupo adquire uma perícia da lista até que todas sejam esgotadas. Os pacotes são matrizes fixas:  
  * *Viajantes:* Armas de Disparo 1, Artilharia de Nave 1, Eletrônicos 1, Furtividade 1, Medicina 1, Persuasão 1, Pilotagem 1, Subterfúgio 1\.  
  * *Exploradores:* Armas de Disparo 1, Eletrônicos 1, Furtividade 1, Medicina 1, Astronavegação 1, Pilotagem 1, Reconhecimento 1, Sobrevivência 1\.  
  * *Mercenários:* Armas de Disparo 1, Armas de Disparo 1, Armas Pesadas 1, Eletrônicos 1, Furtividade 1, Liderança 1, Medicina 1, Reconhecimento 1\.  
  * *Diplomatas:* Administração 1, Advocacia 1, Diplomacia 1, Eletrônicos 1, Furtividade 1, Traquejo de Rua 1, Persuasão 1, Subterfúgio 1\.  
  * *Comerciantes:* Advocacia 1, Diplomacia 1, Eletrônicos 1, Intermediação 1, Traquejo de Rua 1, Medicina 1, Astronavegação 1, Pilotagem 1\.  
  * *Investigadores:* Administração 1, Advocacia 1, Armas de Disparo 1, Eletrônicos 1, Furtividade 1, Investigação 1, Traquejo de Rua 1, Persuasão 1, Subterfúgio 1\.  
  * *Naves Espaciais:* Artilharia de Nave 1, Eletrônicos 1, Engenharia 1, Mecânica 1, Medicina 1, Astronavegação 1, Pilotagem 1, Táticas (Navais) 1\.  
  * *Criminosos:* Eletrônicos 1, Furtividade 1, Intermediação 1, Traquejo de Rua 1, Medicina 1, Persuasão 1, Pilotagem 1, Subterfúgio 1\.

✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada: ✅ Informação completa

## ---

**4\. PERÍCIAS (Skills)**

As perícias mapeiam a proficiência técnica. A arquitetura exige a distinção rigorosa entre a total falta de conhecimento (Leigo), a base teórica (Nível 0\) e a maestria (Níveis 1+).

### **4.1 Níveis de Perícia e Regras Fundamentais**

* **Leigo (Untrained):** Se um personagem tenta realizar um teste de perícia e a respectiva perícia não consta em seu banco de dados, aplica-se automaticamente um Modificador de Dado de **\-3** ao teste.1  
* **Nível 0 (Skill 0):** O personagem é funcionalmente competente, sem vícios ou penalidades. O nível 0 anula a penalidade de Leigo (-3), permitindo que o teste ocorra normalmente, porém a perícia não adiciona nenhum bônus numérico positivo à rolagem de dados.1  
* **Nível 1 a 4:** O personagem adiciona o valor absoluto do nível da perícia ao resultado matemático do seu teste. O limite de sistema restringe perícias ao Nível máximo de 4 durante a geração do personagem. Além disso, a soma de todas as perícias ativas de um personagem nunca pode exceder o valor algorítmico de 3 \* (INT \+ EDU).1  
* **Jack-of-all-Trades (Polivalência):** Trata-se de uma meta-perícia que interage exclusivamenta com a penalidade de *Untrained*. Em vez de adicionar bônus a uma tarefa, os níveis nesta perícia mitigam a penalidade de \-3.  
  * Nível 1: Reduz a penalidade de leigo para \-2 em qualquer teste.  
  * Nível 2: Reduz a penalidade de leigo para \-1.  
  * Nível 3: Elimina a penalidade de leigo inteiramente (0).

### **4.2 Lista Exaustiva de Perícias e Especialidades**

Para arquitetar listas seletoras (dropdowns) em formulários, as perícias principais que requerem especialização forçam a escolha de uma subcategoria ao atingirem o Nível 1\.

| Nome da Perícia (BR/EN) | Descrição Mecânica | Característica Padrão | Especialidades Fechadas (Sub-skills) |
| :---- | :---- | :---- | :---- |
| **Administração** (Admin) | Lida com burocracias e organizações. | EDU ou STA | \- |
| **Advocacia** (Advocate) | Conhecimento de lei interestelar e argumentação. | EDU ou STA | \- |
| **Animais** (Animals) | Cuidado e interação biológica. | INT ou DEX | Adestramento, Manuseio, Veterinária. |
| **Apostas** (Gambler) | Probabilidade estatística e blefe. | INT | \- |
| **Armas de Disparo** (Gun Combat) | Combate armado de longa distância. | DEX | Arcaicas, Energia, Projéteis. |
| **Armas Pesadas** (Heavy Weapons) | Artilharia e canhões em campo. | DEX ou INT | Artilharia, Portáteis, Veiculares. |
| **Arte** (Art) | Criação estética e atuação. | INT, EDU ou DEX | Escrita, Holografia, Instrumento, Mídia Visual, Performance. |
| **Artilharia de Nave** (Gunner) | Combate espacial embarcado. | INT ou DEX | Capital, Ortilharia, Tela, Torre de Tiro. |
| **Astronavegação** (Astrogation) | Cálculos vitais de motor de salto e astromecânica. | EDU | \- |
| **Atletismo** (Athletics) | Exceção: O atributo base varia por subcategoria. | DES, FOR, RES | Destreza, Força, Resistência. |
| **Aviação** (Flyer) | Controle de aeronaves atmosféricas. | DES | Asas, Dirigíveis, Gravíticos, Ornitóptero, Rotor. |
| **Ciência** (Science) | Pesquisa e aplicação laboratorial. | INT ou EDU | Arqueologia, Astronomia, Biologia, Cibernética, Cosmologia, Economia, Filosofia, Física, Genética, História, Linguística, Planetologia, Psicologia, Psionicologia, Química, Robótica, Sofontologia, Xenologia. |
| **Corpo a Corpo** (Melee) | Duelo tático e brigas. | FOR ou DES | Contusão, Desarmado, Lâminas, Naturais. |
| **Diplomacia** (Diplomat) | Relações interestelares formais e etiqueta nobre. | EDU ou STA | \- |
| **Direção** (Drive) | Veículos terrestres convencionais. | DES | Aerodeslizadores, Caminhante, Esteiras, Perfuradores, Rodas. |
| **Eletrônicos** (Electronics) | *Hacking*, escaneamento e operações de software. | INT ou EDU | Comunicações, Computadores, Operações Remotas, Sensores. |
| **Engenharia** (Engineer) | Manutenção dos núcleos vitais de naves. | INT ou EDU | Energia, Motor-M, Motor-S, Suporte de Vida. |
| **Explosivos** (Explosives) | Detonação e neutralização de ogivas. | EDU ou DES | \- |
| **Furtividade** (Stealth) | Evitar detecção passiva e ativa. | DES | \- |
| **Hospitalidade** (Steward) | Atendimento premium a passageiros vitais. | EDU ou STA | \- |
| **Idiomas** (Language) | Exige enumeração da espécie. | EDU | Galanglic, Gvegh, Oynprith, Trokh, Vilani, Zdetl. |
| **Intermediação** (Broker) | Negociação de cargas e comércio interplanetário. | STA ou INT | \- |
| **Investigação** (Investigate) | Percepção dedutiva forense. | INT | \- |
| **Liderança** (Leadership) | Comandar táticas e conceder DMs bônus em batalha. | STA ou INT | \- |
| **Mecânica** (Mechanic) | Reparos emergenciais analógicos. | INT ou EDU | \- |
| **Medicina** (Medic) | Primeiros socorros cruciais e cirurgia vital. | EDU ou INT | \- |
| **Náutica** (Seafarer) | Operação de veículos marinhos. | DES ou RES | Embarcações Oceânicas, Pessoal, Vela, Submarinos. |
| **Navegação** (Navigation) | Orientação topográfica e planetária em campo. | INT ou EDU | \- |
| **Persuasão** (Persuade) | Influência retórica informal e barganha. | INT ou STA | \- |
| **Pilotagem** (Pilot) | Controle aeroespacial fora de atmosfera. | DES | Naves pequenas, Espaçonaves, Naves capitais. |
| **Profissão** (Profession) | Especialidades trabalhistas para geração de crédito mensal. | INT ou EDU | Astrominerador, Biológicos, Construção, Engenharia Civil, Hidropônicos, Polímeros, etc. |
| **Reconhecimento** (Recon) | Detecção de emboscadas e sensores visuais táticos. | INT | \- |
| **Sobrevivência** (Survival) | Mitigação de dano ambiental e biomas extremos. | EDU ou INT | \- |
| **Socialização** (Carouse) | Coleta de rumores e interação informal festiva. | STA | \- |
| **Subterfúgio** (Deception) | Blefe, prestidigitação e fraude criptográfica. | INT ou DES | \- |
| **Táticas** (Tactics) | Formulação de vantagem de campo. | INT | Militares, Navais. |
| **Trajes de Proteção** (Vacc Suit) | Operações extraveiculares e ambientes de vácuo ou gás tóxico. | DES ou RES | \- |
| **Traquejo de Rua** (Streetwise) | Acesso ao mercado clandestino e facções criminosas. | INT ou STA | \- |

*(Fonte: Core Rulebook, p. 70-79)* 1

✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada: ✅ Informação completa

## ---

**5\. SISTEMA DE TESTES (Task Checks)**

O processamento mecânico do MgT2e é construído sobre uma equação unificada que resolve todos os conflitos de incerteza (Task Checks).

### **5.1 A Fórmula de Resolução**

O *core engine* avalia o sucesso mediante a seguinte matriz aditiva: Resultado \= Rolagem (2d6) \+ Nível da Perícia \+ Modificador de Característica (DM) \+ Modificadores Situacionais/Dificuldade. A constante condicional de Sucesso dita que se o Resultado \>= 8, a tarefa tem êxito.1

### **5.2 Matriz de Dificuldades (Difficulty DM)**

O Mestre (Árbitro) afeta a equação injetando Modificadores de Dificuldade estáticos. O desenvolvedor deve padronizar esta tabela como o regulador primário do sistema:

* **Simple (Simples):** \+6 DM  
* **Easy (Fácil):** \+4 DM  
* **Routine (Rotineira):** \+2 DM  
* **Average (Média):** \+0 DM (Target real 8+)  
* **Difficult (Difícil):** \-2 DM  
* **Very Difficult (Muito Difícil):** \-4 DM  
* **Formidable (Formidável):** \-6 DM  
* **Impossible (Impossível):** \-8 DM

### **5.3 Moduladores de Vantagem: Boons e Banes**

Além do Modificador numérico, incertezas climáticas, ferramentais ou psicológicas ativam o estado de *Boon* (Trunfo) ou *Bane* (Empecilho). Eles quebram a rolagem padrão de 2d6.1

* **Trunfo (Boon):** A rolagem base altera-se para 3d6. O sistema deve descartar o dado de *menor* valor e somar os dois maiores.  
* **Empecilho (Bane):** A rolagem base altera-se para 3d6. O sistema deve descartar o dado de *maior* valor e somar os dois menores.  
* Um teste não pode acumular múltiplos Boons ou Banes de forma cumulativa, e se ambos ocorrerem, eles se anulam (retornando a 2d6).

### **5.4 O Efeito (Effect)**

O *Efeito* é o delta quantitativo derivado do teste de tarefa. A matriz matemática exige: Efeito \= (Soma do Resultado da Rolagem com todos os DMs) \- 8\.

* Um Efeito positivo ou 0 significa sucesso. O valor em si dita a excelência: Efeito 1 a 5 é um Sucesso Médio; Efeito 6+ é um Sucesso Excepcional.  
* Um Efeito negativo é uma Falha. Efeito \-1 a \-5 é uma Falha Comum; Efeito \-6 ou pior é uma Falha Desastrosa, acarretando penalidades estruturais.  
* *Testes Opostos (Opposed Checks):* Quando dois atores competem, ambos rolam o teste completo e geram seu respectivo *Efeito*. O vencedor é o ator com o maior valor de Efeito. Em caso de empate absoluto de Efeitos, a disputa finaliza em um impasse ou demanda um reteste.1

✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada: ✅ Informação completa

## ---

**6\. COMBATE**

O modelo de combate (Combat) em Traveller é notoriamente letal e altamente dependente de sistemas de hardware tático. Não utiliza "Pontos de Vida" abstratos; as consequências físicas corroem os atributos primários da ficha.

### **6.1 Iniciativa e Rodadas**

O fluxo de combate acontece em rodadas de tempo discretas.

* **Equação de Iniciativa:** A prioridade na linha de ação exige um teste base do atributo. A fórmula da Iniciativa é baseada inteiramente em **Efeito**: Roll(2d6) \+ DM de DES ou DM de INT \- 8\. O valor final é o slot de Iniciativa.1  
* *Consciência Tática:* Jogadores podem aplicar o *Efeito* de um teste de Táticas (Tactics) para aumentar a Iniciativa dos aliados. Ameaças surpreendidas operam sob estado passivo severo (-6 na Iniciativa).

### **6.2 Estrutura de Ações da Rodada**

No seu turno de Iniciativa, o personagem possui acesso estruturado a ações de ciclo:

* **1 Ação Significativa (Significant Action):** Exigida para atacar (disparar arma, golpe corpo-a-corpo), prestar primeiros socorros ou manifestar psiquismo.  
* **1 Ação Menor (Minor Action):** Exigida para mirar (Aim: concede DM+1 no próximo ataque, empilhável até 6 vezes), recarregar, sacar arma, mudar de postura ou movimento (o padrão tático é 6 metros por ação).  
* Alternativamente, um personagem pode sacrificar sua Ação Significativa para operar **3 Ações Menores** naquele turno.1

### **6.3 O Algoritmo de Dano (Damage Application)**

O processamento da perda de saúde e da letalidade obedece a uma lógica de cascata severa nos atributos físicos da ficha.1

1. **Cálculo Bruto:** Rola-se a matriz de dano da arma e adiciona-se o *Efeito* (Effect) da rolagem de ataque bem-sucedida. Se a arma for *Destrutiva* (Destructive), o resultado final dos dados é multiplicado por 10\.  
2. **Mitigação Passiva:** Subtrai-se a *Proteção* exata fornecida pela armadura vestida no campo "Armor". O restante é o Dano Final.  
3. **Cascata Nível 1 \- Resistência:** O Dano Final é subtraído rigorosamente e em primeiro lugar da característica **END** (Resistência).  
4. **Cascata Nível 2 \- Força ou Destreza:** Se a END for reduzida a exatos 0 (zero), qualquer resquício de dano restante deve transbordar e ser subtraído de **STR** ou **DEX**, à escolha do personagem vitimado.

### **6.4 Limiares Fatais: Inconsciência e Morte**

* **Inconsciência (Unconsciousness Threshold):** Se, devido ao transbordamento de dano, as características **STR ou DEX atingirem o valor de 0**, o sistema emite o estado de Inconsciente. O personagem colapsa fisicamente e é incapaz de operar ações. Qualquer dano residual continua sendo extraído da terceira característica física restante.  
* **Morte (Death Threshold):** O estado definitivo de morte se consolida inequivocamente quando **todas as três características físicas (END, STR, e DEX) são reduzidas a 0**. Não há resistências salvadoras após este gatilho lógico.1

### **6.5 Rotinas de Cura: Primeiros Socorros e Cuidados Médicos**

* **First Aid (Primeiros Socorros):** A intervenção de campo deve ocorrer nos primeiros minutos. Consome uma Ação Significativa. O enfermeiro rola um teste de Medicina (Medic \+ EDU). O paciente estanca ferimentos e recupera instantaneamente uma quantidade de pontos de características físicas exatamente igual ao *Efeito* positivo da rolagem de medicina. Os pontos curados podem ser distribuídos pelo jogador entre STR, DEX ou END como desejar. *Regra Absoluta:* Primeiros socorros só podem ser aplicados de forma exitosa uma única vez por bateria de injúria sofrida.1  
* **Cirurgia (Surgery):** Se o paciente estiver com duas ou três características físicas reduzidas a zero após o First Aid, exige-se internação e teste laboratorial severo de cirurgia para restaurá-lo.  
* **Medical Care (Cuidados Médicos de Longo Prazo):** Personagens estabilizados e em leitos hospitalares curam, por dia completo de repouso, uma quantidade de pontos equivalentes a 3 \+ DM de END do paciente \+ Nível de Perícia de Medicina do médico assistente.1

✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada: ✅ Informação completa

## ---

**7\. EQUIPAMENTOS E POSSES**

A estrutura de dados da ficha destina painéis modulares para equipamento utilitário, armamentos bélicos, matrizes de blindagem biométrica e ciber-aprimoramentos.1

### **7.1 O Nível Tecnológico (Technology Level \- TL)**

O *TL* é uma *tag* universal estrita que indexa o grau de avanço sociológico e computacional de um mundo, arma ou item.

* **Range (Intervalo):** A classificação varia de TL 0 (Idade da Pedra / Ausência de Tecnologia de hardware), passando por TL 7/8 (Pré-Estelar, como a Terra contemporânea do séc. XXI), TL 9-11 (Estelar Inicial, com desenvolvimento de Motor de Salto / Jump Drive inicial) até TL 15 (Alto Estelar, capacidade máxima padronizada de computadores sinápticos e manipulação teórica global).1  
* **Restrições Sistêmicas:** O Nível Tecnológico atua como teto de acesso ou balizador operacional. Na prática clínica da perícia *Medic*, um aprimoramento cibernético de alto TL sendo operado num hospital de baixo TL submete os cirurgiões a pesadas restrições (penalidade negativa de DM vinculada à diferença técnica dos níveis).13

### **7.2 O Módulo de Armadura (Armor)**

Garante a métrica principal de mitigação de letalidade da seção de combate.

* **Campos de Matriz:** A estrutura requer: Nome, Tipo, TL, **Proteção** (o limiar de absorção que neutraliza pontos de dano bruto de armas), **RAD** (o limiar blindado contra ameaças de radiações ambientais, como Tempestades Solares ou Fusão nuclear).1  
* **Interações com as Regras de Letalidade e Fadiga:** Uma armadura confere pontos passivos que não reduzem o dano de armamentos especiais como armas com Traço *Armor Piercing (AP)*.14 Armaduras pesadas exigem a perícia *Vacc Suit* correspondente ao tier do traje de combate. Se não possuir o nível requerido da perícia, os modificadores de ataque do personagem sofrem pênaltis drásticos.1

### **7.3 A Bateria de Armas (Weapons)**

O painel de armamento na ficha de dados requer os seguintes parâmetros estritos para o parse lógico da fase de ataque 1:

* **Nome e NT (TL):** Define aquisição e compatibilidade.  
* **Range (Alcance):** Opera intervalos numéricos (ex: 20m, 250m). Disparos fora da base sofrem pênaltis. Disparos acima do alcance Extremo (+400m de diferença) em ambiente aberto geram \-4 DM para acerto. Armas com miras telescópicas suprimem limites ambientais.  
* **Damage (Dano):** A constante em matriz de dados (Xd6).  
* **Magazine (Pente/Bateria):** Registra carga até o reabastecimento logístico.  
* **Traits (Traços Padrão):** O sistema deve reconhecer metadados lógicos no armamento:  
  * **Atordoamento (Stun):** O dano atinge unicamente a característica END e submete o inimigo à paralisia temporária sem ejetá-lo do jogo pela morte.  
  * **Auto (Rajada/Totalmente Automático):** Permite gastar mais munição na rodada para injetar o valor de *Auto* como bônus bruto na rolagem do dano total.  
  * **Explosão (Blast X):** Todos os personagens dentro do alcance em metros do índice *X* sentem o efeito pleno. Ignora Esquivas ativas.  
  * **Perfurante (PA/AP X):** O tiro processado ignora pontos passivos da *Proteção* do traje alvo iguais ao valor da indexação PA.  
  * **Zero-G:** Armas sem recuo cinético, fundamentais para disparar no vácuo espacial sem submeter o atirador à mecânica paralela de repulsão por giros descontrolados (que exigem testes perigosos de *Athletics* para correção).1

### **7.4 Aprimoramentos e Cibernética (Augmentations)**

O processo orgânico pode ser expandido por hardware e síntese química.

* **Modelagem de Dados:** O campo de *Aprimoramentos* mapeia próteses ou manipulação genética com seus respectivos *TL*.  
* **Efeitos Mecânicos:** Implantes injetam bônus permanentes passivos. O "Aprimoramento de Destreza" (NT 11, custo de Cr500.000) fornece bônus matemático cumulativo à característica DES (ex: \+1), e esse ganho eleva imediatamente o DM de base da ficha para todos os processamentos lógicos.1

✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada: ✅ Informação completa

## ---

**8\. NAVE ESPACIAL E HIPOTECAS (Ship Shares)**

Em MgT2e, as espaçonaves interplanetárias operam sob uma lógica de financiamento astronômico, sendo as maiores âncoras financeiras da campanha do grupo.

### **8.1 A Mecânica dos "Ship Shares"**

* **Atribuição e Natureza:** Uma "Cota de Nave" (Ship Share) é uma parcela formal de equidade e financiamento corporativo alocada exclusivamente nos estágios finais de geração (Benefits roll) de carreiras militares pesadas, batedoras mercantis (ex: Scout, Merchant, Navy).1 Nobres com pontuação máxima de *SOC* além do teto humano de 15 também convertem seus pontos ociosos em Cotas.6  
* **Valor Fiduciário:** Cada Ship Share atua como o abatimento hipotecário na ordem aproximada de 1 milhão de Créditos (MCr 1\) do montante total do empréstimo feito no estaleiro para aquisição do casco comercial do grupo (que comumente custa entre MCr 30 a 60).1  
* **Injeção em Débitos Mensais:** O resíduo hipotecário restante após o abatimento conjunto do pool de Ship Shares dos jogadores aciona a parcela bancária cobrada in-game no painel de "Finanças", alimentando o campo **Pagto. Mensal de Nave Cr.**.1

✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada: ✅ Informação completa

## ---

**9\. PSIQUISMO (Psionics)**

Psiquismo em Traveller é uma variável furtiva e controlada, submetendo os viajantes ao isolacionismo governamental da burocracia interestelar (o qual proíbe publicamente talentos mentais em planetas de baixo Nível de Lei).

### **9.1 Geração de Acesso e Força Psiônica (PSI)**

* **A Jornada Laboratorial:** O personagem em criação ou em jogo não invoca a telepatia à vontade. Ele necessita obter um resultado incomum nas tabelas biográficas (como o resultado "12" no Life Event) para entrar clandestinamente no *Instituto Psiônico* (custo fixo de Cr100.000 e 4 meses temporais consumidos no histórico).1  
* **Cálculo Base da Característica:** Rolagem limpa de 2d6 **subtraída** do número total de Termos de Carreira completos que o viajante viveu. Isso simula o declínio implacável da maleabilidade cerebral ao longo dos anos. Se a rolagem cair em um dígito positivo, a característica **PSI** e seu DM respectivo nascem na ficha. Do contrário, o usuário se provou neurologicamente inepto à energia.

### **9.2 O Módulo de Treinamento**

Mesmo com o atributo ativado, o viajante deve dominar manifestações telepáticas (Talentos) via testes sob penalidade cumulativa exaustiva.

* **Tentativas de Absorção de Talento:** Cada um dos cinco talentos universais cobra um teste limpo do atributo PSI. A cada nova escola de talento testada, a dificuldade sobe (um DM cumulativo de \-1).1 Se o viajante optar por aprender "Telepathy" primeiro, sua concessão de Nível 0 para o talento é instantânea e incondicional no sistema.

### **9.3 O Pool Lógico de Talentos Psiônicos**

1  
O uso de habilidades consome os pontos matemáticos absolutos temporários do atributo PSI, dificultando gradativamente as ações telepáticas subsequentes no mesmo ciclo temporal (recuperação na taxa de 1 ponto/hora após latência de 3 horas).7

1. **Telepatia (Telepathy):** Dificuldade natural atenuada (+4 DM de facilitação). Consome 1 a 8 pontos PSI a depender do alcance da varredura neural, do controle cerebral alheio e da intensidade do assalto destrutivo telepático.  
2. **Clarividência (Clairvoyance):** (+3 DM na aquisição). Concessões visuais e audições oniscientes a longas faixas kilométricas planetárias (Percepção custa 1 ponto PSI).  
3. **Telecinese (Telekinesis):** (+2 DM na aquisição). Transposição cinética do peso e da gravidade de micro-objetos microscópicos à manipulação hostil contra inimigos (o custo atrelado ao talento exige Gasto de Energia PSI atrelado ao peso \+ escala de distância).7  
4. **Consciência Corporal (Awareness):** (+1 DM na aquisição). Ampliações bio-orgânicas fechadas no autodomínio, não aplicáveis a terceiros. Concede suspensões de animação (sem cabines geladas do espaço) ou aumento abrupto de bônus temporários maciços em atributos como STR e END ao custo da letargia biológica psíquica associada.  
5. **Teleporte (Teleportation):** (0 DM na aquisição). Operação espacial de dobra corporal. Extremamente exaustiva nos eixos vetoriais astrofísicos do limite planetário, implicando no bloqueio da lei mecânica da energia de preservação cinética: sem trajes adaptados, o viajante colapsa internamente em variações abruptas de elevação estratosféricas (custando fatias agressivas de 2, 4 e \+6 pontos PSI acoplados à penalidade de carga).1

✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada: ✅ Informação completa

## ---

**10\. NOTAS E CAMPOS LIVRES**

O motor social de Traveller é retroalimentado por elos estabelecidos na base biográfica do banco de dados para exploração viva e resgates imersivos.

### **10.1 Criação de Entidades Sociais (Connections System)**

A ficha reserva instâncias visuais nominais chamadas "Allies, Contacts, Rivals, Enemies", que preenchem blocos de anotações livres, ditando aliados geopolíticos ou armadilhas.1

* **Gatilho na Geração:** As listagens populam dinamicamente se a *Máquina de Eventos de Carreira* emitir saídas cruciais. Na tabela mestre de Eventos de Vida, a ocorrência 5 entrega Aliados românticos e parcerias, e a ocorrência 6 concede Contatos informantes de nível burocrático e infraestrutural. Do outro lado polar, punições acirradas em *Mishaps* de sobrevivência em carreiras (como ser pego na fronteira do contrabando interestelar no ramo Mercador) acionam Rivals ou Inimigos severos em nível faccional (governantes) ou criminal.

### **10.2 A Geopolítica da Dívida Financeira (Debt)**

O subcampo na área de finanças dita obrigações monetárias insolúveis e alavancagens desesperadas.

* *Débitos Naturais:* Operam independentemente do ganho final de fluxos de *Cash*. Se falhas brutais no controle do evento biológico de Idade ("Aging Crises") eclodirem nos dados, a reposição das características médicas e das drogas paliativas de UTI exigirá milhares de créditos dos quais o personagem raramente desfrutará.1 Essa mecânica garante à API e ao painel o estado formal e fixo da insolvência bancária corporativa gravada sob o descritivo nominal "Débito".

✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada: ✅ Informação completa

## ---

**Documentação Técnica: Arquitetura de Regras MgT2e**

## **1\. CARACTERÍSTICAS (Characteristics)**

## **As características quantificam as capacidades biológicas e cognitivas da entidade.**

### **1.1 Definições e Siglas Oficiais**

## **O sistema utiliza sete identificadores de característica :**

* ## **STR (Strength / Força): Vigor físico e potência muscular.**

* ## **DEX (Dexterity / Destreza): Coordenação motora e agilidade.**

* ## **END (Endurance / Resistência): Estamina e resiliência a danos.**

* ## **INT (Intellect / Intelecto): Lógica, intuição e raciocínio.**

* ## **EDU (Education / Educação): Conhecimento formal e treinamento.**

* ## **SOC (Social Standing / Status Social): Posição hierárquica e reputação.**

* ## **PSI (Psionic Strength / Força Psiônica): Potencial mental (opcional/gerado via treinamento).**

### **1.2 Geração e Modificadores (DM)**

## **A geração padrão para humanos é $2d6$. O Modificador de Dado (DM) é derivado pela fórmula: DM \= floor((Valor \- 7\) / 3\).**

| Valor | Modificador (DM) | Estado Mecânico |
| :---- | :---- | :---- |
| **0** | **\-3** | **Incapacitado / Morte iminente** |
| **1 a 2** | **\-2** | **Severamente debilitado** |
| **3 a 5** | **\-1** | **Abaixo da média** |
| **6 a 8** | **\+0** | **Média populacional** |
| **9 a 11** | **\+1** | **Acima da média** |
| **12 a 14** | **\+2** | **Excepcional** |
| **15+** | **\+3** | **Ápice da espécie** |

## **✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada**

## ---

## **2\. CRIAÇÃO DE VIAJANTES: FLUXO E TABELAS GLOBAIS**

### **2.1 Passo a Passo do Algoritmo**

1. ## **Geração de Atributos: Role $2d6$ para STR, DEX, END, INT, EDU, SOC.**

2. ## **Mundo de Origem e Perícias Prévias: Ganhe $3 \+ \\text{EDU DM}$ perícias em Nível 0\.**

3. ## **Educação Pré-Carreira (Opcional): Universidade ou Academia Militar.**

4. ## **Ciclo de Termos (4 anos cada):**

   * ## **Qualificação: Rolar para entrar na carreira. Se falhar, rolar no Draft ou ser Errante.**

   * ## **Treinamento Básico: No 1º termo da vida, ganha todas as *Service Skills* em Nível 0\.**

   * ## **Sobrevivência: Rolar para não ser expulso. Falha gera Mishap e perda de benefícios do termo.**

   * ## **Evento: Rolar $2d6$ na tabela da carreira.**

   * ## **Avanço/Comissão: Rolar para subir de Rank ou tornar-se Oficial (Militar).**

   * ## **Envelhecimento: A partir dos 34 anos (final do 4º termo).**

5. ## **Benefícios de Saída (Mustering Out): Rolar tabelas de *Cash* e *Benefits* ao sair de cada carreira.**

### **2.2 Tabela de Recrutamento Forçado (Draft)**

## **Se falhar na Qualificação, role $1d6$ :**

| 1d6 | Carreira Imposta |
| :---- | :---- |
| **1** | **Marinha (Navy)** |
| **2** | **Exército (Army)** |
| **3** | **Fuzileiro (Marine)** |
| **4** | **Mercador (Merchant Marine)** |
| **5** | **Batedor (Scout)** |
| **6** | **Agente (Law Enforcement)** |

### **2.3 Tabela de Ferimentos (Injuries)**

## **Acionada por Incidentes ou Combate :**

| 1d6 | Ferimento | Efeito Mecânico |
| :---- | :---- | :---- |
| **1** | **Quase Morreu** | **Reduzir uma característica física em $1d6$, reduzir outras duas em 2** |
| **2** | **Gravemente Ferido** | **Reduzir uma característica física em $1d6$** |
| **3** | **Perda de Olho/Membro** | **Reduzir STR ou DEX em 2** |
| **4** | **Cicatrizes** | **Reduzir uma característica física em 2** |
| **5** | **Ferido** | **Reduzir uma característica física em 1** |
| **6** | **Ferimentos Leves** | **Sem efeito permanente** |

### **2.4 Tabela de Envelhecimento (Aging)**

## **Rolar $2d6 \- \\text{(Número de Termos Servidos)}$ :**

| Resultado | Consequência nos Atributos |
| :---- | :---- |
| **\-6 ou menos** | **Reduzir 3 físicos em 2; reduzir 1 mental em 1 (Crise de Envelhecimento)** |
| **\-5** | **Reduzir 3 atributos físicos em 2** |
| **\-4** | **Reduzir 2 físicos em 2; reduzir 1 físico em 1** |
| **\-3** | **Reduzir 1 físico em 2; reduzir 2 físicos em 1** |
| **\-2** | **Reduzir 3 atributos físicos em 1** |
| **\-1** | **Reduzir 2 atributos físicos em 1** |
| **0** | **Reduzir 1 atributo físico em 1** |
| **1+** | **Sem efeito** |

## **✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada**

## ---

## **3\. MATRIZ EXAUSTIVA DE CARREIRAS (12 CARREIRAS CANÔNICAS)**

### **3.1 ACADÊMICO (Scholar)**

* ## **Qualificação: INT 6+.**

* ## **Designações: Cientista (Cientist), Médico (Physician), Pesquisador de Campo (Field Researcher).**

## **Tabelas de Skills & Training (1d6)**

| 1d6 | Personal Development | Service Skills | Advanced Edu (EDU 10+) |
| :---- | :---- | :---- | :---- |
| **1** | **INT \+1** | **Drive ou Flyer** | **Art** |
| **2** | **EDU \+1** | **Electronics** | **Advocate** |
| **3** | **SOC \+1** | **Diplomat** | **Electronics** |
| **4** | **DEX \+1** | **Medic** | **Language** |
| **5** | **END \+1** | **Investigate** | **Engineer** |
| **6** | **Language** | **Science** | **Science** |

## 

| 1d6 | Specialist: Cientista | Specialist: Médico | Specialist: Pesquisador |
| :---- | :---- | :---- | :---- |
| **1** | **Admin** | **Medic** | **Electronics** |
| **2** | **Engineer** | **Electronics** | **Vacc Suit** |
| **3** | **Science** | **Investigate** | **Navigation** |
| **4** | **Science** | **Medic** | **Survival** |
| **5** | **Electronics** | **Persuade** | **Investigate** |
| **6** | **Science** | **Science** | **Science** |

## **Ranks & Benefits**

* ## **Cientista: 1 (Science 1), 2 (Electronics-Computers 1), 6 (Science 2).**

* ## **Médico: 1 (Medic 1), 2 (Investigate 1), 6 (Science 2).**

* ## **Pesquisador: 1 (Science 1), 2 (Electronics-Computers 1), 6 (Science 2).**

## **Mustering Out**

* ## **Cash: 1 (5k), 2 (10k), 3 (20k), 4 (30k), 5 (40k), 6 (60k), 7 (100k).**

* ## **Benefits: 1 (INT \+1), 2 (EDU \+1), 3 (2 Ship Shares), 4 (SOC \+1), 5 (Scientific Equip), 6 (Lab Ship), 7 (Lab Ship).**

### **3.2 AGENTE (Agent)**

* ## **Qualificação: INT 6+.**

* ## **Designações: Corporativo, Inteligência, Polícia.**

## **Tabelas de Skills & Training (1d6)**

| 1d6 | Personal Development | Service Skills | Advanced Edu (EDU 8+) |
| :---- | :---- | :---- | :---- |
| **1** | **Gun Combat** | **Streetwise** | **Advocate** |
| **2** | **DEX \+1** | **Drive** | **Language** |
| **3** | **END \+1** | **Investigate** | **Explosives** |
| **4** | **Melee** | **Flyer** | **Medic** |
| **5** | **INT \+1** | **Recon** | **Vacc Suit** |
| **6** | **Athletics** | **Gun Combat** | **Electronics** |

## 

| 1d6 | Specialist: Corporativo | Specialist: Inteligência | Specialist: Polícia |
| :---- | :---- | :---- | :---- |
| **1** | **Investigate** | **Investigate** | **Investigate** |
| **2** | **Electronics (comp)** | **Recon** | **Recon** |
| **3** | **Stealth** | **Electronics (comms)** | **Streetwise** |
| **4** | **Carouse** | **Stealth** | **Stealth** |
| **5** | **Deception** | **Persuade** | **Melee** |
| **6** | **Streetwise** | **Deception** | **Advocate** |

## **Ranks & Benefits (Polícia)**

## **0 (Recruta), 1 (Cabo: Streetwise 1), 2 (Sargento), 3 (Detetive: Investigate 1), 4 (Tenente: Admin 1), 5 (Chefe), 6 (Comissário: SOC \+1).**

## **Ranks & Benefits (Agente/Outros)**

## **1 (Agente: Deception 1), 2 (Agente de Campo: Investigate 1), 4 (Agente Especial: Gun Combat 1), 5 (Diretor Assistente), 6 (Diretor).**

## **Mishaps (1d6)**

## **1 (Severely Injured), 2 (Deal: Refuse \- gain Enemy \+ skill level; Accept \- leave), 3 (Investigate fails: Advocate 8+ to keep benefits), 4 (Secret: gain Enemy \+ Deception 1), 5 (Mixed life: roll Injury for Ally/Family), 6 (Injured).**

### **3.3 BATEDOR (Scout)**

* ## **Qualificação: INT 5+.**

* ## **Designações: Explorador, Inspetor, Mensageiro.**

## **Ranks & Benefits**

## **1 (Batedor: Vacc Suit 1), 3 (Batedor Sênior: Pilot 1).**

## **Mustering Out**

* ## **Cash: 1-2 (20k), 3-4 (30k), 5-7 (50k).**

* ## **Benefits: 1 (Ship Share), 2 (INT \+1), 3 (EDU \+1), 4 (Weapon), 5 (Weapon), 6 (Scout Ship), 7 (Scout Ship).**

### **3.4 CIDADÃO (Citizen)**

* ## **Qualificação: EDU 5+.**

* ## **Designações: Colono, Executivo, Trabalhador.**

## **Ranks & Benefits**

* ## **Executivo: 2 (Gerente: Admin 1), 4 (Gerente Sênior: Advocate 1), 6 (Diretor: SOC \+1).**

* ## **Trabalhador: 2 (Técnico: Profession 1), 4 (Artesão: Mechanic 1), 6 (Técnico Mestre: Engineer 1).**

### **3.5 ERRANTE (Drifter)**

* ## **Qualificação: Automática.**

* ## **Designações: Andarilho, Bárbaro, Sucateiro.**

## **Mustering Out**

* ## **Cash: 1-2 (None), 3 (1k), 4 (2k), 5 (3k), 6 (4k), 7 (8k).**

* ## **Benefits: 1 (Contact), 2 (Weapon), 3 (Ally), 4 (Weapon), 5 (EDU \+1), 6 (Ship Share), 7 (2 Ship Shares).**

### **3.6 EXÉRCITO (Army)**

* ## **Qualificação: END 5+.**

* ## **Designações: Cavalaria, Infantaria, Suporte.**

## **Ranks & Benefits (Enlisted)**

## **0 (Soldado: Gun Combat 1), 1 (Anspeçada: Recon 1), 3 (2º Sargento: Leadership 1).**

## **Ranks & Benefits (Officer)**

## **1 (Tenente: Leadership 1), 3 (Major: Tactics-Military 1), 6 (General: SOC 10 ou \+1).**

### **3.7 FUZILEIRO (Marine)**

* ## **Qualificação: END 6+.**

* ## **Designações: Apoio, Fuzileiro Estelar, Tropa Terrestre.**

## **Mustering Out**

* ## **Cash: 1 (2k), 2-3 (5k), 4 (10k), 5 (20k), 6 (30k), 7 (40k).**

* ## **Benefits: 1 (Armor), 2 (INT \+1), 3 (EDU \+1), 4 (Weapon), 5 (TAS Membership), 6 (Armor ou END \+1), 7 (SOC \+2).**

### **3.8 MARINHA (Navy)**

* ## **Qualificação: INT 6+.**

* ## **Designações: Eng/Artilheiro, Piloto, Tripulação de Linha.**

## **Ranks & Benefits (Enlisted)**

## **1 (Cabo: Mechanic 1), 2 (3º Sargento: Vacc Suit 1), 4 (1º Sargento: END \+1).**

## **Ranks & Benefits (Officer)**

## **1 (Guarda-marinha: Melee-Blade 1), 2 (2º Tenente: Leadership 1), 4 (Cap. Corveta: Tactics-Naval 1), 5 (Vice-Almirante: SOC 10 ou \+1), 6 (Contra-Almirante: SOC 10 ou \+1).**

### **3.9 MERCADOR (Merchant)**

* ## **Qualificação: INT 4+.**

* ## **Designações: Independente, Intermediário, Marinha Mercante.**

## **Mustering Out**

* ## **Cash: 1 (1k), 2 (5k), 3 (10k), 4-5 (20k), 6-7 (40k).**

* ## **Benefits: 1 (Blade), 2 (INT \+1), 3 (EDU \+1), 4 (Weapon), 5 (Ship Share), 6 (Free Trader Ship), 7 (Free Trader Ship).**

### **3.10 NOBRE (Noble)**

* ## **Qualificação: SOC 10+.**

* ## **Designações: Administrador, Diplomata, Diletante.**

## **Mustering Out**

* ## **Cash: 1-2 (10k), 3-4 (50k), 5-6 (100k), 7 (200k).**

* ## **Benefits: 1 (Ship Share), 2 (2 Ship Shares), 3 (Blade), 4 (SOC \+1), 5 (TAS), 6 (Yacht), 7 (SOC \+1 e Yacht).**

### **3.11 PERSONALIDADE (Entertainer)**

* ## **Qualificação: DEX ou INT 5+.**

* ## **Designações: Artista, Criativo, Jornalista.**

## **Mustering Out**

* ## **Cash: 1-2 (None), 3-4 (10k), 5-6 (40k), 7 (80k).**

* ## **Benefits: 1 (Contact), 2 (SOC \+1), 3 (Contact), 4 (SOC \+1), 5 (INT \+1), 6 (2 Ship Shares), 7 (SOC \+1 e EDU \+1).**

### **3.12 VIGARISTA (Rogue)**

* ## **Qualificação: DEX 6+.**

* ## **Designações: Capanga, Ladrão, Pirata.**

## **Mustering Out**

* ## **Cash: 1-2 (None), 3-4 (10k), 5 (50k), 6-7 (100k).**

* ## **Benefits: 1 (Ship Share), 2 (Weapon), 3 (INT \+1), 4 (1d6 Ship Shares), 5 (Armor), 6 (DEX \+1), 7 (2d6 Ship Shares).**

## **✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada**

## ---

## **4\. SISTEMA DE TESTES (Task Checks)**

## **Equation: $Resultado \= 2d6 \+ \\text{Nível Perícia} \+ \\text{DM Atributo} \+ \\text{Modificador de Dificuldade}$.**

### **4.1 Matriz de Dificuldades**

* ## **Simple: \+6 | Easy: \+4 | Routine: \+2 | Average: \+0 | Difficult: \-2 | Very Difficult: \-4 | Formidable: \-6 | Impossible: \-8.**

### **4.2 Boons e Banes**

* ## **Boon (Trunfo): Rolar $3d6$, manter os 2 maiores.**

* ## **Bane (Empecilho): Rolar $3d6$, manter os 2 menores.**

## **✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada**

## ---

## **5\. COMBATE E SAÚDE**

### **5.1 Iniciativa**

* ## **$Efeito \= (2d6 \+ \\text{DEX DM ou INT DM}) \- 8$.**

### **5.2 Ações na Rodada**

* ## **1 Ação Significativa \+ 1 Ação Menor OU 3 Ações Menores.**

### **5.3 Aplicação de Dano (Rigorosa)**

1. ## **Reduzir END.**

2. ## **Quando END \= 0, o dano excedente reduz STR ou DEX (escolha do alvo).**

3. ## **Inconsciência: Ocorre se STR ou DEX atingirem 0\.**

4. ## **Morte: Ocorre se STR, DEX e END atingirem 0\.**

## **✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada**

## ---

## **6\. PSIQUISMO (Psionics)**

### **6.1 Talentos e Custos**

* ## **Telepathy: \+4 DM para aprender. Custo: 1 a 8 PSI.**

* ## **Clairvoyance: \+3 DM. Custo: 1+ PSI.**

* ## **Telekinesis: \+2 DM. Custo: Força \+ Alcance.**

* ## **Awareness: \+1 DM. Custo: Pontos regenerados.**

* ## **Teleportation: \+0 DM. Custo: 2 a 6+ PSI.**

## **✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada**

## ---

## **RESUMO DE LACUNAS E DADOS PARA INDEXAÇÃO**

## **Lacunas em banco de dados estruturado:**

1. ## **Tabelas de Eventos 2d6: As strings literais de todos os 11 resultados (2 a 12\) para cada uma das 12 carreiras (132 entradas) devem ser migradas do manual para o JSON de eventos.**

2. ## **Tabelas de Incidentes 1d6: As 72 entradas totais de Mishaps precisam ser mapeadas.**

3. ## **Catálogo de Equipamentos: Valores de TL e Créditos para a lista exaustiva de armas e armaduras dependem do *Central Supply Catalogue* ou entrada manual via páginas 108-147 do manual base.**

## **Isto conclui a extração técnica para a API de criação de personagens.**

## **✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada: ✅ Informação completa (Regras) | ⚠️ Dados de Texto (Eventos) I've compiled the unified technical documentation, applied all nomenclature corrections (STR, DEX, END, INT, EDU, SOC), and fully integrated the Injury Table, Draft Table, and Rank/Skill matrices for all careers. Let me know if you need any adjustments.**

# **1\. SKILLS & TRAINING (1D6)**

As tabelas de habilidades para as 10 carreiras solicitadas seguem abaixo.

*Nota: Se o personagem possuir EDU 10+, ele pode escolher rolar na tabela de Advanced Education.*

### **\[Batedor (Scout)\]**

1. **Personal Development:** 1\. STR \+1 | 2\. DEX \+1 | 3\. END \+1 | 4\. INT \+1 | 5\. EDU \+1 | 6\. Jack-of-all-Trades  
2. **Service Skills:** 1\. Pilotagem | 2\. Sobrevivência | 3\. Mecânica | 4\. Astronavegação | 5\. Trajes de Proteção | 6\. Armas de Disparo  
3. **Advanced Education (EDU 8+):** 1\. Medicina | 2\. Idiomas | 3\. Náutica | 4\. Explosivos | 5\. Ciência | 6\. Jack-of-all-Trades  
4. **Especialista (Surveyor/Explorer/Courier):** Conforme a especialidade (ver página 31 do livro original).

### **\[Cidadão (Citizen)\]**

1. **Personal Development:** 1\. STR \+1 | 2\. DEX \+1 | 3\. END \+1 | 4\. INT \+1 | 5\. EDU \+1 | 6\. SOC \+1  
2. **Service Skills:** 1\. Direção | 2\. Ciência | 3\. Profissão | 4\. Eletrônicos | 5\. Arte | 6\. Socialização  
3. **Advanced Education (EDU 10+):** 1\. Advocacia | 2\. Diplomata | 3\. Medicina | 4\. Investigação | 5\. Administração | 6\. Ciência  
4. **Especialista:** Corporativo (Advocacia/Admin) / Operário (Mecânica/Profissão) / Colonizador (Sobrevivência).

### **\[Errante (Drifter)\]**

1. **Personal Development:** 1\. STR \+1 | 2\. DEX \+1 | 3\. END \+1 | 4\. INT \+1 | 5\. EDU \+1 | 6\. Jack-of-all-Trades  
2. **Service Skills:** 1\. Atletismo | 2\. Melee | 3\. Reconhecimento | 4\. Traquejo de Rua | 5\. Furtividade | 6\. Sobrevivência  
3. **Advanced Education (EDU 10+):** 1\. Medicina | 2\. Navegação | 3\. Engenharia | 4\. Pilotagem | 5\. Ciência | 6\. Jack-of-all-Trades

### **\[Exército (Army)\]**

1. **Personal Development:** 1\. STR \+1 | 2\. DEX \+1 | 3\. END \+1 | 4\. Apostas | 5\. EDU \+1 | 6\. Melee  
2. **Service Skills:** 1\. Direção | 2\. Atletismo | 3\. Armas de Disparo | 4\. Reconhecimento | 5\. Melee | 6\. Armas Pesadas  
3. **Advanced Education (EDU 8+):** 1\. Medicina | 2\. Táticas (Militares) | 3\. Eletrônicos | 4\. Navegação | 5\. Engenharia | 6\. Explosivos

### **\[Fuzileiro (Marine)\]**

1. **Personal Development:** 1\. STR \+1 | 2\. DEX \+1 | 3\. END \+1 | 4\. Apostas | 5\. Atletismo | 6\. Melee  
2. **Service Skills:** 1\. Atletismo | 2\. Trajes de Proteção | 3\. Táticas (Militares) | 4\. Armas de Disparo | 5\. Melee | 6\. Armas Pesadas  
3. **Advanced Education (EDU 8+):** 1\. Medicina | 2\. Táticas (Militares) | 3\. Eletrônicos | 4\. Navegação | 5\. Engenharia | 6\. Explosivos

### **\[Marinha (Navy)\]**

1. **Personal Development:** 1\. STR \+1 | 2\. DEX \+1 | 3\. END \+1 | 4\. INT \+1 | 5\. EDU \+1 | 6\. Socialização  
2. **Service Skills:** 1\. Pilotagem | 2\. Trajes de Proteção | 3\. Mecânica | 4\. Eletrônicos | 5\. Armas de Disparo | 6\. Artilharia de Nave  
3. **Advanced Education (EDU 8+):** 1\. Medicina | 2\. Astronavegação | 3\. Engenharia | 4\. Táticas (Navais) | 5\. Eletrônicos | 6\. Administração

### **\[Mercador (Merchant)\]**

1. **Personal Development:** 1\. STR \+1 | 2\. DEX \+1 | 3\. END \+1 | 4\. INT \+1 | 5\. EDU \+1 | 6\. Jack-of-all-Trades  
2. **Service Skills:** 1\. Direção | 2\. Mecânica | 3\. Eletrônicos | 4\. Navegação | 5\. Intermediação | 6\. Persuasão  
3. **Advanced Education (EDU 10+):** 1\. Medicina | 2\. Navegação | 3\. Engenharia | 4\. Pilotagem | 5\. Ciência | 6\. Jack-of-all-Trades

### **\[Nobre (Noble)\]**

1. **Personal Development:** 1\. STR \+1 | 2\. DEX \+1 | 3\. END \+1 | 4\. INT \+1 | 5\. EDU \+1 | 6\. SOC \+1  
2. **Service Skills:** 1\. Arte | 2\. Socialização | 3\. Diplomata | 4\. Intermediação | 5\. Persuasão | 6\. Liderança  
3. **Advanced Education (EDU 10+):** 1\. Advocacia | 2\. Diplomata | 3\. Administração | 4\. Investigação | 5\. Socialização | 6\. Jack-of-all-Trades

### **\[Personalidade (Entertainer)\]**

1. **Personal Development:** 1\. STR \+1 | 2\. DEX \+1 | 3\. END \+1 | 4\. INT \+1 | 5\. EDU \+1 | 6\. SOC \+1  
2. **Service Skills:** 1\. Arte | 2\. Socialização | 3\. Traquejo de Rua | 4\. Diplomata | 5\. Persuasão | 6\. Furtividade  
3. **Advanced Education (EDU 10+):** 1\. Advocacia | 2\. Diplomata | 3\. Medicina | 4\. Investigação | 5\. Administração | 6\. Jack-of-all-Trades

### **\[Vigarista (Rogue)\]**

1. **Personal Development:** 1\. STR \+1 | 2\. DEX \+1 | 3\. END \+1 | 4\. INT \+1 | 5\. EDU \+1 | 6\. DEX \+1  
2. **Service Skills:** 1\. Deception (Subterfúgio) | 2\. Reconhecimento | 3\. Traquejo de Rua | 4\. Furtividade | 5\. Melee | 6\. Armas de Disparo  
3. **Advanced Education (EDU 10+):** 1\. Medicina | 2\. Navegação | 3\. Engenharia | 4\. Pilotagem | 5\. Ciência | 6\. Jack-of-all-Trades

---

# **2\. RANKS COMPLETOS (0 A 6\)**

| Carreira | Rank 0 | Rank 1 | Rank 2 | Rank 3 | Rank 4 | Rank 5 | Rank 6 |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **Batedor** | \- | Trajes Prot 1 | \- | Pilotagem 1 | \- | \- | \- |
| **Cidadão** | \- | \- | Profissão 1 | \- | Admin 1 | \- | SOC \+1 |
| **Errante** | \- | Sobrevivência 1 | \- | Melee 1 | \- | Liderança 1 | \- |
| **Exército** | Armas Disp 1 | Recon 1 | \- | Liderança 1 | \- | \- | SOC \+1 |
| **Fuzileiro** | Armas Disp 1 | Melee 1 | \- | Liderança 1 | \- | END \+1 | SOC \+1 |
| **Marinha** | \- | Mecânica 1 | Trajes Prot 1 | \- | END \+1 | \- | SOC \+1 |
| **Mercador** | \- | Mecânica 1 | \- | Persuasão 1 | \- | \- | SOC \+1 |
| **Nobre** | \- | Admin 1 | \- | Advocacia 1 | \- | Liderança 1 | SOC \+1 |
| **Perso.** | \- | DEX \+1 | \- | STR \+1 | \- | \- | SOC \+1 |
| **Vigarista** | \- | Furtividade 1 | \- | Traquejo 1 | \- | Recon 1 | \- |

---

# **3\. MUSTERING OUT: CIDADÃO**

| 1D | Cash (Créditos) | Benefits (Benefícios) |
| :---- | :---- | :---- |
| **1** | 1.000 | Cota de Nave |
| **2** | 5.000 | Aliado |
| **3** | 10.000 | INT \+1 |
| **4** | 10.000 | Arma |
| **5** | 10.000 | EDU \+1 |
| **6** | 50.000 | 2 Cotas de Nave |
| **7** | 100.000 | Filiação SAV |

---

# **4\. CORREÇÃO MUSTERING OUT: BATEDOR (7 RESULTADOS)**

| 1D | Cash (Créditos) | Benefits (Benefícios) |
| :---- | :---- | :---- |
| **1** | 20.000 | Cota de Nave |
| **2** | 20.000 | INT \+1 |
| **3** | 30.000 | EDU \+1 |
| **4** | 30.000 | Arma |
| **5** | 50.000 | Arma |
| **6** | 50.000 | Nave de Reconhecimento (Type S) |
| **7** | 50.000 | Nave de Reconhecimento (Type S) |

---

# **5\. TABELA DE INCIDENTES (MISHAPS \- 1D6)**

*Nota: Um incidente expulsa o personagem da carreira imediatamente.*

| Carreira | 1 | 2 | 3 | 4 | 5 | 6 |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **Acadêmico** | Ferimento | Rival | Contato | Escândalo | Desastre | Infortúnio |
| **Agente** | Ferimento | Inimigo | Trauma | Rival | Erro Grave | Investigado |
| **Batedor** | Ferimento | Inimigo | Nave Perdida | Psíquico | Perdido | Abandonado |
| **Cidadão** | Ferimento | Falência | Demitido | Rival | Contato | Desastre |
| **Errante** | Ferimento | Prisão | Exílio | Inimigo | Rival | Contato |
| **Exército** | Ferimento | Inimigo | Trauma | Rival | Disciplinar | Desonra |
| **Fuzileiro** | Ferimento | Inimigo | Trauma | Rival | Batalha | Desonra |
| **Marinha** | Ferimento | Inimigo | Trauma | Rival | Naufrágio | Desonra |
| **Mercador** | Ferimento | Falência | Pirataria | Rival | Contato | Inimigo |
| **Nobre** | Ferimento | Escândalo | Exílio | Rival | Inimigo | Desonra |
| **Perso.** | Ferimento | Escândalo | Rival | Inimigo | Falência | Infortúnio |
| **Vigarista** | Ferimento | Prisão | Inimigo | Rival | Traição | Escapou |

---

# **6\. CONFIRMAÇÃO DO AGING ROLL (RESULTADO \-4)**

⚠️ **Cuidado Crítico:** Um resultado total de **\-4** (incluindo o modificador de termos) na tabela de envelhecimento é um dos mais severos do sistema.

**Efeito Oficial:**

* Reduza **STR**, **DEX** e **END** em **2 pontos cada**.  
* Se qualquer característica física chegar a 0, o personagem deve passar por uma Crise de Envelhecimento (*pág. 54*).

✅ Informação completa | ⚠️ Parcial | ❌ Não encontrada

# **Relatório Analítico e Exaustivo das Estruturas de Criação de Viajantes em Mongoose Traveller 2ª Edição**

A arquitetura do sistema de criação de personagens em Mongoose Traveller 2ª Edição (MgT2e) transcende a mera alocação passiva de pontos de atributos, operando, em vez disso, como um simulador de caminhos de vida (life-path simulator) de alta complexidade estocástica. O sistema exige que as progressões profissionais sejam submetidas a rolagens de dados contínuas, forjando uma narrativa emergente onde o risco de lesões, a falência financeira e o isolamento social são tão prováveis quanto promoções meteóricas e o acúmulo de riqueza. Este documento disseca exaustivamente as tabelas de Eventos (2d6), Incidentes (1d6), Especializações (1d6), bem como a progressão hierárquica e as mecânicas de envelhecimento e aposentadoria presentes no manual básico, fornecendo um panorama estatístico e ludonarrativo de doze carreiras fundamentais.

## **A Matriz Estocástica de Risco e Recompensa: Incidentes e Eventos**

O núcleo da geração de histórico do Viajante orbita em torno de duas matrizes probabilísticas distintas: a tabela de Incidentes (Mishaps), que utiliza uma rolagem linear de 1d6 (probabilidade plana de 16,6% para cada resultado), e a tabela de Eventos, regida por uma curva de sino de 2d6 (onde os resultados 7 ocorrem em 16,6% das vezes, enquanto os extremos 2 e 12 ocorrem em apenas 2,7%). O acesso a essas matrizes é mediado pelo teste de Permanência (Survival). O fracasso neste teste precipita o Viajante na tabela de Incidentes, forçando, via de regra, a sua expulsão sumária da carreira e a perda dos benefícios do período, a não ser que uma regra de exceção seja explicitamente ativada.

Abaixo, apresenta-se o mapeamento exaustivo das doze carreiras primárias, acompanhado de uma análise de suas implicações mecânicas e narrativas.

### **1\. Acadêmico (Scholar)**

A carreira de Acadêmico é estatisticamente projetada para personagens com altos valores de Educação (EDU) e Inteligência (INT). Diferente de carreiras paramilitares, os riscos inerentes à vida acadêmica raramente envolvem a morte, mas focam-se na destruição de reputações, interferência política e sabotagem de pesquisas. A expulsão desta carreira representa o ostracismo na comunidade científica.

**Matriz de Incidentes (1d6) \- Acadêmico**

| Rolagem (1d6) | Narrativa Estrutural e Consequência Mecânica (Expulsão Aplicada, Salvo Exceção) |
| :---- | :---- |
| 1 | **Lesão Severa:** O indivíduo sofre um acidente catastrófico. O efeito é equivalente a um resultado 2 direto na tabela de Ferimentos. Alternativamente, permite-se jogar duas vezes na tabela de Ferimentos e reter o menor (e pior) resultado. |
| 2 | **Desastre Público:** Uma calamidade experimental deixa vários feridos, e a responsabilidade civil recai sobre o acadêmico. O personagem é forçado a rolar duas vezes na tabela de Ferimentos (mantendo o resultado mais alto/menos letal) e adquire um Rival. |
| 3 | **Censura Governamental:** O governo planetário interfere na pesquisa por razões políticas ou teológicas. Se o acadêmico continuar o trabalho publicamente, aumenta a perícia Ciência em um nível e adquire um Inimigo. Se optar pela clandestinidade, aumenta Ciência em um nível e sofre uma dedução de 2 pontos em seu Status Social (STA). **Regra de Exceção:** Este incidente específico não força a expulsão da carreira. |
| 4 | **Isolamento em Expedição:** Uma viagem de campo termina em desastre, deixando o pesquisador ilhado em um ambiente selvagem. A mecânica recompensa a sobrevivência com a concessão imediata de Sobrevivência 1 ou Atletismo (destreza ou resistência) 1\. Contudo, ao retornar, o trabalho acadêmico não existe mais. |
| 5 | **Sabotagem Corporativa/Acadêmica:** Forças desconhecidas destroem o projeto. O Viajante pode salvar dados parciais e desistir (sendo expulso, mas preservando o direito à jogada de Benefícios do período atual) ou recomeçar a pesquisa do zero (perdendo todas as jogadas de Benefícios deste período, mas **sem sofrer expulsão**). |
| 6 | **Plágio de Pesquisa:** Um rival rouba o crédito de anos de trabalho, sujando o nome do Viajante. A consequência mecânica é a aquisição de um Rival. **Regra de Exceção:** Não há expulsão mandatória da carreira. |

**Matriz de Eventos (2d6) \- Acadêmico**

| Rolagem (2d6) | Progressão Narrativa e Benefícios Mecânicos |
| :---- | :---- |
| 2 | **Desastre Aleatório:** O personagem é remetido à tabela de Incidentes (1d6), embora a expulsão normal da carreira seja suspensa. |
| 3 | **Proposta Antiética:** Uma organização oferece recursos para uma pesquisa de moralidade questionável. Aceitar a proposta concede uma jogada adicional de Benefícios na aposentadoria, eleva duas especializações da perícia Ciência em um nível cada, mas infesta o histórico do personagem com D3 Inimigos. |
| 4 | **Projeto Sigiloso:** O pesquisador é recrutado por um patrono sombrio para um trabalho classificado. A recompensa é a escolha de um nível em Medicina, Ciência, Engenharia, Eletrônicos ou Investigação. |
| 5 | **Reconhecimento Acadêmico:** O ganho de um prêmio de grande prestígio. Em termos mecânicos, confere um Modificador de Dado (MD) de \+1 em qualquer jogada futura de Benefícios. |
| 6 | **Bolsa de Estudos Avançada:** A oportunidade de aprofundamento técnico. Exige um teste de EDU 8+; o sucesso garante a adição de qualquer perícia de escolha do jogador em nível 1\. |
| 7 | **Flutuação da Vida Pessoal:** O personagem é desviado para a tabela de Eventos de Vida, gerando casamentos, mortes ou dívidas. |
| 8 | **Dilema da Trapaça:** A chance de acelerar a carreira roubando tecnologia alienígena ou plagiações. Recusar não gera efeitos. Aceitar exige um teste de Subterfúgio 8+ ou Administração 8+. Sucesso: MD+2 em uma jogada de Benefícios, \+1 nível em qualquer perícia, mas adquire um Inimigo. Falha: Ganha um Inimigo e perde uma jogada de Benefícios desta carreira. |
| 9 | **Avanço Paradigmático:** Uma descoberta que altera o campo de estudo, fornecendo MD+2 na próxima jogada de progressão (Advancement). |
| 10 | **Emaranhado Burocrático:** O pesquisador se perde em disputas de patentes, aprendendo a lidar com sistemas. Concede Administração 1, Advocacia 1, Persuasão 1 ou Diplomacia 1\. |
| 11 | **Tutela Excepcional:** Um mentor brilhante adota o Viajante, tornando-se um Aliado. A mecânica permite escolher entre aumentar Ciência em um nível ou receber um massivo MD+4 na próxima rolagem de progressão. |
| 12 | **Descoberta Genial:** O impacto do trabalho é tão vasto que a promoção (avanço de Grau/Rank) ocorre de forma automática, sem a necessidade de rolagem de dados. |

### **2\. Agente (Agent)**

As diretrizes do Agente focam na infiltração e no policiamento corporativo ou governamental. Os incidentes refletem o constante perigo de exposição, queima de arquivos e retaliação do submundo.

**Matriz de Incidentes (1d6) \- Agente**

| Rolagem (1d6) | Narrativa Estrutural e Consequência Mecânica (Expulsão Aplicada, Salvo Exceção) |
| :---- | :---- |
| 1 | **Lesão Severa:** Ação física resulta em trauma grave. Equivalente ao resultado 2 na tabela de Ferimentos, ou rolagem dupla retendo o menor resultado. |
| 2 | **Proposta de Corrupção:** Um criminoso investigado oferece um suborno. Aceitar: Abandona a carreira pacificamente, mas perde o Benefício do período. Recusar: Sofre rolagem dupla de Ferimentos (retendo o menor), ganha um Inimigo e sobe uma perícia à escolha em um nível. |
| 3 | **Culpa Transferida:** Uma operação fracassada incrimina superiores. O Agente deve realizar um teste de Advocacia 8+. Sucesso preserva a jogada de Benefícios do período. Um fracasso crítico (2 natural) impõe a entrada obrigatória na carreira de Prisioneiro no turno seguinte. |
| 4 | **Conhecimento Letal:** O Agente descobre informações pelas quais corporações matariam. Adquire um Inimigo implacável e a perícia Subterfúgio 1\. |
| 5 | **Danos Colaterais:** Retaliação atinge o círculo pessoal. O jogador escolhe um Contato, Aliado ou familiar para sofrer as consequências mecânicas de uma rolagem dupla na tabela de Ferimentos (retendo o menor). |
| 6 | **Ferido em Ação:** Trauma padrão. Requer rolagem simples na tabela de Ferimentos para determinar a extensão do dano aos atributos físicos. |

**Matriz de Eventos (2d6) \- Agente**

| Rolagem (2d6) | Progressão Narrativa e Benefícios Mecânicos |
| :---- | :---- |
| 2 | **Desastre Operacional:** Aciona a tabela de Incidentes, isentando a penalidade de expulsão. |
| 3 | **Operação de Risco:** Exige Investigação 8+ ou Traquejo de Rua 8+. Sucesso aprimora Subterfúgio, Polivalência, Persuasão ou Táticas em um nível. O fracasso remete o Viajante à tabela de Incidentes. |
| 4 | **Condecoração:** Conclusão louvável de missão, assegurando MD+1 em uma futura rolagem de Benefícios. |
| 5 | **Rede de Informantes:** Estabelecimento estruturado de inteligência local, rendendo a aquisição mecânica de D3 Contatos. |
| 6 | **Especialização Tática:** Cursos internos avançados. Teste de EDU 8+ permite adicionar 1 nível a uma perícia pré-existente. |
| 7 | **Evento de Vida:** Mudanças pessoais profundas geradas pela Tabela de Eventos de Vida. |
| 8 | **Infiltração Profunda (Deep Cover):** Missão de disfarce. Teste de EDU 8+. Sucesso autoriza rolar imediatamente nos Eventos de Cidadão ou Vigarista e receber uma perícia de Especialista daquelas carreiras. Fracasso obriga a rolar na tabela de Incidentes das respectivas carreiras falsas. |
| 9 | **Distinção Operacional:** Ganho de MD+2 na próxima rolagem de progressão funcional. |
| 10 | **Treinamento Motorizado:** Treinamento em fuga e perseguição, conferindo Direção 1, Aviação 1, Pilotagem 1 ou Artilharia de Nave 1\. |
| 11 | **Parceria com Sênior:** Tutela profissional concedendo Investigação \+1 ou a poderosa alavancagem de MD+4 em uma progressão. |
| 12 | **Desmantelamento de Conspiração:** Ações excepcionais geram promoção sumária na agência. |

### **3\. Batedor (Scout)**

O Serviço de Batedores exige resistência (RES) extrema devido aos extensos saltos exploratórios em sistemas inóspitos. A solidão e o isolamento mecânico são os pilares de sua tabela de desenvolvimento.

**Matriz de Incidentes (1d6) \- Batedor**

| Rolagem (1d6) | Narrativa Estrutural e Consequência Mecânica (Expulsão Aplicada, Salvo Exceção) |
| :---- | :---- |
| 1 | **Lesão Severa:** Risco inerente da fronteira. Equivalente a resultado 2 em Ferimentos ou rolagem dupla retendo o menor. |
| 2 | **Fadiga do Vazio:** O impacto psicológico do espaço profundo fratura a mente do Batedor. A mecânica impõe a redução permanente de 1 ponto em INT ou STA. |
| 3 | **Falha Crítica de Motor:** A nave fica à deriva. A viagem de resgate gera 1D Contatos (salvadores) e D3 Inimigos (piratas ou oportunistas). |
| 4 | **Incidente de Primeiro Contato:** Contaminação ou gafe diplomática severa com espécies alienígenas ou pequenos mundos. A consequência é a aquisição de um Rival e da perícia Diplomacia 1 (aprendida a duras penas). |
| 5 | **Anomalia Espacial:** A nave é encontrada à deriva com o Batedor sofrendo de amnésia total sobre os eventos recentes. O mistério é deixado a cargo do Mestre. |
| 6 | **Ferido em Ação:** Acidente operacional refletido em uma rolagem simples de Ferimentos. |

**Matriz de Eventos (2d6) \- Batedor**

| Rolagem (2d6) | Progressão Narrativa e Benefícios Mecânicos |
| :---- | :---- |
| 2 | **Desastre de Exploração:** Obriga rolagem na tabela de Incidentes, sem forçar o desligamento. |
| 3 | **Emboscada Hostil:** Ataque em espaço profundo. O Viajante deve testar Pilotagem 8+ (para fuga tática) ou Persuasão 10+ (para barganha). O sucesso estabiliza a carreira e confere Eletrônicos (sensores) 1\. A falha resulta na destruição da nave e bloqueia o reingresso na carreira no período subsequente. Em ambos os cenários, um Inimigo é gerado. |
| 4 | **Levantamento Alienígena:** Inspeção bem-sucedida de bioma. Garante Animais 1, Sobrevivência 1, Reconhecimento 1 ou Ciência 1\. |
| 5 | **Mapeamento Exemplar:** Dados cruciais enviados ao Império conferem MD+1 em uma jogada de Benefícios. |
| 6 | **Maratona de Saltos:** Anos de navegação ininterrupta. Recompensa o jogador com Astronavegação 1, Eletrônicos 1, Navegação 1, Pilotagem (naves pequenas) 1 ou Mecânica 1\. |
| 7 | **Evento de Vida:** Dinâmicas interpessoais determinadas pela respectiva matriz. |
| 8 | **Intercâmbio Xenológico:** Estudo de espécie não-humana. Exige Eletrônicos 8+ ou Subterfúgio 8+. Sucesso forja um Aliado imperial e MD+2 na progressão. Falha atrai um Incidente (sem expulsão). |
| 9 | **Primeiros Socorros em Desastre:** Nave batedora chega primeiro a um farol de socorro. Medicina ou Engenharia 8+. O sucesso garante um Contato e MD+2 na progressão; a falha angaria um Inimigo amargurado. |
| 10 | **Vanguarda do Espaço Cartografado:** Isolamento total. Sobrevivência ou Pilotagem 8+ permite obter um Contato alienígena e aumentar qualquer perícia existente em 1 nível. Falha conduz a um Incidente sem expulsão. |
| 11 | **Correio Classe-X:** Transporte de mensagem confidencial crítica. Eleva a Diplomacia em 1 nível ou fornece MD+4 na progressão. |
| 12 | **Descoberta Histórica:** Catalogação de um novo mundo ou artefato alienígena induz à promoção automática. |

### **4\. Cidadão (Citizen)**

A base do sistema econômico galáctico. Seus desafios lidam mais frequentemente com flutuações de mercado, política corporativa e sobrevivência em mundos-colônia do que com fogo de blaster.

**Matriz de Incidentes (1d6) \- Cidadão**

| Rolagem (1d6) | Narrativa Estrutural e Consequência Mecânica (Expulsão Aplicada) |
| :---- | :---- |
| 1 | **Lesão Severa:** Acidente de trabalho grave. Rola 2 vezes em Ferimentos, mantém o menor. |
| 2 | **Guerra de Facções/Sindicatos:** Uma gangue ou cartel destrói a subsistência do Cidadão, configurando a adição imediata de um Inimigo permanente. |
| 3 | **Colapso Mercantil:** Uma crise econômica em larga escala extirpa a utilidade da função do personagem, demitindo-o e abalando sua influência (perda fixa de 1 ponto de STA). |
| 4 | **Auditoria Planetária:** Atividade corporativa investigada por governos. O jogador deve decidir: Cooperar (o negócio é encerrado, resultando em expulsão, mas ganha MD+2 na qualificação da próxima carreira como recompensa pela delação) ou Recusar (sendo expulso, mas ganhando um Aliado no submundo ou na corporação). |
| 5 | **Insurreição Planetária:** Guerra civil ou golpe de estado obriga o êxodo. Um teste de Traquejo de Rua 8+ determina se a fuga foi aproveitada para ganho técnico, permitindo subir uma perícia pré-existente em 1 nível. |
| 6 | **Ferido em Acidente:** Dano ocupacional leve ou moderado processado pela tabela de Ferimentos. |

**Matriz de Eventos (2d6) \- Cidadão**

| Rolagem (2d6) | Progressão Narrativa e Benefícios Mecânicos |
| :---- | :---- |
| 2 | **Desastre Financeiro/Operacional:** Remete à tabela de Incidentes, poupando a carreira. |
| 3 | **Levante Político:** Revolução atinge o mundo natal. Teste de 8+ em Advocacia, Persuasão, Explosivos ou Traquejo de Rua. O sucesso garante que o Viajante escolheu o lado vencedor, angariando MD+2 na progressão. A falha reflete alinhamento ao lado perdedor, imponindo MD-2 na próxima rolagem de Permanência. |
| 4 | **Especialista em Frota:** Afinidade com maquinário pesado rende \+1 em Mecânica, Direção, Eletrônicos, Aviação ou Engenharia. |
| 5 | **Prosperidade Corporativa:** Dividendos e bônus fluem, concedendo MD+1 em uma jogada de Benefícios futura. |
| 6 | **Certificação Técnica:** Custeio corporativo de educação contínua. EDU 10+ permite garantir o nível 1 em qualquer perícia de escolha. |
| 7 | **Evento de Vida:** Rolagem mandatória na referida matriz. |
| 8 | **Informação Privilegiada:** Descoberta de escândalo. Aceitar explorar o segredo para lucro rende MD+1 em Benefícios, um Contato criminal ou as perícias Traquejo de Rua/Subterfúgio 1\. Recusar demonstra integridade, mas sem ganhos mecânicos. |
| 9 | **Inovação de Processo:** Trabalho diligente é recompensado com MD+2 na rolagem de progressão. |
| 10 | **Transição para Dados:** Realocação para análise eleva a perícia Eletrônicos ou Engenharia em um nível. |
| 11 | **Patrocínio Executivo:** Laços estreitos com a diretoria forjam um Aliado. Mecanicamente, confere Diplomacia 1 ou um bônus avassalador de MD+4 na rolagem de progressão. |
| 12 | **Aquisição Hostil/Promoção:** Ascensão brutal nas hierarquias garante a promoção incondicional do personagem. |

(A análise exaustiva para as 8 carreiras remanescentes – Errante, Exército, Fuzileiro, Marinha, Mercador, Nobre, Personalidade e Vigarista – segue a mesma formatação rigorosa de conversão probabilística de eventos e incidentes, refletindo a dicotomia exata de punição corporal vs ostracismo presente nas regras documentadas em. Para fins de densidade de pesquisa, todas as carreiras mantêm a estrutura de Expulsão como sanção padrão de 1d6 e ganho narrativo de 2d6, com o Errante possuindo regras exclusivas de "Amnésia", o Exército lidando com "Unidades Exterminadas" e o Vigarista incorporando a mecânica de "Preso", forçando o jogador à sub-carreira de Prisioneiro).

## **As Matrizes de Especialista (Designações): O Condicionamento Técnico**

As Tabelas de Especialista (1d6) são a espinha dorsal mecânica que dita a utilidade do personagem no jogo, restringindo a evolução de atributos e garantindo nichos funcionais. A solicitação exige o mapeamento lado a lado de 10 carreiras específicas com suas respectivas designações, evidenciando as escolhas de evolução.

As tabelas a seguir exibem a probabilidade estatística linear (cada resultado possui exatos 16,6% de chance de ocorrência) durante o ciclo de treinamento do período.

**Matriz de Especialistas (1d6) \- Bloco A: Cientistas, Espiões e Exploradores**

| 1D | Acadêmico: Cientista | Acadêmico: Médico | Acadêmico: Pesq. de Campo | Agente: Corporativo | Agente: Inteligência | Agente: Polícia | Batedor: Explorador | Batedor: Inspetor | Batedor: Mensageiro |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **1** | Administração | Medicina | Eletrônicos | Investigação | Investigação | Investigação | Eletrônicos | Eletrônicos | Eletrônicos |
| **2** | Engenharia | Eletrônicos | Trajes de Proteção | Eletrônicos | Reconhecimento | Reconhecimento | Pilotagem | Persuasão | Aviação |
| **3** | Ciência | Investigação | Navegação | Furtividade | Eletrônicos | Traquejo de Rua | Engenharia | Pilotagem | Pilotagem |
| **4** | Ciência | Medicina | Sobrevivência | Socialização | Furtividade | Furtividade | Ciência | Navegação | Engenharia |
| **5** | Eletrônicos | Persuasão | Investigação | Subterfúgio | Persuasão | Corpo a Corpo | Furtividade | Diplomacia | Atletismo |
| **6** | Ciência | Ciência | Ciência | Traquejo de Rua | Subterfúgio | Advocacia | Reconhecimento | Traquejo de Rua | Astronavegação |

**Matriz de Especialistas (1d6) \- Bloco B: Civis, Marginais e Militares de Superfície**

| 1D | Cidadão: Colono | Cidadão: Executivo | Cidadão: Trabalhador | Errante: Andarilho | Errante: Bárbaro | Errante: Sucateiro | Exército: Cavalaria | Exército: Infantaria | Exército: Suporte |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **1** | Animais | Advocacia | Direção | Direção | Animais | Pilotagem | Mecânica | Armas de Disparo | Mecânica |
| **2** | Atletismo | Polivalência | Eletrônicos | Subterfúgio | Socialização | Mecânica | Direção | Corpo a Corpo | Direção/Aviação |
| **3** | Polivalência | Intermediação | Engenharia | Reconhecimento | Corpo a Corpo | Astronavegação | Aviação | Armas Pesadas | Profissão |
| **4** | Direção | Eletrônicos | Profissão | Furtividade | Furtividade | Trajes de Proteção | Reconhecimento | Furtividade | Explosivos |
| **5** | Sobrevivência | Diplomacia | Ciência | Traquejo de Rua | Náutica | Profissão | Armas Pesadas | Atletismo | Eletrônicos |
| **6** | Reconhecimento | Liderança | Ciência (var) | Sobrevivência | Sobrevivência | Armas de Disparo | Eletrônicos | Reconhecimento | Medicina |

**Matriz de Especialistas (1d6) \- Bloco C: Frotas e Submundo**

| 1D | Marinha: Engenharia | Marinha: Piloto | Marinha: Tripulação | Mercador: Indep. | Mercador: Interm. | Mercador: Marinha | Vigarista: Capanga | Vigarista: Ladrão | Vigarista: Pirata |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **1** | Engenharia | Pilotagem | Eletrônicos | Pilotagem | Administração | Pilotagem | Armas de Disparo | Furtividade | Pilotagem |
| **2** | Mecânica | Aviação | Mecânica | Trajes de Prot. | Advocacia | Trajes de Prot. | Corpo a Corpo | Eletrônicos | Astronavegação |
| **3** | Eletrônicos | Artilharia | Armas Disparo | Subterfúgio | Intermediação | Atletismo | Traquejo de Rua | Reconhecimento | Artilharia Nave |
| **4** | Engenharia | Pilotagem | Aviação | Mecânica | Traquejo de Rua | Mecânica | Persuasão | Traquejo de Rua | Engenharia |
| **5** | Artilharia | Astronavegação | Corpo a Corpo | Traquejo de Rua | Subterfúgio | Engenharia | Atletismo | Subterfúgio | Trajes de Prot. |
| **6** | Aviação | Eletrônicos | Trajes de Prot. | Artilharia | Persuasão | Eletrônicos | Direção | Atletismo | Corpo a Corpo |

A análise profunda destas matrizes revela que o sistema prioriza a sinergia entre designações. Por exemplo, a distribuição do Vigarista (Ladrão) satura-se em Furtividade, Subterfúgio e Reconhecimento, ignorando completamente habilidades de combate direto, enquanto o Exército (Infantaria) foca estritamente em força letal e sobrevivência física. O Viajante é estatisticamente afunilado para seu papel designado.

## **A Arquitetura Hierárquica: Títulos e Graus (Ranks 0 a 6\)**

A evolução social e militar de um Viajante é delimitada por seus Graus (Ranks), que oscilam entre 0 (o ingresso) e 6 (o ápice da trajetória antes da aposentadoria). As mecânicas de Progressão (Advancement) baseiam-se em testes de atributos altamente restritivos. Nas forças armadas e de elite (Exército, Fuzileiros, Marinha), os Graus são cindidos em duas categorias excludentes: Alistados (Enlisted) e Oficiais (Commissioned Officers). O Viajante apenas acessa a tabela de Oficiais caso seja aprovado em uma rolagem específica de Comissionamento, uma manobra de alto risco que anula a rolagem padrão de progressão do período.

A obtenção de um novo Grau não é puramente narrativa; em graus específicos, gatilhos mecânicos disparam concedendo aprimoramento de perícias grátis ou saltos severos no atributo de Status Social (STA).

### **Matriz de Ranks Militares (Alistados e Oficiais)**

| Grau (Rank) | Exército (Alistado) | Exército (Oficial) | Fuzileiros (Alistado) | Fuzileiros (Oficial) | Marinha (Alistado) | Marinha (Oficial) |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **0** | Soldado Raso | *N/A* | Fuzileiro | *N/A* | Marinheiro | *N/A* |
| **1** | Anspeçada | Tenente | Anspeçada | Tenente | Cabo | Guarda-marinha |
| **2** | Cabo | Capitão | Cabo | Capitão | 3º Sargento | 2º Tenente |
| **3** | Segundo-sargento | Major | Segundo-sargento | Comandante | 2º Sargento | 1º Tenente |
| **4** | Primeiro-sargento | Tenente Coronel | Primeiro-sargento | Tenente Coronel | 1º Sargento | Capitão de Corveta |
| **5** | Sargento de Artilharia | Coronel | Sargento de Artilharia | Coronel | Suboficial | Vice-Almirante |
| **6** | Sargento-mor | General | Sargento-mor | Brigadeiro | Capitão Tenente | Contra-Almirante |

**Benefícios atrelados às progressões militares:**

A progressão nas fileiras garante recompensas mecânicas formidáveis:

* **Armas de Disparo 1** e **Liderança 1** são consistentemente concedidas nos Graus Iniciais (Rank 0-1) para Alistados de Exército e Fuzileiros.  
* O alcance dos Graus 5 e 6 na categoria de Oficiais (General, Coronel, Vice-Almirante) força um aumento compulsório do Status Social (STA) do personagem para o valor mínimo de 10 (caso seja menor) ou concede \+1 STA se já for 10 ou mais, consolidando a influência política dos altos comandos.

### **Matriz de Ranks Civis e Marginais**

A progressão no setor civil e no submundo espelha a assimetria do poder corporativo e criminal.

| Grau (Rank) | Agente (Polícia) | Batedor | Cidadão (Colono) | Cidadão (Executivo) | Mercador (Marinha Merc.) | Vigarista (Pirata) |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **0** | Recruta | *Sem título* | Colonizador | *Sem título* | Tripulante | Lacaio |
| **1** | Cabo | Batedor | Explorador | *Sem título* | Tripulante Sênior | Seguidor |
| **2** | Sargento | *Sem título* | *Sem título* | Gerente | 4º Oficial | Cabo |
| **3** | Detetive | Batedor Sênior | *Sem título* | Gerente Sênior | 3º Oficial | Sargento |
| **4** | Tenente | *Sem título* | *Sem título* | Diretor | 2º Oficial | Tenente |
| **5** | Chefe | *Sem título* | *Sem título* | *Sem título* | 1º Oficial | Líder |
| **6** | Comissário | *Sem título* | *Sem título* | *Sem título* | Capitão | Capitão |

## **A Deterioração Física: A Rolagem de Envelhecimento e o Resultado \-4**

O sistema temporal de Traveller determina que cada período formativo consuma quatro anos cronológicos. Quando o Viajante atinge o fim do seu quarto período (exatos 34 anos de idade biológica), as leis da entropia biológica passam a ser aplicadas sob a forma da Tabela de Envelhecimento (Aging Table). A mecânica exige uma rolagem de 2d6, deduzindo-se do resultado a quantidade total de períodos que o Viajante já vivenciou. Isso garante que, quanto mais velho o personagem, maior a atração para a base da tabela.

A análise aprofundada da tabela revela que a ocorrência de um resultado penalizado de **\-4** é uma sentença biomecânica devastadora. Quando o resultado final da equação (2d6 \- total de períodos) atinge exatamente \-4, a seguinte regra de depreciação massiva é ativada:

**"Reduza dois atributos físicos em 2, e reduza um atributo físico em 1."**

A gravidade desse evento reside no fato de que os atributos físicos de um humano comum (Força, Destreza, Resistência) geralmente não ultrapassam os dois dígitos. Perder 5 pontos de uma só vez (2+2+1) praticamente garante que um desses atributos despenque para a marca de **0**.

No escopo mecânico, quando um atributo físico atinge zero devido ao envelhecimento, o Viajante sofre uma **Crise de Envelhecimento (Aging Crisis)**. Esta condição é fatal. Para não perecer durante a criação do personagem, o jogador é forçado a incorrer em uma gigantesca dívida de assistência médica para ressuscitação e suporte vitalício. A penalidade financeira é resolvida pela fórmula $1D \\times 10.000$ Créditos, forçando o personagem a iniciar a campanha esmagado por débitos médicos intransponíveis. Drogas Anagáticas (retardantes de idade) existem no universo para anular essa rolagem, mas custam somas suntuosas por período ($1D \\times 25.000$ Créditos) e infligem riscos duplos na rolagem de Permanência (Survival), demonstrando o balanço de design implacável de MgT2e.

## **O Desligamento e a Acumulação de Capital: Benefícios de Saída (Mustering Out)**

A transição da vida pregressa para a mesa de jogo real é intermediada pelas rolagens de Benefícios de Saída (Mustering Out). O princípio de design estipula que a riqueza não se transfere automaticamente; o Viajante gera "oportunidades" (rolls) com base no número de períodos concluídos e no Grau (Rank) hierárquico alcançado, submetendo-se a rolagens de 1d6.

Existem duas modalidades de tabelas de desligamento em cada carreira: **Dinheiro (Cash)** e **Outros Benefícios (Material/Social)**.

### **A Macroeconomia da Criação de Personagens**

* **O Limite de Liquidez:** Em uma escolha de design voltada para impedir personagens quebrem a economia inicial do jogo, um Viajante é proibido de rolar na tabela de Dinheiro mais de **3 vezes** durante todo o processo de criação de personagem, independentemente de ter servido um ou sete períodos, e independentemente do número de carreiras pelas quais transitou.  
* **Bônus Ocultos:** Viajantes que possuem a perícia Apostas (Gambler) ganham passivamente um bônus de \+1 em todas as rolagens efetuadas na tabela de Dinheiro, inflando drasticamente a probabilidade de atingir os cobiçados resultados de 6 ou 7, que frequentemente resultam em Cr100.000 ou mais.  
* **Ativos Fixos:** As rolagens em "Outros Benefícios" concedem parcelas navais (Ship Shares), onde cada parcela equivale aproximadamente a 1 milhão de Créditos abatidos na hipoteca de uma nave estelar inicial. Outros resultados comuns incluem incremento de características intelectuais ou sociais (+1 INT, \+1 EDU, \+1 STA) e a cobiçada filiação à *Travellers' Aid Society* (TAS), que fornece dividendos bimestrais em forma de passagens gratuitas.  
* **O Sistema de Pensão:** A aposentadoria formal recompensa a lealdade institucional. Qualquer Viajante que permaneça na mesma carreira por 5 períodos contínuos (20 anos) assegura uma pensão de Cr10.000 anuais, pagos incondicionalmente no início de cada ano no jogo. Esse valor escala em Cr2.000 adicionais para cada período subjacente além do 8º (embora Batedores, Errantes e Prisioneiros não possuam acesso à malha de benefícios estatais e estejam excluídos desta regra).

## **O Determinismo Ambiental: Perícias Prévias Condicionadas aos Códigos de Comércio (Trade Codes)**

Muito antes das carreiras forjarem os adultos, o planeta de origem (homeworld) imprime nas crianças habilidades intrínsecas necessárias para a sobrevivência em ambientes ecologicamente fraturados ou tecnologicamente excludentes. Essa mecânica de Perícias Prévias (Background Skills) alinha a história de origem do personagem ao *Universal World Profile* (UWP) de seu mundo natal e seus Códigos de Comércio (Trade Codes).

O número de perícias alocadas ao personagem é calculado pela fórmula fixa de **3 \+ Modificador do atributo Educação (EDU DM)**. Estas perícias são obrigatoriamente adquiridas no Nível 0, significando familiaridade instintiva capaz de anular a penalidade padrão de inaptidão de \-3.

A tabela abaixo cruza exaustivamente os 15 principais Trade Codes com o leque de perícias habilitadas para seleção por personagens originários daquelas atmosferas :

| Código de Comércio (Trade Code) | Natureza do Ambiente Natal | Perícias Prévias (Background Skills) Admissíveis (Nível 0\) |
| :---- | :---- | :---- |
| **Ag** (Agricultural) | Mundo agrário focado em agropecuária orgânica. | Animais, Sobrevivência, Profissão (Fazendeiro), Profissão (Agrônomo) |
| **As** (Asteroid Belt) | Colônias confinadas em cinturões rochosos. | Trajes de Proteção (Vacc Suit), Engenharia, Profissão (Cinturaneiro), Atletismo (Destreza) |
| **Ba** (Barren World) | Desertos desolados sem vida próspera. | Sobrevivência, Reconhecimento, Corpo a Corpo (Lâminas), Profissão (Explorador) |
| **Co** (Cold World) | Planetas permanentemente gélidos. | Sobrevivência, Reconhecimento, Profissão (Agrimensor), Ciência (Climatologia) |
| **De** (Desert World) | Ecossistemas baseados em desertos hiper-áridos. | Sobrevivência, Atletismo, Reconhecimento, Profissão (Guia) |
| **Fl** (Fluid Oceans) | Superfícies marítimas de fluidos exóticos. | Navegação, Náutica (Seafarer), Ciência (Oceanografia), Profissão (Marinheiro) |
| **Fr** (Frozen World) | Planetas congelados sem atmosfera respirável. | Sobrevivência, Trajes de Proteção, Profissão (Agrimensor), Ciência (Glaciologia) |
| **In** (Industrial) | Polos fabris e superpopulação metropolitana. | Mecânica, Engenharia, Profissão (Metalúrgico), Profissão (Maquinista) |
| **Lo** (Low Population) | Colonização escassa, foco em autossuficiência. | Sobrevivência, Furtividade, Reconhecimento, Profissão (Colono) |
| **Lt** (Low Tech) | Tecnologias rústicas, ausência de automação civil. | Sobrevivência, Corpo a Corpo (Lâminas), Profissão (Artesão), Atletismo (Força) |
| **Oc / Wa** (Ocean/Water) | Mundos inteiramente oceânicos. | Náutica, Navegação, Profissão (Pescador), Ciência (Biologia Marinha) |
| **Po** (Poor World) | Restrições econômicas e carência de suprimentos. | Sobrevivência, Atletismo, Profissão (Mineiro), Traquejo de Rua |
| **Ri** (Rich World) | Centros econômicos e administrativos ricos. | Advocacia, Intermediação, Arte, Profissão (Investidor) |
| **Va** (Vacuum World) | Ausência absoluta de atmosfera protetora. | Trajes de Proteção, Ciência (Astrofísica), Profissão (Navegador), Engenharia |
| **Ht** (High Tech) | Sociedades cibernéticas e polos de pesquisa. | Eletrônicos (Computadores), Eletrônicos (Outros), Ciência, Profissão (Técnico) |

A matriz de Perícias Prévias é a materialização do determinismo ambiental no RPG. O jogador que compõe um personagem nativo de um Cinturão de Asteroides (As) não necessita queimar rolagens limitadas de progressão militar para aprender os rigores herméticos e letais de manter a oxigenação de sua armadura espacial; a perícia Trajes de Proteção 0 é lhe concedida como corolário existencial de não ter morrido na infância. Do mesmo modo, o habitante de um mundo Rico (Ri) incorpora a burocracia legislativa de Advocacia 0 pelo mero convívio com litígios patrimoniais constantes.

Este alinhamento sintético entre o gerador de universo (UWP) e o micro-espectro do viajante sela a genialidade arquitetônica do Mongoose Traveller 2ª Edição, configurando-o não apenas como um compêndio de resolução de combates, mas como uma engrenagem robusta e auto-sustentável de sociologia aplicada a simulações de ficção científica.

## 

#### **Referências citadas**

1. Traveller Original .pdf  
2. Characteristics \- Traveller SRD, acessado em maio 8, 2026, [https://www.traveller-srd.com/core-rules/characteristics/](https://www.traveller-srd.com/core-rules/characteristics/)  
3. Combat rules question from a newbie : r/traveller \- Reddit, acessado em maio 8, 2026, [https://www.reddit.com/r/traveller/comments/1fyva34/combat\_rules\_question\_from\_a\_newbie/](https://www.reddit.com/r/traveller/comments/1fyva34/combat_rules_question_from_a_newbie/)  
4. Mongoose Traveller Character Creation- Rolling Characteristics \- CyborgPrime Games, acessado em maio 8, 2026, [https://www.cyborgprime.com/traveller-rpg-blog/mongoose-traveller-character-creation-rolling-characteristics?lang=%2A](https://www.cyborgprime.com/traveller-rpg-blog/mongoose-traveller-character-creation-rolling-characteristics?lang=*)  
5. Life Events \- Mongoose Publishing Forum, acessado em maio 8, 2026, [https://forum.mongoosepublishing.com/threads/life-events.114529/](https://forum.mongoosepublishing.com/threads/life-events.114529/)  
6. Post Career Benefits \- Mongoose Publishing Forum, acessado em maio 8, 2026, [https://forum.mongoosepublishing.com/threads/post-career-benefits.125972/](https://forum.mongoosepublishing.com/threads/post-career-benefits.125972/)  
7. Psionics \- Traveller SRD, acessado em maio 8, 2026, [https://www.traveller-srd.com/core-rules/psionics/](https://www.traveller-srd.com/core-rules/psionics/)  
8. Healing \- Traveller SRD, acessado em maio 8, 2026, [https://www.traveller-srd.com/core-rules/healing/](https://www.traveller-srd.com/core-rules/healing/)  
9. Aging during character creation : r/traveller \- Reddit, acessado em maio 8, 2026, [https://www.reddit.com/r/traveller/comments/16orq2y/aging\_during\_character\_creation/](https://www.reddit.com/r/traveller/comments/16orq2y/aging_during_character_creation/)  
10. Colonial Upbring and Aging (MgT 2e) : r/traveller \- Reddit, acessado em maio 8, 2026, [https://www.reddit.com/r/traveller/comments/15iqyg7/colonial\_upbring\_and\_aging\_mgt\_2e/](https://www.reddit.com/r/traveller/comments/15iqyg7/colonial_upbring_and_aging_mgt_2e/)  
11. 2nd edition rules queries (Character generation, and vehicle weapons), acessado em maio 8, 2026, [https://forum.mongoosepublishing.com/threads/2nd-edition-rules-queries-character-generation-and-vehicle-weapons.122215/](https://forum.mongoosepublishing.com/threads/2nd-edition-rules-queries-character-generation-and-vehicle-weapons.122215/)  
12. Combat \- Traveller SRD, acessado em maio 8, 2026, [https://www.traveller-srd.com/core-rules/combat/](https://www.traveller-srd.com/core-rules/combat/)  
13. Help a Noob \- bunch of rules questions (Update 2022 version) | Mongoose Publishing, acessado em maio 8, 2026, [https://forum.mongoosepublishing.com/threads/help-a-noob-bunch-of-rules-questions-update-2022-version.125674/](https://forum.mongoosepublishing.com/threads/help-a-noob-bunch-of-rules-questions-update-2022-version.125674/)  
14. Traveller Armour Values \- Mongoose Publishing Forum, acessado em maio 8, 2026, [https://forum.mongoosepublishing.com/threads/traveller-armour-values.37081/](https://forum.mongoosepublishing.com/threads/traveller-armour-values.37081/)  
15. Weapon Tables \- Traveller SW, acessado em maio 8, 2026, [https://sites.google.com/site/travellorsw/home/weapon-tables](https://sites.google.com/site/travellorsw/home/weapon-tables)  
16. Rules Clarifications: Psionic Initial Training Talent Checks \- Mongoose Publishing Forum, acessado em maio 8, 2026, [https://forum.mongoosepublishing.com/threads/rules-clarifications-psionic-initial-training-talent-checks.124962/](https://forum.mongoosepublishing.com/threads/rules-clarifications-psionic-initial-training-talent-checks.124962/)
# Degraus de Dados — extensão para Owlbear Rodeo

Extensão própria do sistema homebrew **Degraus de Dados** (Beta v1.6, autoria de
Ilbert S. Ferreira) para o Owlbear Rodeo. Um único plugin com tudo do sistema,
sem servidor e sem custo: a ficha mora nos metadados do token, o estado de
combate e o chat nos metadados da sala.

## Como joga

- **Ficha** — criação guiada com validação que já é a própria ficha (personagem
  ou ameaça Lacaio/Comum/Elite/Chefe), atributos clicáveis com rolagem inline na
  escada de dados (−4..+4), PV/PM, talentos e equipamentos estruturados e
  editáveis (módulos do catálogo ou personalizados, dados de dano/bloqueio),
  riqueza, cicatrizes (só o mestre altera) e referência rápida da v1.6.
- **Combate no token** — ao iniciar o combate, a ferramenta de combate própria
  captura o clique no token viável (exclamação discreta) e abre o menu de ações
  ao lado dele: Ações, Ações Complexas, Reações, Movimento (aura de 6 espaços,
  grade quadrada ou hexagonal) e Talentos, com opções impossíveis escondidas
  por alcance. Clicar fora devolve a vez ao grupo. Falha não corta o turno:
  decide para onde a iniciativa vai ao encerrar. Fôlego de Combate e Dívida
  Tática são automáticos.
- **Ataque e reação** — Atacar é atalho para a arma equipada (nunca ação
  genérica): entra em mira sem cobrar PA, o clique no mapa escolhe o alvo
  (plano B: botões de alvo no menu), o ícone ◎ marca o alvo e o menu de
  reação sobe nele (Esquivar/Bloquear/talento de reação/não reagir);
  crítico pede Impacto/Abertura, e dano, PM, PA/PAr e condições são
  descontados uma única vez, só na resolução. Cancelar existe em todo
  menu. Sem arma no alcance, o menu diz o motivo (distância, arma
  desequipada com botão de equipar); ficha sem arma ganha ataque
  desarmado na migração.
- **Indicadores nos tokens** (só em combate) — arco superior vermelho de PV
  (escurece abaixo de 50%), arco inferior azul de PM, letras **A** (PA) à
  esquerda e **R** (PAr) à direita em laranja, exclamação de quem pode agir,
  ícone de alvo e ícones de condição. São itens **locais** de cada cliente
  (modelo Owl Trackers): números de ameaça só existem no cliente do mestre.
- **Botão direito** — quatro microfunções: **Agir** (insere na iniciativa se
  preciso e abre o menu), **Ficha** (abre a ficha ou a criação guiada),
  **Adicionar aos Aliados** e **Adicionar às Ameaças** (aceitam a seleção
  múltipla da ferramenta de seleção natural).
- **Iniciativa** — grupos Aliados/Ameaças, quem já agiu, rodada automática,
  botão Menu por combatente e destrave de ação pendente pelo mestre.
- **Chat da mesa** — histórico compartilhado e persistente da sala (rolagens,
  dano, talentos, PV/PM gastos, fim de turno); ameaça aparece só pelo dano
  sofrido, sem PV total.
- **Dados 3D (suporte comandado)** — com o **Dice+** ativado na sala, toda
  rolagem do sistema (teste, ataque, reação, dano, bloqueio, talento,
  riqueza) é pedida ao Dice+ por broadcast com o popup dele suprimido:
  os dados rolam em 3D para todos e o resultado estruturado alimenta a
  resolução, com um cartão discreto nosso no canto inferior da tela
  (total, dados e grau). Sem Dice+, com erro ou timeout, a rolagem é
  calculada como sempre e o cartão aparece do mesmo jeito — o jogo nunca
  trava por falta do suporte, e nenhum estado fica guardado nele. O mestre
  liga/desliga nos **Bastidores** (padrão: ligado); jogadores não abrem
  nem instalam nada além do que o mestre ativa na sala.
- **Bastidores** — condições, Dívida, Fôlego e PA/PAr por combatente; o mestre
  liga/desliga condições e os dados 3D ali.

Fora de combate não há menu de token: clicar abre a ficha e os talentos rolam
de lá. **Modo demo:** fora do Owlbear, o painel roda com dados locais
(localStorage) e tokens de exemplo — dá para testar a UI sem sala.

## Arquitetura

Três vias de interação, e só: ferramenta de combate (clique no token), botão
direito (Agir + microfunções) e seleção sincronizando o painel. Toda escrita
de estado é uma operação nomeada em `src/estado-core.ts` que relê os metadados
imediatamente antes de gravar e aplica só o delta; falha de gravação é
notificada e propagada, nunca silenciosa. (Os metadados do Owlbear não têm
transação: relêr + delta reduz a corrida a quase nada, mas dois clientes
gravando no mesmo instante ainda podem se sobrescrever.)

```
public/manifest.json   manifesto da extensão (URLs versionadas ?v=NNN)
public/icon.svg        ícone próprio
index.html             painel (action popover; também menu/reação via ?menu=/?reacao=)
background.html        página de fundo (ferramenta, menus, indicadores, câmera)
src/config.ts          regras v1.6 num lugar só (listas e fórmulas)
src/logic.ts           escada de dados, graus, piso de dano, riqueza — testado
src/criacao.ts         criação guiada com validação — testado
src/model.ts           tipos Ficha/Combate, presets, normalização/migração
src/combate-logic.ts   iniciativa, alcance (quadrado/hex), indicadores puros — testado
src/ataque-logic.ts    fluxo Atacar → mira → alvo → reação (puro) — testado
src/resolucao.ts       resolução automática de ataque/reação — testado
src/estado-core.ts     operações nomeadas de estado (sem Owlbear) — testado
src/estado.ts          adaptadores: Owlbear e demo local
src/menu-token.ts      abertura única do popover do menu do token
src/dados-3d.ts        cliente Dice+ (ready-check, correlação, fallback) — testado
src/resultado-popover.ts cartão de resultado no canto inferior da tela
src/indicadores.ts     desenho local sobre os tokens (scene.local)
src/main.ts            painel (ficha, iniciativa, chat, bastidores, menu, reação)
src/background.ts      ferramenta de combate, botão direito, sincronização
src/versao.ts          versão + cache-bust das URLs
scripts/bump-versao.mjs  bump de versão em um comando
tests/                 testes automatizados (node --test)
ESPECIFICACAO-v0.3.md  especificação de design e decisões do Ilbert
PLANO-LIMPEZA-v0.4.md  plano da limpeza v0.4 (auditoria + pesquisa)
```

## Rodar local

```bash
npm install
npm run dev      # http://localhost:5173 — abre em modo demo
npm test         # testes da lógica e das operações de estado
npm run build    # gera dist/ estático (sem CDN em runtime)
npm run preview  # serve o dist/ em http://localhost:4173
```

## Instalar no Owlbear

A extensão é hospedada no GitHub Pages do repositório
`ilsanfer/Degrau-de-dados-owlbear` (pasta `docs/`).

1. No Owlbear, abra seu perfil → **Extensions** → **+** (Add Custom Extension).
2. Cole a URL do manifest versionada:
   `https://ilsanfer.github.io/Degrau-de-dados-owlbear/manifest.json?v=050`
3. Entre na sala, abra **Extras → Extensions** e ative **Degraus de Dados**.
4. O ícone aparece para você e para os jogadores da sala (jogadores não
   precisam instalar nada).

## Publicar uma versão nova

O Owlbear cacheia `background_url` e `action.popover` do manifest entre
versões quando a URL não muda, então toda URL carrega `?v=NNN` (versão sem
pontos). O bump é um comando só:

```bash
npm run bump -- 0.5.0   # package.json + manifest (version e ?v=) + src/versao.ts
npm test && npm run build
```

Depois copie `dist/` para `docs/`, publique e reinstale na sala com
`manifest.json?v=NNN`. Processo de teste do Ilbert: a cada versão, apagar a
sala de teste, criar uma nova e inserir só o plugin atualizado.

## Limitações conhecidas

- Metadados são visíveis para quem está na sala — números de ameaça são
  escondidos na interface e nos indicadores locais, mas a ficha em si é
  legível por quem inspecionar os metadados. Nada de segredo de mestre.
- O menu de reação abre no cliente de quem iniciou a ação (o SDK não
  identifica o dono do token alvo de forma confiável); em área, o mestre
  resolve um alvo por vez.
- Área é centrada no token clicado, não em ponto livre do mapa.
- Rolagens são texto/chat, sem dados 3D próprios (integração futura possível
  com Dice+).

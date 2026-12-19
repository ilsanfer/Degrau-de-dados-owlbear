# Degraus de Dados — Especificação v0.3 (em refinamento)

Registrada em 2026-12-18 a partir das ideias do Ilbert. **Não implementar ainda**:
refinar ao máximo antes, para fazer de uma vez e não gastar o limite semanal refazendo.
O sistema está em desenvolvimento e mecânicas podem mudar — listas (ancestralidades,
origens, profissões, categorias de ameaça) e fórmulas devem ficar num lugar só do
código (config central), para mudar regra num ponto só.

Decisão de arquitetura (2026-12-18): **um único plugin** com tudo do sistema,
organizado por dentro em módulos (ficha, rolagens, combate, visual). Plugins
genéricos de suporte continuam só para infraestrutura do mapa (Dynamic Fog,
Ranges); regra do Degraus mora no nosso plugin.

## 1. Criação guiada = a própria ficha (primeira tela/aba)

- Ao inserir o token de personagem, a primeira tela é a criação da ficha anexada
  a ele — que já é a ficha, não uma tela separada.
- A ficha faz perguntas; o jogador seleciona as respostas e ela sai pronta,
  seguindo o passo a passo do sistema (ancestralidade → atributos → origem →
  profissão → talentos → kit).
- Pergunta inicial: **personagem ou ameaça?** Se ameaça, qual tipo
  (Lacaio/Comum/Elite/Chefe), aplicando as regras da Beta v1.6: PV/PM pela
  categoria, PA/PAr certos, Chefe com economia especial de iniciativa.
- Essa aba concentra os elementos mais importantes e recorrentes para o jogador;
  funções secundárias vão para outra aba.

Já temos (v0.2): ficha vinculada ao token, campos editáveis inline, preset do
O Invocado e ficha N1 padrão, atributos clicáveis com rolagem inline na escada
(−4..+4), recursos em barras, talentos clicáveis que descontam PM/PA, condições,
rolagens rápidas, referência v1.6.
Falta: o passo a passo em perguntas com validação e o ramo personagem/ameaça.

## 2. Aba de Iniciativa (segunda aba)

- Grupo de aliados e grupo de ameaças.
- Turno com sucesso mantém a iniciativa com o grupo; falha passa ao outro grupo.
- Quem já agiu na rodada fica travado.
- Indicadores nos tokens mostram quem está habilitado a agir; ao clicar num
  deles, os outros apagam e só o token que está agindo fica indicado.

Já temos: grupos Aliados/Inimigos no rodapé da ficha, iniciativa que passa na
falha, rodada automática, Fôlego, marcação de Chefe.
Falta: aba própria, trava de quem já agiu, indicadores desenhados nos tokens.

## 3. Chat / histórico da mesa

- Histórico compartilhado e persistente na sala: rolagens, PV e PM gastos,
  talentos usados, dano, condições — um diário da mesa.

Já temos: log de rolagens local e notificação para a sala.
Falta: histórico de verdade, compartilhado e persistente, com todos os eventos.

## 4. Representação nos tokens

- **Vida:** arco superior vermelho.
- **Mana:** arco inferior azul.
- **PA:** 2 bolas brancas.
- **PAr:** 1 bola cinza.
- Atualiza sozinho quando a ficha muda; aposenta o Owl Trackers para isso.

Já temos: só as barrinhas genéricas do Owl Trackers.
Falta: desenhar arcos e bolas pela própria extensão.

## Decisões fechadas pelo Ilbert (2026-12-18, noite)

1. **Criação:** campos guiados com validação (não perguntas sequenciais uma a
   uma). Erro de regra aparece no campo, sem deixar salvar torto.
2. **Trava de quem já agiu:** apenas indicação visual de quem pode agir; não
   bloqueia a ficha. Reação com PAr fora do turno continua liberada.
3. **Visibilidade das ameaças:** jogadores veem apenas o dano sofrido, não o
   PV total; sem números nos arcos/barras de inimigos para jogadores —
   números de inimigo (PV e PM) só para o mestre. Aliados mostram números.
   Talentos das ameaças são acessíveis/visíveis aos jogadores, inclusive no
   chat/histórico.
4. **Arcos e bolas:** visíveis apenas durante o combate. Bolas de PA/PAr
   apagam conforme o gasto. O arco de PV escurece em gradiente conforme a
   vida baixa, começando a mudar a partir de 50% — leitura do estado sem
   revelar o número.
5. **Design:** limpo, mas contendo a fantasia proposta no jogo (traço fino,
   brilho contido; nada de interface de planilha).
6. **Indicador de quem pode agir:** uma exclamação visível, mas discreta, que
   não incomode. Ao escolher quem vai agir, sincronizar a câmera de visão de
   todos levando até esse token, com foco moderado — sem exagerar na câmera
   (sem zoom exagerado).

## Equipamentos e talentos estruturados (pedido do Ilbert, 2026-12-18)

- Equipamentos e seus módulos devem ser editáveis na ficha, bem como os dados
  que eles rolam, seja dano ou bloqueio.
- Talentos devem ter características próprias, como a ação que usam, o custo
  de PM etc. — não só texto solto.

Proposta da Musa a partir da anatomia da Beta v1.6 (validada pelo Ilbert
nas três decisões abaixo):
arma como cartão clicável/editável (tipo, atributo do teste, dado de dano
editável, alcance, empunhadura, módulos editáveis; clicar abre ataque →
teste na escada → dano com Piso); armadura/escudo com dado de bloqueio
editável e módulos defensivos (clicar rola o bloqueio); item comum só
inventário; equipar/desequipar alimenta defesa e ataques. Talento com
campos: nome, gatilho/momento, ação que usa, custo em PM (com opção +*
escalável até 5), custo em PA/PAr, interação/teste, efeito e contrapartida;
botão Usar desconta custos, registra no chat e oferece a rolagem se houver
teste; os 2 talentos iniciais da criação guiada nascem com esses campos.

## Decisões fechadas — equipamentos e talentos (2026-12-18, noite)

1. Módulos de equipamento: **os dois** — catálogo das características da
   v1.6 e módulos personalizados criados na ficha.
2. Ataque pela arma: **desconta 1 PA automaticamente** e aplica a
   desvantagem de repetição ao atacar de novo no turno.
3. Talento com +*: ao usar, a ficha **pergunta quantos PM extras** pagar,
   até o teto de 5.

## Blocos seguintes — recomendações da Musa (2026-12-19, aguardando o Ilbert)

Para fechar sem refazer depois, a recomendação é que os quatro blocos
entrem na v0.3 já desenhados de forma orientada a dados (listas e efeitos
na config central), mesmo quando a interface inicial for simples:

1. **Catálogo de ações:** todas as ações do sistema como botões (Mover,
   Manobra, Ajudar, Avaliar Ameaça, Esconder-se, Focar, Carga, Ataque
   Concentrado, Preparar; reações Bloquear/Esquivar/Proteger Aliado),
   agrupadas e recolhíveis na ficha. Cada ação é um item de config
   (custo PA/PAr, atributo do teste, tipo de CD), então mudar uma ação
   depois é editar a config, não reescrever a ficha. Botão desconta o
   custo, oferece a rolagem na escada e registra no chat.
2. **Condições semiautomáticas:** efeito numérico claro aplica sozinho e
   aparece visível na rolagem (Exposto: vantagem no próximo ataque contra
   ele e some; Caído: desvantagem; Sangrando: cobra PV no início do
   turno com registro no chat). Efeito ambíguo ou dependente de cena fica
   só como selo manual. Cada condição pode ser desligada na mão a
   qualquer momento — automação ajuda, nunca prende a mesa.
3. **Subir de nível:** entra uma versão simples e guiada (+2 pontos
   PV/PM para distribuir, novo talento com os campos estruturados, +1
   atributo nos níveis 4/7/10, XP pelo questionário + falhas da sessão),
   reaproveitando os campos da criação guiada. O modelo de dados já nasce
   pronto para isso; adiar só a tela não economiza retrabalho.
4. **Orçamento de ameaças:** calculadora na aba Iniciativa — o mestre
   informa nº de PJs e níveis e ela mostra o orçamento em Pontos, quantos
   Lacaios/Comuns/Elites cabem, o teto de inimigos simultâneos (2× PJs)
   e a sugestão de ondas. Só calcula e sugere; não cria tokens sozinha.

## Fora desta etapa

- Resultado bonito com dados 3D estilo Owlbear (etapa das firulas, depois do
  desenho de layout do Ilbert).
- Segredos do mestre: dados da ficha são visíveis para a sala (limite dos
  metadados do Owlbear); nada de ficha escondida por enquanto.

## Virada de design — token como interface de combate (áudio Ilbert, 2026-12-19 09:43)
- Token (personagem ou ameaça) é a extensão da ficha na cena: tudo que impacta combate/cena e o jogador não precisa controlar aparece/indica no token.
- Condições: fora da ficha; marcadores/ícones pequenos no token (relevantes só em combate).
- Dívida Tática e Fôlego de Combate: fora da ficha; automatizados pelo vai-e-vem da iniciativa e das ações.
- Aba extra de "bastidores" (condições/efeitos/backend): existe e roda, jogador não modifica ali.
- Ficha = só o que o jogador pode modificar: PV, PM, ancestralidade, origem, profissão, talentos, equipamentos, riqueza. Cicatrizes aparecem na ficha mas só o mestre altera (ex.: milagre remove cicatriz) — permissão de mestre.
- PA/PAr e iniciativa: indicação no token, sem controle manual.
- Clicar/selecionar o token no turno viável abre pequeno menu: Ações, Ações Complexas, Reações (reações só fora do turno), Movimento; submenus com opções.
- Opções impossíveis NÃO aparecem (sobrecarga cognitiva): sem alvo adjacente e sem arma de alcance => sem opção de ataque, só mover; moveu e adjacenciou => ataque aparece. Alcance calculado pela distância na grade.
- Talentos sempre disponíveis no menu (custo PM/alcance sistêmicos), independente de posição — parte criativa acontece na mesa, sem simular efeitos densos (voo etc.).
- Filosofia: ficha limpa, sistema organizado, condução fluida, como RPG digital (ficha editável + personagem na tela com opções contextuais).
- Implica nas 4 recomendações: ações migram da ficha para o menu do token; condições viram ícones no token + automação; nível e orçamento seguem como propostos até decisão.

## Refinos do menu do token (áudios Ilbert, 2026-12-19 09:51–09:59)

- **Fluxo da iniciativa no token:** iniciativa vira para um grupo →
  exclamações discretas sobre quem pode agir e ainda não agiu na rodada.
  Clicar num token apaga as exclamações dos outros (só ele está agindo) e
  abre o menu ao lado/ao redor do token. Clicar fora do menu e do token
  fecha o menu e devolve as exclamações a todos os viáveis, inclusive quem
  desistiu — outro aliado pode assumir, sem sistema de "voltar ação".
- **Fim do turno:** PA acabaram → turno passa sozinho (sucesso ou nenhum
  teste: segue com os aliados; falha: iniciativa vai aos oponentes).
  Opção explícita **Encerrar turno** para quem não quer gastar tudo; sem
  preservar PA (a mecânica não existe).
- **Movimento sem contabilidade:** só mostrar a aura/área de alcance curto
  (6 quadrados) ao redor do token; jogador e mestre administram o
  movimento arrastando livremente, sem contar quadrados, sem bloquear
  novo arrasto e sem régua redutora — evita conflito com movimento extra
  de talento e terreno difícil decidido pelo mestre.
- **Sem grade na cena:** menu mostra todas as opções, sem filtrar por
  alcance.
- **Fora de combate:** sem menu de token. Clicar no token abre a ficha
  (ou pelo atalho); talentos clicáveis/roláveis ficam na ficha e o
  resultado vai para o chat.
- **Reações automáticas no alvo:** fora do turno, menu só surge quando o
  token é alvo de algo que pede reação; aí o menu de reações sobe sozinho
  sobre ele, incluindo talentos de reação. Em área, sobe em todos os
  tokens da área e o mestre resolve um por um. Ícone discreto de alvo
  sobre quem está sendo mirado, na mesma linguagem da exclamação.
- **Cancelar/voltar em todo menu do token:** botão menor sempre presente;
  nenhuma ação fica incancelável antes de confirmar.
- **Talento ganha campo de área/alcance** na ficha, para a extensão saber
  quem entra na área.

### Pendente de confirmação do Ilbert (perguntado 2026-12-19 09:59)

Fluxo completo de alvo proposto por Musa, ainda NÃO aprovado: atacante
escolhe Atacar/talento → clica no token alvo (ou marca a área) → ícone de
alvo surge → menu de reação do defensor sobe → escolhe
Esquivar/Bloquear/talento ou cancela → resolve teste e dano e desconta o
PV automaticamente, registrado no chat. Não implementar a parte de alvo/
desconto automático sem o "sim" dele.

## Plano de implementação em etapas (aprovado 2026-12-19)
Estimativa 5–10% do limite semanal (uso em 24% em 2026-12-19, reset 25/12 09:18).
1. Dados + ficha (criação guiada, equipamentos/módulos, talentos estruturados, cicatriz GM)
2. Token + iniciativa (arcos, bolas, exclamações, ícones, menu contextual)
3. Combate completo (reações, dano/PM automáticos, chat, câmera)
4. Publicar + testar na sala
5. **Teste simulado pela Musa**: combate com 2 personagens de jogador + 4 lacaios, mapa simples, exercitando o fluxo completo; reportar o que funciona, o que não funciona, experiência e pontos de melhoria percebidos.
- Limpeza da sala (Ilbert 2026-12-19): remover/desativar plugins que não fazem mais sentido; objetivo é mesa que só precisa do nosso plugin. Na etapa 4/5, desativar redundantes (Forge, Rumble, DummySheet, Chronicle, Owl Trackers) na The Fly Party e avaliar Dynamic Fog/Ranges; não apagar a sala (limite 2/2 e conteúdo do Ilbert) sem necessidade.
- Terminologia: "Ameaças", nunca "Inimigos" (Ilbert 2026-12-19, acompanhando o teste). Corrigir textos da UI.
- Teste: posicionar tokens alinhados dentro dos quadrados da grade (não empilhados/desalinhados) para movimento funcionar como previsto (Ilbert 2026-12-19).
- Estética PA/PAr: letras "A" à esquerda e "R" à direita do token, pequenas/elegantes, laranja ou cor original, esmaecem ao gastar (substitui bolinhas).

## Correções v0.3.1 (achados do teste simulado, 2026-12-19)
- Causa raiz texto invisível: buildText sem textType("PLAIN") renderiza richText vazio — exclamação/números/condições não apareciam. Corrigido + fundo circular na exclamação.
- Menu do token: disableClickAway (clique de seleção fechava o menu), URL robusta com fallback publicado, fallback popover central, menuAbertoPara só após sucesso, seleção serializada, botão Menu no painel como caminho alternativo, render imediato no boot.
- PA/PAr: letras "A" à esquerda / "R" à direita, laranja quente, esmaecem ao gastar (pedido do Ilbert, substitui bolinhas).
- Chat registra fim de turno (sucesso/falha, destino, virada de rodada) também pelo painel; terminologia Ameaças em toda UI/chat.
- Criação guiada: sincroniza DOM antes de validar, resumo de erros + rola até o primeiro.
- Grade: "quadrados" = espaços da grade padrão; mesas podem usar hexágonos (Ilbert prefere hex em algumas). Distância/alcance/aura devem respeitar o tipo de grade da cena (quadrada ou hexagonal), sem limitar o sistema a quadrados.
- Processo de versão (Ilbert 2026-12-19): a cada nova versão, apagar a sala de teste, criar nova e reinserir o plugin atualizado, para não carregar bugs/cache de versão anterior. Recriar cenas/tokens de teste na sala nova.
- v0.3.3: clique no token robusto (player+party onChange, polling 700ms em combate, diagnóstico de seleção ignorada com motivo) + plano B "Agir — Degraus de Dados" no botão direito (insere na iniciativa pelo tipo da ficha e abre o menu; fora de combate abre a ficha).
- v0.3.4: ferramenta de combate própria (OBR.tool + modo com onToolClick) captura clique no mapa durante o combate — token viável abre menu, clique fora devolve exclamações, mira usa o mesmo clique; ativa ao iniciar combate e volta à ferramenta anterior ao encerrar. Agir (botão direito) força abertura do menu com retry. Microfunções no botão direito (Ilbert 2026-12-19): Adicionar aos Aliados/Ameaças com seleção múltipla da ferramenta de seleção natural, Criar ficha direto no token.

## Protocolo de verificação e limpeza (definido pelo Ilbert em 2026-12-19)
Toda nova versão da extensão, antes de publicar:
1. Auditoria de resquícios: código morto, caminhos redundantes para o mesmo fim, diagnósticos de depuração, estado que pode ficar preso, listeners duplicados, silêncio como estratégia de erro.
2. Pesquisar como extensões existentes resolvem o problema antes de inventar caminho novo; preferir caminho comprovado a tentativa e erro.
3. Um caminho primário + um plano B por função; remover o resto.
4. Testes verdes sem testar código morto; build verde; bump de versão pelo comando único.
5. Publicar e testar pelo processo: apagar sala de teste, criar sala nova, instalar só o plugin atualizado, combate simulado 2 aliados × 4 lacaios alinhados nos espaços, relatório do que funciona/não funciona.
6. Plugins de suporte só comandados pelo nosso (ex.: Dice+ para dados 3D), nunca interface paralela para o usuário abrir; sempre com fallback interno.
- v0.4.3: reação não abria (2× em sala real) — transição mira→reação recarregava o iframe do popover (`location.search`), deixando a nova instância no esqueleto inicial ("Nenhuma reação pendente.", Fechar morto) com a pendente gravada. Correção: transição menu↔reação em memória sem navegar; popover de reação com id próprio (abrir fecha o do menu); reação aberta de fora relê estado fresco com retry curto antes de concluir que não há reação; Fechar fecha os dois popovers; recuperação por Agir no alvo e botão "◎ Abrir reação" na aba Iniciativa.
- v0.5.0: dados 3D via Dice+ comandado (protocolo broadcast documentado, showResults:false, ready-check com cache, correlação por rollId, timeout por rolagem, fallback calculado sem duplicar). Toda rolagem do sistema pelo caminho único; resultado estruturado alimenta a resolução (teste/dano/bloqueio prontos); cartão discreto nosso no canto inferior (total, dados, grau) para quem rolou e, via broadcast do evento, para os outros clientes — sem notificação duplicada. Config liga/desliga nos Bastidores (metadados da sala, padrão ligado; só o mestre altera). Resíduo v0.4.3 limpo: popover "Nenhuma reação pendente." após resolução era o eco dos metadados renderizando a tela de reação com a pendente já limpa (e, com PA esgotado, ninguém fechava o popover) — flag resolvendoReacao suprime esse render, clique duplo não resolve duas vezes e o fim de turno fecha os popovers também vindo da reação.

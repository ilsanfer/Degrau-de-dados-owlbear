# Plano detalhado de limpeza — Degraus de Dados v0.4

Base: auditoria de código (2026-12-19) + pesquisa de como extensões do Owlbear resolvem interação (docs oficiais, código aberto do Owl Trackers, protocolo Dice+). Regra do plano: nenhum comportamento novo de jogo; só remover resquício, eleger caminhos comprovados e corrigir bugs silenciosos. A especificação v0.3 continua valendo.

## Etapa A — Estado sem corrida (maior retorno)
Problema: combate, ficha e chat são gravados inteiros a partir de cópia local possivelmente velha; clientes simultâneos sobrescrevem um ao outro em silêncio.
- Novo módulo único de estado com operações nomeadas (marcar agindo, passar iniciativa, registrar evento de chat, gastar recurso...).
- Cada operação relê os metadados imediatamente antes de gravar e aplica só a mudança.
- Falha de gravação deixa de ser silenciosa: erro visível e registrado, sem fingir sucesso.
Verificação: testes unitários das operações; simulação 2 aliados × 4 lacaios sem perda de evento.

## Etapa B — Três vias oficiais de interação (e só)
Comprovado na pesquisa: menu de contexto com embed é o caminho dominante; clique esquerdo com token+posição só via ferramenta própria; seleção serve para sincronizar painel.
- Primária: ferramenta de combate (clique no token abre menu) — já validada na v0.3.4.
- Plano B: botão direito "Agir" + microfunções (Adicionar aos Aliados/Ameaças, Ficha).
- Seleção: só sincronização do painel, se o teste provar que dispara.
- Remover: polling de 700 ms, via party.onChange, diagnósticos por notificação, popover duplicado do painel (um único abrirMenuToken compartilhado).
- Fundir menus duplicados: no máximo Agir, Ficha, Adicionar aos Aliados, Adicionar às Ameaças; filtro único CHARACTER+MOUNT em todos.
Verificação: clique, Agir e microfunções em sala nova; nenhum diagnóstico de depuração em uso normal.

## Etapa C — Indicadores locais por cliente (modelo Owl Trackers)
Problema: hoje indicadores são itens reais da cena criados só pelo GM; órfãos, duplicados e limpeza por nome.
- Fonte da verdade continua nos dados da ficha/combate.
- Cada cliente desenha seus indicadores como itens locais anexados ao token (scene.local, attachedTo, locked, disableHit, ids determinísticos).
- Jogador nunca recebe números de ameaça nem no desenho; GM vê tudo.
- Sem GM na sala, indicadores continuam corretos em cada cliente.
- Limpeza de órfãos só por metadado nosso, nunca por nome.
Verificação: exclamação, A/R, arcos, números só aliados, aura, condições; encerrar combate some com tudo; redimensionar token mantém indicador certo.

## Etapa D — Travas e bugs silenciosos
- Ação pendente (mira/reação/crítico) ganha dono, instante e botão de destrave do mestre na aba Iniciativa; cliente que desconecta não trava a mesa.
- Corrigir bloqueios grátis do escudo resetando ao recarregar.
- Combatente cujo token foi apagado sai dos grupos automaticamente.
- Fôlego do painel usa a fórmula por categoria (Lacaio/Elite/Chefe), não 2/1 fixo.
- Sangrando: uma única fonte (condição), sem contador duplicado.
Verificação: testes de regressão para cada item.

## Etapa E — Remoção de mortos e duplicados
- Funções mortas só exercitadas por teste; histórico local duplicado do chat; callback vazio de rolagem remota; campo alvoId de compatibilidade antiga.
- Comentários de etapa removidos; terminologia interna alinhada (Ameaças também no código, com migração segura dos dados salvos).
- README reescrito descrevendo o plugin real.
- Bump de versão automatizado em um comando (manifest, package, query) para eliminar a classe do bug de cache.
Verificação: testes verdes sem testar código morto; build menor ou igual.

## Etapa F — Publicação e teste (processo do Ilbert)
- Versão 0.4.0 publicada no GitHub Pages.
- Apagar sala de teste, criar sala nova, instalar só o nosso plugin.
- Combate simulado 2 aliados × 4 lacaios alinhados nos espaços, lacaio adjacente: clique, movimento, ataque com Esquivar, lacaio atacando com Bloquear, talentos, Fôlego, iniciativa, chat, encerrar.
- Relatório do que funciona, o que não funciona e pontos de melhoria.

## Fora desta limpeza (depois, com aprovação)
- Dados 3D via integração Dice+ (protocolo pronto) e resultado no canto da tela.
- Embed do menu dentro do botão direito (padrão Owl Trackers) se o popover incomodar.
- Refinamento visual com o desenho do Ilbert; subida de nível guiada; calculadora de orçamento de ameaças.

## Estimativa
Trabalho em etapas A–E no código local, depois F. Sem prometer percentual exato: é a maior passada desde a v0.3, mas remove mais do que adiciona. Se o limite apertar, as etapas são independentes e dá para publicar após B+C, deixando D+E para a seguinte.

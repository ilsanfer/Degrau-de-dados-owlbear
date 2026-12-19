// Página de fundo: ferramenta de combate (clique no token), microfunções do
// botão direito, indicadores locais sobre os tokens, câmera sincronizada e
// notificações de rolagem. Três vias de interação, e só: ferramenta de
// combate, botão direito (Agir + microfunções) e seleção sincronizando o
// painel. Toda escrita de estado passa pelas operações nomeadas de estado.ts.
import OBR from "@owlbear-rodeo/sdk";
import {
  motivoSelecaoIgnorada, removerCombatentesAusentes,
  rotuloGrupo, tokenSobClique,
} from "./combate-logic";
import type { PosicaoToken, TipoGrade } from "./combate-logic";
import { escolherAlvoPendente } from "./ataque-logic";
import { raioEspacosDoItem } from "./estado";
import { criarEstado } from "./estado";
import { sincronizarIndicadores } from "./indicadores";
import { abrirMenuToken, fecharMenuToken } from "./menu-token";
import { CANAL_CAMERA, CANAL_ROLAGENS, FICHA_KEY, INDICADOR_KEY, normalizarFicha, normalizarResumo } from "./model";
import { mostrarResultadoCanto } from "./resultado-popover";
import type { EstadoCombate, Ficha, Grupo } from "./model";
import { urlPagina } from "./versao";

const estado = criarEstado();
const urlBase = (params?: Record<string, string>) => urlPagina("index.html", params);
const log = (...args: unknown[]) => console.info("[Degraus]", ...args);

async function itensTokens() {
  return OBR.scene.items.getItems((i) => i.layer === "CHARACTER" || i.layer === "MOUNT");
}

let timerIndicadores: ReturnType<typeof setTimeout> | null = null;
async function sincronizarTudo() {
  const [combate, items, ehGM] = await Promise.all([
    estado.getCombate(), itensTokens(), estado.ehGM(),
  ]);
  // Token apagado sai dos grupos (só com a cena pronta e algum token nela,
  // para não podar todo mundo numa troca de cena).
  const cenaPronta = await OBR.scene.isReady().catch(() => false);
  let combateAtual = combate;
  if (cenaPronta && items.length && combate.combatentes.length) {
    const existentes = new Set(items.map((i) => i.id));
    const { removidos } = removerCombatentesAusentes(combate, existentes);
    if (removidos.length) {
      combateAtual = await estado.atualizarCombate("remover combatentes sem token", (c) => {
        Object.assign(c, removerCombatentesAusentes(c, existentes).estado);
      });
      log("combatentes removidos (token apagado):", removidos.map((r) => r.nome));
    }
  }
  // Resíduo de versões antigas: indicadores eram itens reais da cena.
  // Só o mestre limpa, e só pelo nosso metadado — nunca pelo nome.
  if (ehGM) {
    const legados = await OBR.scene.items.getItems(
      (i) => !!(i.metadata as Record<string, unknown>)[INDICADOR_KEY],
    ).catch(() => []);
    if (legados.length) {
      await OBR.scene.items.deleteItems(legados.map((i) => i.id)).catch((e) =>
        console.warn("[Degraus] limpar indicadores legados falhou", e));
    }
  }
  const fichas = new Map<string, Ficha>();
  for (const i of items) {
    const f = normalizarFicha(i.metadata[FICHA_KEY], i.name);
    if (f) fichas.set(i.id, f);
  }
  const [dpi, tipo] = await Promise.all([
    OBR.scene.grid.getDpi().catch(() => 150),
    OBR.scene.grid.getType().catch(() => "SQUARE" as TipoGrade),
  ]);
  await sincronizarIndicadores(combateAtual, fichas, dpi || 150, tipo, ehGM);
}
function agendarSincronizacao() {
  if (timerIndicadores) clearTimeout(timerIndicadores);
  timerIndicadores = setTimeout(() => {
    void sincronizarTudo().catch((e) => console.warn("[Degraus] sincronização falhou", e));
  }, 300);
}

async function focarCamera(x: number, y: number, dpi: number) {
  const [largura, escala] = await Promise.all([
    OBR.viewport.getWidth().catch(() => 1200),
    OBR.viewport.getScale().catch(() => 1),
  ]);
  const mundoVisivel = escala > 0 ? largura / escala : dpi * 16;
  // Foco moderado: enquadra ~85% da largura atual, sem zoom exagerado.
  const lado = Math.max(dpi * 10, Math.min(dpi * 22, mundoVisivel * 0.85));
  await OBR.viewport.animateToBounds({
    min: { x: x - lado / 2, y: y - lado / 2 },
    max: { x: x + lado / 2, y: y + lado / 2 },
    width: lado, height: lado, center: { x, y },
  }).catch(() => undefined);
}

/** Marca o token como agindo, foca a câmera de todos e abre o menu de ações. */
async function ativarToken(id: string) {
  const combate = await estado.getCombate();
  if (combate.agindoId !== id) {
    await estado.marcarAgindo(id);
    const items = await OBR.scene.items.getItems((i) => i.id === id).catch(() => []);
    const token = items[0];
    const dpi = (await OBR.scene.grid.getDpi().catch(() => 150)) || 150;
    if (token) {
      const { x, y } = token.position;
      await OBR.broadcast.sendMessage(CANAL_CAMERA, { x, y, dpi }, { destination: "REMOTE" })
        .catch((e) => console.warn("[Degraus] broadcast de câmera falhou", e));
      void focarCamera(x, y, dpi);
    }
  }
  if (await abrirMenuToken(id, { menu: id })) return;
  // O popover pode falhar enquanto o menu de contexto ainda fecha (Agir):
  // uma segunda tentativa curta resolve sem o jogador perceber.
  await new Promise((r) => setTimeout(r, 400));
  if (await abrirMenuToken(id, { menu: id })) return;
  const nome = (await estado.getCombate()).combatentes.find((x) => x.tokenId === id)?.nome ?? id;
  await OBR.notification.show(
    `Degraus: o menu de ${nome} não abriu. Tente Agir no botão direito ou o botão Menu na aba Iniciativa.`,
    "WARNING",
  ).catch(() => undefined);
}

/**
 * Mira em andamento: o token clicado vira alvo (área marca o raio), ◎
 * aparece e o menu de reação sobe no alvo. Validação compartilhada com o
 * plano B (botões de alvo no menu); clique inválido avisa o motivo em vez
 * de falhar em silêncio.
 */
async function escolherAlvoMira(id: string) {
  const combate = await estado.getCombate();
  if (!combate.ativo || combate.pendente?.aguardando !== "mira") return;
  const items = await itensTokens().catch(() => []);
  const posicoes = new Map<string, PosicaoToken>();
  for (const item of items) {
    posicoes.set(item.id, {
      x: item.position.x, y: item.position.y,
      raioEspacos: raioEspacosDoItem(item as Parameters<typeof raioEspacosDoItem>[0]),
    });
  }
  const [dpiBruto, opacidade, tipoGrade] = await Promise.all([
    OBR.scene.grid.getDpi().catch(() => null),
    OBR.scene.grid.getOpacity().catch(() => 1),
    OBR.scene.grid.getType().catch(() => "SQUARE" as TipoGrade),
  ]);
  const grade = { dpi: dpiBruto || 150, temGrade: opacidade > 0 && !!dpiBruto, tipo: tipoGrade };
  let alvoIds: string[] = [];
  let erro: string | null = null;
  await estado.atualizarCombate("escolher o alvo da ação", (c) => {
    const r = escolherAlvoPendente(c, id, posicoes, grade);
    erro = r.erro;
    alvoIds = r.alvoIds;
    if (!r.erro) Object.assign(c, r.estado);
  });
  if (erro) {
    log("clique de mira recusado:", erro);
    await OBR.notification.show(`Degraus: ${erro}`, "WARNING").catch(() => undefined);
    return;
  }
  if (alvoIds.length) await abrirMenuToken(alvoIds[0], { reacao: alvoIds[0] });
}

// ---------------- Ferramenta de combate ----------------
// Clique esquerdo com token+posição só existe via ferramenta própria: é a
// via principal para abrir o menu durante o combate.
const FERRAMENTA_ID = "com.degrausdedados/ferramenta-combate";
const MODO_ID = "com.degrausdedados/modo-agir";
let ferramentaAnterior: string | null = null;

async function sincronizarFerramenta(combate: EstadoCombate) {
  try {
    const ativa = await OBR.tool.getActiveTool().catch(() => "");
    if (combate.ativo && ativa !== FERRAMENTA_ID) {
      if (ativa) ferramentaAnterior = ativa;
      await OBR.tool.activateTool(FERRAMENTA_ID);
      await OBR.tool.activateMode(FERRAMENTA_ID, MODO_ID).catch(() => undefined);
      log("ferramenta de combate ativada");
    } else if (!combate.ativo && ativa === FERRAMENTA_ID) {
      // Volta para a ferramenta que o jogador usava; sem registro, a de
      // movimento/seleção nativa é o destino natural fora de combate.
      const destino = ferramentaAnterior && ferramentaAnterior !== FERRAMENTA_ID
        ? ferramentaAnterior : "rodeo.owlbear.tool/move";
      await OBR.tool.activateTool(destino).catch(() => undefined);
      log("ferramenta de combate desativada, voltou para", destino);
    }
  } catch (e) {
    console.warn("[Degraus] sincronizar ferramenta falhou", e);
  }
}

/** Clique da ferramenta de combate no mapa. Retorna true = clique consumido. */
async function cliqueFerramenta(clique: { x: number; y: number }, alvoDiretoId?: string): Promise<boolean> {
  const combate = await estado.getCombate();
  const items = await itensTokens().catch(() => []);
  const dpi = (await OBR.scene.grid.getDpi().catch(() => 150)) || 150;
  const candidatos = items.map((i) => ({
    tokenId: i.id,
    posicao: i.position,
    // Raio generoso: meio espaço vezes a escala, com folga p/ token grande.
    raio: dpi * 0.62 * Math.max(i.scale?.x ?? 1, i.scale?.y ?? 1, 0.5),
  }));
  const sobClique = (alvoDiretoId && candidatos.find((c) => c.tokenId === alvoDiretoId))
    || tokenSobClique(candidatos, clique);

  if (!combate.ativo) {
    // Fora de combate a ferramenta não prende o jogador: clique em token
    // abre a ficha; clique fora não faz nada.
    if (sobClique) {
      await abrirFichaPopover(sobClique.tokenId);
      return true;
    }
    return false;
  }

  // Mira em andamento: o clique escolhe o alvo.
  if (combate.pendente?.aguardando === "mira") {
    if (sobClique) {
      await escolherAlvoMira(sobClique.tokenId);
    } else {
      await OBR.notification.show(
        "Degraus: clique num token alvo no mapa — ou escolha o alvo no menu do atacante. Cancelar fica no menu.",
        "INFO",
      ).catch(() => undefined);
    }
    return true; // clique fora durante a mira não cancela a ação
  }
  if (combate.pendente) return true;

  if (!sobClique) {
    // Clicar fora devolve as exclamações a todos os viáveis.
    if (combate.agindoId) {
      await estado.devolverVez();
      await fecharMenuToken();
      log("clique fora: vez devolvida ao grupo");
    }
    return true;
  }

  const motivo = motivoSelecaoIgnorada(combate, sobClique.tokenId);
  if (motivo) { log("clique em token não viável:", motivo); return true; }
  await ativarToken(sobClique.tokenId);
  return true;
}

async function abrirFichaPopover(tokenId: string, elementId?: string) {
  await OBR.popover.open({
    id: "com.degrausdedados/ficha-popover",
    url: urlBase({ token: tokenId, aba: "ficha" }),
    width: 420, height: 640,
    ...(elementId ? { anchorElementId: elementId } : {}),
  }).catch((e) => console.warn("[Degraus] abrir ficha falhou", e));
}

/** Microfunção: insere os tokens selecionados (com ficha) num grupo. */
async function adicionarSelecionadosAoGrupo(
  itens: Array<{ id: string; name: string; metadata: Record<string, unknown> }>,
  grupo: Grupo,
) {
  const entradas: Array<{ tokenId: string; nome: string; chefe?: boolean }> = [];
  let semFicha = 0;
  for (const item of itens) {
    const ficha = normalizarFicha(item.metadata[FICHA_KEY], item.name);
    if (!ficha) { semFicha += 1; continue; }
    entradas.push({ tokenId: item.id, nome: ficha.nome || item.name, chefe: ficha.categoria === "chefe" });
  }
  if (!entradas.length) {
    await OBR.notification.show(
      `Degraus: nenhum token com ficha na seleção (${semFicha} sem ficha) — crie a ficha antes.`,
      "WARNING").catch(() => undefined);
    return;
  }
  const r = await estado.adicionarCombatentes(entradas, grupo);
  const partes = [
    r.adicionados ? `${r.adicionados} adicionado(s)` : "",
    r.movidos ? `${r.movidos} movido(s)` : "",
    r.jaEstavam ? `${r.jaEstavam} já estava(m)` : "",
    semFicha ? `${semFicha} sem ficha ficou(aram) de fora` : "",
  ].filter(Boolean).join(" · ");
  await OBR.notification.show(
    `Degraus: ${rotuloGrupo(grupo)} — ${partes}.`,
    semFicha ? "WARNING" : "INFO").catch(() => undefined);
  log("adicionar ao grupo", grupo, r);
}

/** Plano B: "Agir" no botão direito — insere na iniciativa se preciso e abre o menu. */
async function agirPeloBotaoDireito(item: { id: string; name: string; metadata: Record<string, unknown> }) {
  const ficha = normalizarFicha(item.metadata[FICHA_KEY], item.name);
  const combate = await estado.getCombate();
  // Recuperação da reação: Agir no alvo com pendente aguardando reação
  // reabre o menu de reação (antes caía no "ação pendente" e não abria
  // nada — v0.4.2); durante a mira, Agir num oponente escolhe o alvo.
  const pendente = combate.pendente;
  if (combate.ativo && pendente && pendente.aguardando !== "mira"
    && pendente.alvoIds.includes(item.id)) {
    await new Promise((r) => setTimeout(r, 200));
    await abrirMenuToken(item.id, { reacao: item.id });
    return;
  }
  if (combate.ativo && pendente?.aguardando === "mira" && item.id !== pendente.atacanteId) {
    await escolherAlvoMira(item.id);
    return;
  }
  if (!combate.ativo) {
    // Fora de combate: abre a ficha (talentos clicáveis ficam lá).
    await abrirFichaPopover(item.id);
    return;
  }
  if (!combate.combatentes.some((c) => c.tokenId === item.id)) {
    if (!ficha) {
      await OBR.notification.show(
        `Degraus: ${item.name} não tem ficha — crie a ficha antes de inserir na iniciativa.`,
        "WARNING").catch(() => undefined);
      return;
    }
    const grupo: Grupo = ficha.tipo === "ameaca" ? "ameacas" : "aliados";
    await estado.adicionarCombatentes(
      [{ tokenId: item.id, nome: ficha.nome || item.name, chefe: ficha.categoria === "chefe" }],
      grupo,
    );
    await OBR.notification.show(
      `Degraus: ${ficha.nome || item.name} inserido na iniciativa (${rotuloGrupo(grupo)}).`,
      "INFO").catch(() => undefined);
  }
  const motivo = motivoSelecaoIgnorada(await estado.getCombate(), item.id);
  if (motivo) {
    await OBR.notification.show(`Degraus: ${motivo}.`, "WARNING").catch(() => undefined);
    return;
  }
  // Respiro para o menu de contexto fechar antes do popover abrir.
  await new Promise((r) => setTimeout(r, 200));
  await ativarToken(item.id);
}

function registrarFerramentaEMenus() {
  void OBR.tool.create({
    id: FERRAMENTA_ID,
    icons: [{ icon: urlPagina("icon.svg"), label: "Combate — Degraus de Dados" }],
    defaultMode: MODO_ID,
  }).catch((e) => console.warn("[Degraus] criar ferramenta falhou", e));
  void OBR.tool.createMode({
    id: MODO_ID,
    icons: [{
      icon: urlPagina("icon.svg"), label: "Agir (clique no token viável)",
      filter: { activeTools: [FERRAMENTA_ID] },
    }],
    cursors: [{ cursor: "pointer" }],
    onToolClick: async (_context, event) => {
      try {
        return await cliqueFerramenta(event.pointerPosition, event.target?.id);
      } catch (e) {
        console.warn("[Degraus] clique da ferramenta falhou", e);
        return false;
      }
    },
  }).catch((e) => console.warn("[Degraus] criar modo falhou", e));
  OBR.tool.onToolChange((id) => {
    if (id && id !== FERRAMENTA_ID) ferramentaAnterior = id;
  });

  // Microfunções do botão direito — quatro itens, filtro único
  // CHARACTER+MOUNT; seleção múltipla vem da ferramenta de seleção natural.
  const filtroTokens = {
    min: 1,
    some: [
      { key: "layer", value: "CHARACTER", coordinator: "||" as const },
      { key: "layer", value: "MOUNT" },
    ],
  };
  const filtroUmToken = { ...filtroTokens, max: 1 };
  void OBR.contextMenu.create({
    id: "com.degrausdedados/agir-menu",
    icons: [{ icon: urlPagina("icon.svg"), label: "Agir — Degraus de Dados", filter: filtroUmToken }],
    onClick(context) {
      const item = context.items[0];
      if (item) void agirPeloBotaoDireito(item)
        .catch((e) => console.warn("[Degraus] erro no Agir", e));
    },
  });
  void OBR.contextMenu.create({
    id: "com.degrausdedados/ficha-menu",
    icons: [{ icon: urlPagina("icon.svg"), label: "Ficha Degraus de Dados", filter: filtroUmToken }],
    onClick(context, elementId) {
      const item = context.items[0];
      // Sem ficha, a aba Ficha já abre na criação guiada.
      if (item) void abrirFichaPopover(item.id, elementId);
    },
  });
  void OBR.contextMenu.create({
    id: "com.degrausdedados/adicionar-aliados",
    icons: [{ icon: urlPagina("icon.svg"), label: "Adicionar aos Aliados — Degraus", filter: filtroTokens }],
    onClick(context) {
      void adicionarSelecionadosAoGrupo(context.items, "aliados")
        .catch((e) => console.warn("[Degraus] adicionar aliados falhou", e));
    },
  });
  void OBR.contextMenu.create({
    id: "com.degrausdedados/adicionar-ameacas",
    icons: [{ icon: urlPagina("icon.svg"), label: "Adicionar às Ameaças — Degraus", filter: filtroTokens }],
    onClick(context) {
      void adicionarSelecionadosAoGrupo(context.items, "ameacas")
        .catch((e) => console.warn("[Degraus] adicionar ameaças falhou", e));
    },
  });
}

OBR.onReady(() => {
  registrarFerramentaEMenus();

  OBR.broadcast.onMessage(CANAL_ROLAGENS, (e) => {
    const m = e.data as { texto: string; autor?: string; resultado?: unknown };
    if (!m || typeof m.texto !== "string") return;
    // Rolagem com resumo: cartão discreto no canto, sem notificação
    // duplicada com o mesmo número. Demais eventos: notificação de texto.
    const resumo = normalizarResumo(m.resultado);
    if (resumo) {
      void mostrarResultadoCanto(resumo);
      return;
    }
    void OBR.notification.show(m.autor ? `${m.autor}: ${m.texto}` : m.texto, "INFO")
      .catch(() => undefined);
  });

  OBR.broadcast.onMessage(CANAL_CAMERA, (e) => {
    const m = e.data as { x: number; y: number; dpi: number };
    if (m && typeof m.x === "number" && typeof m.y === "number") {
      void focarCamera(m.x, m.y, m.dpi || 150);
    }
  });

  OBR.scene.items.onChange(() => agendarSincronizacao());
  OBR.room.onMetadataChange(() => {
    agendarSincronizacao();
    void estado.getCombate().then((c) => sincronizarFerramenta(c))
      .catch((e) => console.warn("[Degraus] ler combate falhou", e));
  });
  OBR.scene.onReadyChange(() => agendarSincronizacao());
  // Papel (GM/jogador) muda o que os indicadores locais mostram.
  OBR.player.onChange(() => agendarSincronizacao());
  agendarSincronizacao();
  void estado.getCombate().then((c) => sincronizarFerramenta(c))
    .catch((e) => console.warn("[Degraus] ler combate falhou", e));
});

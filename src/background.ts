import OBR from "@owlbear-rodeo/sdk";
import { adicionarAoGrupo, distanciaEspacos, motivoSelecaoIgnorada, rotuloGrupo, tokenSobClique, TipoGrade } from "./combate-logic";
import type { Grupo } from "./model";
import { urlPagina } from "./versao";
import { sincronizarIndicadores } from "./indicadores";
import {
  CANAL_CAMERA, CANAL_ROLAGENS, COMBATE_KEY, EstadoCombate, FICHA_KEY, Ficha,
  normalizarCombate, normalizarFicha,
} from "./model";

// Página de fundo (etapa 2): menu de contexto da ficha, notificações de
// rolagem, indicadores desenhados nos tokens (só o cliente do GM sincroniza),
// menu contextual ao selecionar token em combate e câmera sincronizada.

const MENU_ID = "com.degrausdedados/menu-token";
// URL da página da extensão preservando o ?v=034 do manifest (cache-bust
// permanente v0.3.3: sem versão na URL o Owlbear servia o código antigo).
const urlBase = (params?: Record<string, string>) => urlPagina("index.html", params);
const log = (...args: unknown[]) => console.info("[Degraus]", ...args);

async function lerCombate(): Promise<EstadoCombate> {
  const meta = await OBR.room.getMetadata().catch(() => ({}));
  return normalizarCombate((meta as Record<string, unknown>)[COMBATE_KEY]);
}
async function salvarCombate(c: EstadoCombate): Promise<void> {
  await OBR.room.setMetadata({ [COMBATE_KEY]: c }).catch(() => undefined);
}

let timerIndicadores: ReturnType<typeof setTimeout> | null = null;
async function sincronizarTudo() {
  const role = await OBR.player.getRole().catch(() => "PLAYER");
  if (role !== "GM") return;
  const combate = await lerCombate();
  const items = await OBR.scene.items.getItems(
    (i) => i.layer === "CHARACTER" || i.layer === "MOUNT",
  ).catch(() => []);
  const fichas = new Map<string, Ficha>();
  for (const i of items) {
    const f = normalizarFicha(i.metadata[FICHA_KEY], i.name);
    if (f) fichas.set(i.id, f);
  }
  const [dpi, tipo] = await Promise.all([
    OBR.scene.grid.getDpi().catch(() => 150),
    OBR.scene.grid.getType().catch(() => "SQUARE" as TipoGrade),
  ]);
  await sincronizarIndicadores(combate, fichas, dpi || 150, tipo).catch(() => undefined);
}
function agendarSincronizacao() {
  if (timerIndicadores) clearTimeout(timerIndicadores);
  timerIndicadores = setTimeout(() => void sincronizarTudo(), 300);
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

let menuAbertoPara: string | null = null;
let ultimoErroMenu = "";
let timerDiagnostico: ReturnType<typeof setTimeout> | null = null;
async function abrirPopoverAncorado(url: string, tokenId: string, largura = 310, altura = 540): Promise<boolean> {
  const items = await OBR.scene.items.getItems((i) => i.id === tokenId).catch(() => []);
  const token = items[0];
  const tela = token
    ? await OBR.viewport.transformPoint(token.position).catch(() => null)
    : null;
  // disableClickAway: o clique que seleciona o token não pode fechar o menu
  // que ele mesmo acabou de abrir (causa provável do menu invisível na v0.3.0).
  if (tela && Number.isFinite(tela.x) && Number.isFinite(tela.y)) {
    try {
      await OBR.popover.open({
        id: MENU_ID, url, width: largura, height: altura,
        anchorReference: "POSITION",
        anchorPosition: { left: tela.x + 40, top: tela.y },
        anchorOrigin: { horizontal: "LEFT", vertical: "CENTER" },
        transformOrigin: { horizontal: "LEFT", vertical: "CENTER" },
        disableClickAway: true,
      });
      log("menu aberto ancorado", tokenId, url);
      return true;
    } catch (e) {
      ultimoErroMenu = `ancorado: ${e instanceof Error ? e.message : String(e)}`;
      console.warn("[Degraus] popover ancorado falhou, tentando central", e);
    }
  }
  // Fallback: popover central da tela.
  try {
    const [w, h] = await Promise.all([
      OBR.viewport.getWidth().catch(() => 1200),
      OBR.viewport.getHeight().catch(() => 800),
    ]);
    await OBR.popover.open({
      id: MENU_ID, url, width: largura, height: altura,
      anchorReference: "POSITION",
      anchorPosition: { left: Math.max(8, w / 2 - largura / 2), top: Math.max(8, h / 2 - altura / 2) },
      anchorOrigin: { horizontal: "LEFT", vertical: "TOP" },
      transformOrigin: { horizontal: "LEFT", vertical: "TOP" },
      disableClickAway: true,
    });
    log("menu aberto (fallback central)", tokenId, url);
    return true;
  } catch (e) {
    ultimoErroMenu = `central: ${e instanceof Error ? e.message : String(e)}`;
    console.warn("[Degraus] popover central também falhou", e);
    return false;
  }
}


let ultimoDiagIgnorada = "";
let quandoDiagIgnorada = 0;
function diagnosticarIgnorada(motivo: string) {
  // Observável sem spam: no máximo 1 aviso a cada 8s por motivo.
  const agora = Date.now();
  if (motivo === ultimoDiagIgnorada && agora - quandoDiagIgnorada < 8000) return;
  ultimoDiagIgnorada = motivo; quandoDiagIgnorada = agora;
  log("seleção ignorada em combate:", motivo);
  void OBR.notification.show(`Degraus: menu não abriu — ${motivo}.`, "WARNING").catch(() => undefined);
}

/** Marca o token como agindo, foca a câmera de todos e abre o menu de ações. */
async function ativarToken(id: string, forcar = false) {
  const combate = await lerCombate();
  if (combate.agindoId !== id) {
    combate.agindoId = id;
    await salvarCombate(combate);
    const items = await OBR.scene.items.getItems((i) => i.id === id).catch(() => []);
    const token = items[0];
    const dpi = (await OBR.scene.grid.getDpi().catch(() => 150)) || 150;
    if (token) {
      const { x, y } = token.position;
      await OBR.broadcast.sendMessage(CANAL_CAMERA, { x, y, dpi }, { destination: "REMOTE" }).catch(() => undefined);
      void focarCamera(x, y, dpi);
    }
  }
  if (menuAbertoPara === id && !forcar) return;
  if (forcar) menuAbertoPara = null;
  if (timerDiagnostico) clearTimeout(timerDiagnostico);
  const alvoDiag = id;
  timerDiagnostico = setTimeout(() => {
    if (menuAbertoPara === alvoDiag) return;
    void (async () => {
      const c = await lerCombate();
      const nome = c.combatentes.find((x) => x.tokenId === alvoDiag)?.nome ?? alvoDiag;
      const motivo = ultimoErroMenu || "popover não confirmou abertura";
      log("diagnóstico menu não abriu", { alvoDiag, motivo, agindoId: c.agindoId, menuAbertoPara });
      await OBR.notification.show(
        `Degraus: menu de ${nome} não abriu (${motivo}; agindo=${c.agindoId ?? "—"}). Use Agir no botão direito ou o botão Menu na aba Iniciativa.`,
        "WARNING",
      ).catch(() => undefined);
    })();
  }, 1000);
  menuAbertoPara = (await abrirPopoverAncorado(urlBase({ menu: id }), id)) ? id : null;
  if (!menuAbertoPara) {
    // O popover pode falhar enquanto o menu de contexto ainda fecha (Agir):
    // uma segunda tentativa curta resolve sem o jogador perceber.
    await new Promise((r) => setTimeout(r, 400));
    menuAbertoPara = (await abrirPopoverAncorado(urlBase({ menu: id }), id)) ? id : null;
  }
  if (menuAbertoPara === id && timerDiagnostico) { clearTimeout(timerDiagnostico); timerDiagnostico = null; }
}

async function tratarSelecao(selecao: string[] | undefined) {
  const combate = await lerCombate();
  const id = selecao && selecao.length === 1 ? selecao[0] : null;

  // Mira (etapa 3): próximo token selecionado vira alvo; área marca o raio.
  // Não mexe em agindoId nem na câmera — mira/reação não brigam com ela.
  if (combate.ativo && combate.pendente?.aguardando === "mira" && id && id !== combate.pendente.atacanteId) {
    const alvoCombatente = combate.combatentes.find((c) => c.tokenId === id);
    if (alvoCombatente) {
      const items = await OBR.scene.items.getItems(
        (i) => i.layer === "CHARACTER" || i.layer === "MOUNT").catch(() => []);
      const centro = items.find((i) => i.id === id)?.position;
      const dpi = (await OBR.scene.grid.getDpi().catch(() => 150)) || 150;
      const tipoGrade = await OBR.scene.grid.getType().catch(() => "SQUARE" as TipoGrade);
      let alvoIds = [id];
      if (combate.pendente.areaRaioQ > 0 && centro) {
        alvoIds = combate.combatentes
          .filter((c) => c.tokenId !== combate.pendente!.atacanteId)
          .filter((c) => {
            const pos = items.find((i) => i.id === c.tokenId)?.position;
            return pos && distanciaEspacos(centro, pos, dpi, tipoGrade) <= combate.pendente!.areaRaioQ + 0.5;
          })
          .map((c) => c.tokenId);
        if (!alvoIds.includes(id)) alvoIds.unshift(id);
      }
      combate.pendente.aguardando = "reacao";
      combate.pendente.alvoIds = alvoIds;
      combate.alvosIds = alvoIds;
      combate.alvoId = alvoIds[0] ?? null;
      await salvarCombate(combate);
      menuAbertoPara = (await abrirPopoverAncorado(urlBase({ reacao: alvoIds[0] }), alvoIds[0]))
        ? `reacao:${alvoIds[0]}` : null;
      return;
    }
  }
  // Durante mira/reação/crítico, clicar fora não cancela a ação nem a vez.
  if (combate.ativo && combate.pendente) return;
  const motivo = motivoSelecaoIgnorada(combate, id);
  if (motivo) {
    if (menuAbertoPara) { menuAbertoPara = null; await OBR.popover.close(MENU_ID).catch(() => undefined); }
    if (combate.ativo && combate.agindoId && id !== combate.agindoId) {
      combate.agindoId = null;
      combate.auraMovimentoId = null;
      await salvarCombate(combate);
    }
    // Só diagnostica seleção de token em combate (clicar fora é fluxo normal).
    if (combate.ativo && id) diagnosticarIgnorada(motivo);
    return;
  }
  await ativarToken(id!);
}


// ---------------- Ferramenta de combate (v0.3.4) ----------------
// O evento de seleção não chega de forma confiável, então a ferramenta
// própria captura o clique direto no mapa durante o combate.
const FERRAMENTA_ID = "com.degrausdedados/ferramenta-combate";
const MODO_ID = "com.degrausdedados/modo-agir";
let ferramentaAnterior: string | null = null;
let ferramentaNossaAtiva = false;

async function sincronizarFerramenta(combate: EstadoCombate) {
  try {
    const ativa = await OBR.tool.getActiveTool().catch(() => "");
    if (combate.ativo && ativa !== FERRAMENTA_ID) {
      if (ativa) ferramentaAnterior = ativa;
      await OBR.tool.activateTool(FERRAMENTA_ID);
      await OBR.tool.activateMode(FERRAMENTA_ID, MODO_ID).catch(() => undefined);
      ferramentaNossaAtiva = true;
      log("ferramenta de combate ativada");
    } else if (!combate.ativo && ativa === FERRAMENTA_ID) {
      // Volta para a ferramenta que o jogador usava; sem registro, a de
      // movimento/seleção nativa é o destino natural fora de combate.
      const destino = ferramentaAnterior && ferramentaAnterior !== FERRAMENTA_ID
        ? ferramentaAnterior : "rodeo.owlbear.tool/move";
      await OBR.tool.activateTool(destino).catch(() => undefined);
      ferramentaNossaAtiva = false;
      log("ferramenta de combate desativada, voltou para", destino);
    }
  } catch (e) {
    console.warn("[Degraus] sincronizar ferramenta falhou", e);
  }
}

/** Clique da ferramenta de combate no mapa. Retorna true = clique consumido. */
async function cliqueFerramenta(clique: { x: number; y: number }, alvoDiretoId?: string): Promise<boolean> {
  const combate = await lerCombate();
  const items = await OBR.scene.items.getItems(
    (i) => i.layer === "CHARACTER" || i.layer === "MOUNT").catch(() => []);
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
      await OBR.popover.open({
        id: "com.degrausdedados/ficha-popover",
        url: urlBase({ token: sobClique.tokenId, aba: "ficha" }),
        width: 420, height: 640,
      }).catch(() => undefined);
      return true;
    }
    return false;
  }

  // Mira em andamento: o clique escolhe o alvo, mesmo caminho da seleção.
  if (combate.pendente?.aguardando === "mira") {
    if (sobClique) { await tratarSelecao([sobClique.tokenId]); return true; }
    return true; // clique fora durante a mira não cancela a ação
  }
  if (combate.pendente) return true;

  if (!sobClique) {
    // Clicar fora devolve as exclamações a todos os viáveis.
    if (combate.agindoId || menuAbertoPara) {
      combate.agindoId = null;
      combate.auraMovimentoId = null;
      await salvarCombate(combate);
      menuAbertoPara = null;
      await OBR.popover.close(MENU_ID).catch(() => undefined);
      log("clique fora: vez devolvida ao grupo");
    }
    return true;
  }

  const motivo = motivoSelecaoIgnorada(combate, sobClique.tokenId);
  if (motivo) { diagnosticarIgnorada(motivo); return true; }
  await ativarToken(sobClique.tokenId, true);
  return true;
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
  const combate = await lerCombate();
  const r = adicionarAoGrupo(combate, entradas, grupo);
  await salvarCombate(r.estado);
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
    ferramentaNossaAtiva = id === FERRAMENTA_ID;
    if (id && id !== FERRAMENTA_ID) ferramentaAnterior = id;
  });

  // Microfunções do botão direito, inclusive seleção múltipla (ferramenta
  // de seleção natural do Owlbear + botão direito no grupo selecionado).
  const filtroTokens = {
    min: 1,
    some: [
      { key: "layer", value: "CHARACTER", coordinator: "||" as const },
      { key: "layer", value: "MOUNT" },
    ],
  };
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
      void adicionarSelecionadosAoGrupo(context.items, "inimigos")
        .catch((e) => console.warn("[Degraus] adicionar ameaças falhou", e));
    },
  });
  void OBR.contextMenu.create({
    id: "com.degrausdedados/criar-ficha-menu",
    icons: [{
      icon: urlPagina("icon.svg"),
      label: "Criar ficha — Degraus de Dados",
      filter: { min: 1, max: 1, every: [{ key: "layer", value: "CHARACTER" }] },
    }],
    onClick(context, elementId) {
      const item = context.items[0];
      if (!item) return;
      // Sem ficha: a aba Ficha já abre na criação guiada; com ficha, abre a ficha.
      void OBR.popover.open({
        id: "com.degrausdedados/ficha-popover",
        url: urlBase({ token: item.id, aba: "ficha" }),
        width: 420, height: 640, anchorElementId: elementId,
      }).catch(() => undefined);
    },
  });
}

OBR.onReady(() => {
  registrarFerramentaEMenus();
  void OBR.contextMenu.create({
    id: "com.degrausdedados/ficha-menu",
    icons: [
      {
        icon: urlPagina("icon.svg"),
        label: "Ficha Degraus de Dados",
        filter: { min: 1, max: 1, every: [{ key: "layer", value: "CHARACTER" }] },
      },
    ],
    onClick(context, elementId) {
      const item = context.items[0];
      if (!item) return;
      void OBR.popover.open({
        id: "com.degrausdedados/ficha-popover",
        url: urlBase({ token: item.id, aba: "ficha" }),
        width: 420,
        height: 640,
        anchorElementId: elementId,
      });
    },
  });

  // Plano B (Ilbert): "Agir" no botão direito — insere na iniciativa se
  // preciso e abre o menu, sem depender do evento de seleção.
  void OBR.contextMenu.create({
    id: "com.degrausdedados/agir-menu",
    icons: [
      {
        icon: urlPagina("icon.svg"),
        label: "Agir — Degraus de Dados",
        filter: { min: 1, max: 1, every: [{ key: "layer", value: "CHARACTER" }] },
      },
    ],
    onClick(context) {
      const item = context.items[0];
      if (!item) return;
      void (async () => {
        const ficha = normalizarFicha(item.metadata[FICHA_KEY], item.name);
        const combate = await lerCombate();
        if (!combate.ativo) {
          // Fora de combate: abre a ficha (talentos clicáveis ficam lá).
          await OBR.popover.open({
            id: "com.degrausdedados/ficha-popover",
            url: urlBase({ token: item.id, aba: "ficha" }),
            width: 420, height: 640,
          }).catch(() => undefined);
          return;
        }
        let quem = combate.combatentes.find((c) => c.tokenId === item.id);
        if (!quem) {
          if (!ficha) {
            await OBR.notification.show(
              `Degraus: ${item.name} não tem ficha — crie a ficha antes de inserir na iniciativa.`,
              "WARNING").catch(() => undefined);
            return;
          }
          quem = {
            tokenId: item.id, nome: ficha.nome || item.name,
            grupo: ficha.tipo === "ameaca" ? "inimigos" : "aliados",
            agiu: false, chefe: ficha.categoria === "chefe",
          };
          combate.combatentes.push(quem);
          await salvarCombate(combate);
          await OBR.notification.show(
            `Degraus: ${quem.nome} inserido na iniciativa (${rotuloGrupo(quem.grupo)}).`,
            "INFO").catch(() => undefined);
        }
        const motivo = motivoSelecaoIgnorada(await lerCombate(), item.id);
        if (motivo) { diagnosticarIgnorada(motivo); return; }
        // Respiro para o menu de contexto fechar antes do popover abrir;
        // forcar=true porque menuAbertoPara pode estar preso de tentativa anterior.
        await new Promise((r) => setTimeout(r, 200));
        await ativarToken(item.id, true);
      })().catch((e) => console.warn("[Degraus] erro no Agir", e));
    },
  });

  OBR.broadcast.onMessage(CANAL_ROLAGENS, (e) => {
    const m = e.data as { texto: string; autor?: string };
    if (m && typeof m.texto === "string") {
      void OBR.notification.show(m.autor ? `${m.autor}: ${m.texto}` : m.texto, "INFO").catch(() => undefined);
    }
  });

  OBR.broadcast.onMessage(CANAL_CAMERA, (e) => {
    const m = e.data as { x: number; y: number; dpi: number };
    if (m && typeof m.x === "number" && typeof m.y === "number") {
      void focarCamera(m.x, m.y, m.dpi || 150);
    }
  });

  // Serializa o tratamento de seleção: eventos rápidos não se atropelam
  // lendo/gravando o estado de combate fora de ordem.
  let filaSelecao: Promise<void> = Promise.resolve();
  const enfileirarSelecao = (selecao: string[] | undefined) => {
    filaSelecao = filaSelecao
      .then(() => tratarSelecao(selecao))
      .catch((e) => console.warn("[Degraus] erro ao tratar seleção", e));
  };
  let ultimaSelecao = "";
  const receberSelecao = (sel: string[] | undefined, origem: string) => {
    const chave = (sel ?? []).join(",");
    if (chave === ultimaSelecao) return;
    ultimaSelecao = chave;
    log("seleção mudou", origem, sel);
    enfileirarSelecao(sel);
  };
  OBR.player.onChange((player) => receberSelecao(player.selection, "player"));
  // party.onChange também traz a seleção do próprio jogador em alguns clientes.
  OBR.party.onChange((players) => {
    const eu = players.find((p) => p.id === OBR.player.id);
    if (eu) receberSelecao(eu.selection, "party");
  });
  void OBR.player.getSelection().then((sel) => receberSelecao(sel, "inicial")).catch(() => undefined);
  // Rede de segurança: se nenhum onChange disparar a seleção (sintoma dos
  // testes), o polling leve em combate percebe a troca em até ~0,7s.
  setInterval(() => {
    void (async () => {
      const combate = await lerCombate();
      if (!combate.ativo) return;
      const sel = await OBR.player.getSelection().catch(() => undefined);
      receberSelecao(sel, "polling");
    })();
  }, 700);
  OBR.scene.items.onChange(() => agendarSincronizacao());
  OBR.room.onMetadataChange(() => {
    agendarSincronizacao();
    void lerCombate().then((c) => sincronizarFerramenta(c));
  });
  OBR.scene.onReadyChange(() => agendarSincronizacao());
  agendarSincronizacao();
  void lerCombate().then((c) => sincronizarFerramenta(c));
});

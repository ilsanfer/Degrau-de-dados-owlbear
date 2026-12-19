import OBR from "@owlbear-rodeo/sdk";
import { distanciaQuadrados, viaveis } from "./combate-logic";
import { sincronizarIndicadores } from "./indicadores";
import {
  CANAL_CAMERA, CANAL_ROLAGENS, COMBATE_KEY, EstadoCombate, FICHA_KEY, Ficha,
  normalizarCombate, normalizarFicha,
} from "./model";

// Página de fundo (etapa 2): menu de contexto da ficha, notificações de
// rolagem, indicadores desenhados nos tokens (só o cliente do GM sincroniza),
// menu contextual ao selecionar token em combate e câmera sincronizada.

const MENU_ID = "com.degrausdedados/menu-token";
const URL_PUBLICADA = "https://ilsanfer.github.io/Degrau-de-dados-owlbear/index.html";
// URL da página da extensão: deriva da própria página de fundo; se o iframe
// vier com base estranha (about:srcdoc/blob), cai para a URL publicada —
// era uma causa provável do popover cinza em branco no teste v0.3.0.
const urlBase = () => {
  try {
    const u = new URL("index.html", document.baseURI);
    if (u.protocol === "https:" || u.protocol === "http:") return u.toString();
  } catch { /* cai para a publicada */ }
  return URL_PUBLICADA;
};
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
  const dpi = await OBR.scene.grid.getDpi().catch(() => 150);
  await sincronizarIndicadores(combate, fichas, dpi || 150).catch(() => undefined);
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
    console.warn("[Degraus] popover central também falhou", e);
    return false;
  }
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
      let alvoIds = [id];
      if (combate.pendente.areaRaioQ > 0 && centro) {
        alvoIds = combate.combatentes
          .filter((c) => c.tokenId !== combate.pendente!.atacanteId)
          .filter((c) => {
            const pos = items.find((i) => i.id === c.tokenId)?.position;
            return pos && distanciaQuadrados(centro, pos, dpi) <= combate.pendente!.areaRaioQ + 0.5;
          })
          .map((c) => c.tokenId);
        if (!alvoIds.includes(id)) alvoIds.unshift(id);
      }
      combate.pendente.aguardando = "reacao";
      combate.pendente.alvoIds = alvoIds;
      combate.alvosIds = alvoIds;
      combate.alvoId = alvoIds[0] ?? null;
      await salvarCombate(combate);
      menuAbertoPara = (await abrirPopoverAncorado(`${urlBase()}?reacao=${encodeURIComponent(alvoIds[0])}`, alvoIds[0]))
        ? `reacao:${alvoIds[0]}` : null;
      return;
    }
  }
  // Durante mira/reação/crítico, clicar fora não cancela a ação nem a vez.
  if (combate.ativo && combate.pendente) return;
  const podeAgir = !!id && viaveis(combate).some((c) => c.tokenId === id);

  if (!combate.ativo || !id || !podeAgir) {
    // Clicar fora / selecionar outro: fecha o menu e devolve as exclamações.
    if (menuAbertoPara) { menuAbertoPara = null; await OBR.popover.close(MENU_ID).catch(() => undefined); }
    if (combate.ativo && combate.agindoId) {
      combate.agindoId = null;
      combate.auraMovimentoId = null;
      await salvarCombate(combate);
    }
    return;
  }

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
  if (menuAbertoPara !== id) {
    // Só marca como aberto se abriu de verdade; senão o próximo clique tenta de novo.
    menuAbertoPara = (await abrirPopoverAncorado(`${urlBase()}?menu=${encodeURIComponent(id)}`, id)) ? id : null;
  }
}

OBR.onReady(() => {
  void OBR.contextMenu.create({
    id: "com.degrausdedados/ficha-menu",
    icons: [
      {
        icon: new URL("icon.svg", document.baseURI).toString(),
        label: "Ficha Degraus de Dados",
        filter: { min: 1, max: 1, every: [{ key: "layer", value: "CHARACTER" }] },
      },
    ],
    onClick(context, elementId) {
      const item = context.items[0];
      if (!item) return;
      void OBR.popover.open({
        id: "com.degrausdedados/ficha-popover",
        url: `${urlBase()}?token=${encodeURIComponent(item.id)}&aba=ficha`,
        width: 420,
        height: 640,
        anchorElementId: elementId,
      });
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
  OBR.player.onChange((player) => { log("seleção mudou", player.selection); enfileirarSelecao(player.selection); });
  void OBR.player.getSelection().then((sel) => { if (sel?.length) enfileirarSelecao(sel); }).catch(() => undefined);
  OBR.scene.items.onChange(() => agendarSincronizacao());
  OBR.room.onMetadataChange(() => agendarSincronizacao());
  OBR.scene.onReadyChange(() => agendarSincronizacao());
  agendarSincronizacao();
});

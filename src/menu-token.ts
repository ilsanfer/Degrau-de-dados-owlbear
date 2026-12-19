// Abertura do popover do menu do token — caminho único, compartilhado pela
// página de fundo (ferramenta de combate, Agir) e pelo painel (botão Menu).
import OBR from "@owlbear-rodeo/sdk";
import { urlPagina } from "./versao";

export const MENU_TOKEN_ID = "com.degrausdedados/menu-token";
export const REACAO_TOKEN_ID = "com.degrausdedados/reacao-token";

/**
 * Abre o menu ancorado ao token; se a âncora falhar, abre no centro da tela.
 * `params` escolhe a tela: { menu: tokenId } ou { reacao: tokenId }.
 * Menu e reação têm ids de popover distintos e abrir um fecha o outro:
 * reabrir o MESMO id com URL nova pode manter a página antiga no Owlbear
 * (reação abrindo na tela velha do menu, v0.4.2).
 * Retorna true se o popover confirmou a abertura.
 */
export async function abrirMenuToken(
  tokenId: string, params: Record<string, string>,
): Promise<boolean> {
  const url = urlPagina("index.html", params);
  const popoverId = params.reacao ? REACAO_TOKEN_ID : MENU_TOKEN_ID;
  const outroId = params.reacao ? MENU_TOKEN_ID : REACAO_TOKEN_ID;
  await OBR.popover.close(outroId).catch(() => undefined);
  const items = await OBR.scene.items.getItems((i) => i.id === tokenId).catch(() => []);
  const token = items[0];
  const tela = token
    ? await OBR.viewport.transformPoint(token.position).catch(() => null)
    : null;
  // disableClickAway: o clique que escolhe o token não pode fechar o menu
  // que ele mesmo acabou de abrir.
  if (tela && Number.isFinite(tela.x) && Number.isFinite(tela.y)) {
    try {
      await OBR.popover.open({
        id: popoverId, url, width: 310, height: 540,
        anchorReference: "POSITION",
        anchorPosition: { left: tela.x + 40, top: tela.y },
        anchorOrigin: { horizontal: "LEFT", vertical: "CENTER" },
        transformOrigin: { horizontal: "LEFT", vertical: "CENTER" },
        disableClickAway: true,
      });
      return true;
    } catch (e) {
      console.warn("[Degraus] popover ancorado falhou, tentando central", e);
    }
  }
  try {
    const [w, h] = await Promise.all([
      OBR.viewport.getWidth().catch(() => 1200),
      OBR.viewport.getHeight().catch(() => 800),
    ]);
    await OBR.popover.open({
      id: popoverId, url, width: 310, height: 540,
      anchorReference: "POSITION",
      anchorPosition: { left: Math.max(8, w / 2 - 155), top: Math.max(8, h / 2 - 270) },
      anchorOrigin: { horizontal: "LEFT", vertical: "TOP" },
      transformOrigin: { horizontal: "LEFT", vertical: "TOP" },
      disableClickAway: true,
    });
    return true;
  } catch (e) {
    console.warn("[Degraus] popover do menu não abriu", e);
    return false;
  }
}

/** Fecha menu e reação: o Fechar nunca depende de saber qual está aberto. */
export async function fecharMenuToken(): Promise<void> {
  await Promise.all([
    OBR.popover.close(MENU_TOKEN_ID).catch((e) =>
      console.warn("[Degraus] fechar popover do menu falhou", e)),
    OBR.popover.close(REACAO_TOKEN_ID).catch((e) =>
      console.warn("[Degraus] fechar popover da reação falhou", e)),
  ]);
}

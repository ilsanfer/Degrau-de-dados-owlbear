// Cartão de resultado no canto inferior da tela — a firula do Ilbert, sem
// exagero: total grande, dados e grau, some sozinho em poucos segundos.
// Quem rolou abre o seu; os outros clientes abrem pelo broadcast do evento
// (página de fundo). O conteúdo viaja na URL do popover (?resultado=...),
// validado de novo na renderização (main.ts) — nada de estado novo.
import OBR from "@owlbear-rodeo/sdk";
import type { ResumoRolagem } from "./model";
import { urlPagina } from "./versao";

export const RESULTADO_POPOVER_ID = "com.degrausdedados/resultado-rolagem";
const DURACAO_MS = 6000;
let timerFechar: ReturnType<typeof setTimeout> | null = null;

/** Abre (ou substitui) o cartão no canto inferior direito e agenda o fecho. */
export async function mostrarResultadoCanto(resumo: ResumoRolagem): Promise<void> {
  if (!OBR.isAvailable) return;
  const url = urlPagina("index.html", {
    resultado: "1",
    titulo: resumo.titulo.slice(0, 80),
    total: String(resumo.total),
    detalhe: resumo.detalhe.slice(0, 160),
    ...(resumo.grau ? { grau: resumo.grau } : {}),
    ...(resumo.via ? { via: resumo.via } : {}),
  });
  const [largura, altura] = await Promise.all([
    OBR.viewport.getWidth().catch(() => 1200),
    OBR.viewport.getHeight().catch(() => 800),
  ]);
  try {
    await OBR.popover.open({
      id: RESULTADO_POPOVER_ID,
      url,
      width: 300,
      height: 118,
      anchorReference: "POSITION",
      anchorPosition: { left: Math.max(8, largura - 16), top: Math.max(8, altura - 16) },
      anchorOrigin: { horizontal: "RIGHT", vertical: "BOTTOM" },
      transformOrigin: { horizontal: "RIGHT", vertical: "BOTTOM" },
      // Sem disableClickAway: clicar fora dispensa o cartão.
    });
  } catch (e) {
    console.warn("[Degraus] cartão de resultado não abriu", e);
    return;
  }
  if (timerFechar) clearTimeout(timerFechar);
  timerFechar = setTimeout(() => {
    timerFechar = null;
    void OBR.popover.close(RESULTADO_POPOVER_ID).catch(() => undefined);
  }, DURACAO_MS);
}

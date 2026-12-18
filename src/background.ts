import OBR from "@owlbear-rodeo/sdk";
import { CANAL_ROLAGENS } from "./model";

// Página de fundo: registra o menu de contexto do token e anuncia rolagens
// de outros jogadores como notificação, mesmo com o painel fechado.

OBR.onReady(() => {
  void OBR.contextMenu.create({
    id: "com.degrausdedados/ficha-menu",
    icons: [
      {
        icon: "https://ilsanfer.github.io/Degrau-de-dados-owlbear/icon.svg",
        label: "Ficha Degraus de Dados",
        filter: {
          min: 1,
          max: 1,
          every: [{ key: "layer", value: "CHARACTER" }],
        },
      },
    ],
    onClick(context, elementId) {
      const item = context.items[0];
      if (!item) return;
      void OBR.popover.open({
        id: "com.degrausdedados/ficha-popover",
        url: `https://ilsanfer.github.io/Degrau-de-dados-owlbear/index.html?token=${encodeURIComponent(item.id)}&aba=ficha`,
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
});

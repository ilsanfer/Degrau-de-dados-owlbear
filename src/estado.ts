// Adaptadores do estado compartilhado: Owlbear (metadados da sala/token) e
// demo local fora do Owlbear. As operações nomeadas vivem em estado-core.ts.
import OBR from "@owlbear-rodeo/sdk";
import { EstadoCompartilhado, ErroEstado, descreverErro } from "./estado-core";
import type { DepsEstado, Estado, GradeInfo, TokenInfo } from "./estado-core";
import {
  CANAL_ROLAGENS, CHAT_KEY, CHAT_TETO, COMBATE_KEY, CONFIG_KEY, FICHA_KEY,
  combatePadrao, configPadrao, fichaInvocado, fichaPadrao, normalizarChat,
  normalizarCombate, normalizarConfig, normalizarFicha,
} from "./model";
import type { ConfigMesa, EstadoCombate, EventoChat, Ficha, Grupo, ResumoRolagem } from "./model";
import { adicionarAoGrupo } from "./combate-logic";

export { ErroEstado, carregarInicial, descreverErro } from "./estado-core";
export type { Estado, GradeInfo, TokenInfo };

/**
 * Raio do token em espaços: imagem (largura/altura ÷ dpi da imagem) vezes a
 * escala do item. Token 1×1 = 0.5; token grande encostado tem centro longe,
 * e o alcance precisa descontar isso (ver distanciaEntreTokens).
 */
export function raioEspacosDoItem(item: {
  scale?: { x: number; y: number };
  image?: { width: number; height: number };
  grid?: { dpi: number };
}): number {
  const escalaX = Math.abs(item.scale?.x ?? 1) || 1;
  const escalaY = Math.abs(item.scale?.y ?? 1) || 1;
  const dpiImagem = item.grid?.dpi;
  if (item.image && dpiImagem && dpiImagem > 0) {
    const largura = (item.image.width / dpiImagem) * escalaX;
    const altura = (item.image.height / dpiImagem) * escalaY;
    return Math.max(0.5, Math.max(largura, altura) / 2);
  }
  return Math.max(0.5, Math.max(escalaX, escalaY) / 2);
}

function depsOwlbear(): DepsEstado {
  return {
    lerMetadadosSala: async () => (await OBR.room.getMetadata()) as Record<string, unknown>,
    gravarMetadadosSala: (patch) => OBR.room.setMetadata(patch),
    lerItem: async (tokenId) => {
      const items = await OBR.scene.items.getItems((i) => i.id === tokenId);
      const item = items[0];
      return item ? { nome: item.name, metadata: item.metadata as Record<string, unknown> } : null;
    },
    gravarFichaItem: async (tokenId, ficha) => {
      const items = await OBR.scene.items.getItems((i) => i.id === tokenId);
      if (!items.length) throw new ErroEstado("token não encontrado na cena");
      await OBR.scene.items.updateItems(items, (drafts) => {
        for (const d of drafts) d.metadata[FICHA_KEY] = ficha;
      });
    },
    nomeJogador: () => OBR.player.getName(),
    notificarErro: async (texto) => { await OBR.notification.show(texto, "ERROR"); },
    transmitirEvento: (evento) =>
      OBR.broadcast.sendMessage(CANAL_ROLAGENS, evento, { destination: "REMOTE" }),
    notificarEvento: async (texto) => { await OBR.notification.show(texto, "INFO"); },
  };
}

class ObrEstado extends EstadoCompartilhado {
  constructor() { super(depsOwlbear()); }

  override async ehGM(): Promise<boolean> {
    return (await OBR.player.getRole()) === "GM";
  }

  override async listarTokens(): Promise<TokenInfo[]> {
    // Cena ainda não pronta rejeita com objeto cru do host; embrulha em
    // erro legível. Quem chama (boot) trata e recarrega no onReadyChange.
    const items = await OBR.scene.items.getItems((i) => i.layer === "CHARACTER" || i.layer === "MOUNT")
      .catch((e) => { throw new ErroEstado(`listar tokens da cena: ${descreverErro(e)}`); });
    return items.map((i) => ({
      id: i.id,
      nome: i.name,
      ficha: normalizarFicha(i.metadata[FICHA_KEY], i.name),
      posicao: { x: i.position.x, y: i.position.y },
      raioEspacos: raioEspacosDoItem(i as Parameters<typeof raioEspacosDoItem>[0]),
    }));
  }

  override onTokensChange(cb: () => void): void {
    OBR.scene.items.onChange(() => cb());
    OBR.scene.onReadyChange(() => cb());
  }

  override async getGrade(): Promise<GradeInfo> {
    // Mesmo padrão do background: cada leitura da grade tem fallback,
    // para cena não pronta nunca derrubar quem só quer abrir o painel.
    const [dpi, opacidade, tipo] = await Promise.all([
      OBR.scene.grid.getDpi().catch(() => null),
      OBR.scene.grid.getOpacity().catch(() => 1),
      OBR.scene.grid.getType().catch(() => "SQUARE" as GradeInfo["tipo"]),
    ]);
    // Grade desligada no Owlbear = opacidade 0; aí o menu não filtra por
    // alcance. Dpi ilegível também não filtra: chutar 150 numa cena com
    // outro dpi escondia Atacar com alvo adjacente (sintoma v0.4.1).
    return { dpi: dpi || 150, temGrade: opacidade > 0 && !!dpi, tipo };
  }

  override onCombateChange(cb: (c: EstadoCombate) => void): void {
    OBR.room.onMetadataChange((meta) => cb(normalizarCombate(meta[COMBATE_KEY])));
  }

  override onChatChange(cb: (chat: EventoChat[]) => void): void {
    OBR.room.onMetadataChange((meta) => cb(normalizarChat(meta[CHAT_KEY])));
  }

  override onConfigChange(cb: (config: ConfigMesa) => void): void {
    OBR.room.onMetadataChange((meta) => cb(normalizarConfig(meta[CONFIG_KEY])));
  }
}

// ---------- Modo demo (fora do Owlbear): dados locais p/ testar a UI ----------

const DEMO_KEY = "degraus-demo-v1";

interface DemoData {
  tokens: TokenInfo[];
  combate: EstadoCombate;
  chat?: EventoChat[];
  config?: ConfigMesa;
}

function demoInicial(): DemoData {
  const melpomene = fichaPadrao("Melpomene");
  melpomene.ancestralidade = "Familiar";
  melpomene.atributos = { FOR: 12, DES: 11, INT: 10, VON: 12 };
  melpomene.pv = { atual: 17, max: 17 };
  melpomene.pm = { atual: 10, max: 10 };
  return {
    tokens: [
      { id: "demo-invocado", nome: "O Invocado", ficha: fichaInvocado(), posicao: { x: 0, y: 0 } },
      { id: "demo-melpomene", nome: "Melpomene", ficha: melpomene, posicao: { x: 300, y: 0 } },
      { id: "demo-bandido", nome: "Bandido (sem ficha)", ficha: null, posicao: { x: 150, y: 0 } },
    ],
    combate: combatePadrao(),
  };
}

class DemoEstado implements Estado {
  demo = true;
  private data: DemoData;
  private tokenCbs: Array<() => void> = [];
  private combateCbs: Array<(c: EstadoCombate) => void> = [];
  private chatCbs: Array<(c: EventoChat[]) => void> = [];
  private configCbs: Array<(c: ConfigMesa) => void> = [];

  constructor() {
    try {
      const raw = localStorage.getItem(DEMO_KEY);
      this.data = raw ? (JSON.parse(raw) as DemoData) : demoInicial();
      this.data.combate = normalizarCombate(this.data.combate);
      this.data.config = normalizarConfig(this.data.config);
      for (const t of this.data.tokens) {
        if (t.ficha) t.ficha = normalizarFicha(t.ficha, t.nome);
      }
    } catch {
      this.data = demoInicial();
    }
  }

  private persist() {
    try {
      localStorage.setItem(DEMO_KEY, JSON.stringify(this.data));
    } catch {
      /* armazenamento indisponível: segue em memória */
    }
  }

  async ehGM(): Promise<boolean> { return true; } // demo: selo GM
  async getGrade(): Promise<GradeInfo> { return { dpi: 150, temGrade: true, tipo: "SQUARE" }; }
  async listarTokens(): Promise<TokenInfo[]> { return structuredClone(this.data.tokens); }
  onTokensChange(cb: () => void): void { this.tokenCbs.push(cb); }
  async getCombate(): Promise<EstadoCombate> { return structuredClone(this.data.combate); }
  onCombateChange(cb: (c: EstadoCombate) => void): void { this.combateCbs.push(cb); }
  async getChat(): Promise<EventoChat[]> { return structuredClone(this.data.chat ?? []); }
  onChatChange(cb: (chat: EventoChat[]) => void): void { this.chatCbs.push(cb); }
  async getConfig(): Promise<ConfigMesa> { return structuredClone(this.data.config ?? configPadrao()); }
  onConfigChange(cb: (config: ConfigMesa) => void): void { this.configCbs.push(cb); }
  async definirDados3d(ligado: boolean): Promise<ConfigMesa> {
    this.data.config = { ...(this.data.config ?? configPadrao()), dados3d: ligado };
    this.persist();
    this.configCbs.forEach((cb) => cb(structuredClone(this.data.config!)));
    return structuredClone(this.data.config);
  }

  async atualizarCombate(_rotulo: string, mut: (c: EstadoCombate) => void): Promise<EstadoCombate> {
    const combate = normalizarCombate(structuredClone(this.data.combate));
    mut(combate);
    this.data.combate = combate;
    this.persist();
    this.combateCbs.forEach((cb) => cb(structuredClone(combate)));
    return structuredClone(combate);
  }

  marcarAgindo(tokenId: string): Promise<EstadoCombate> {
    return this.atualizarCombate("marcar quem está agindo", (c) => { c.agindoId = tokenId; });
  }

  devolverVez(): Promise<EstadoCombate> {
    return this.atualizarCombate("devolver a vez ao grupo", (c) => {
      c.agindoId = null;
      c.auraMovimentoId = null;
    });
  }

  async adicionarCombatentes(
    entradas: Array<{ tokenId: string; nome: string; chefe?: boolean }>, grupo: Grupo,
  ) {
    let resultado: ReturnType<typeof adicionarAoGrupo> | null = null;
    const estado = await this.atualizarCombate("adicionar combatentes ao grupo", (c) => {
      resultado = adicionarAoGrupo(c, entradas, grupo);
      Object.assign(c, resultado.estado);
    });
    const r = resultado!;
    return { estado, adicionados: r.adicionados, movidos: r.movidos, jaEstavam: r.jaEstavam };
  }

  limparPendente(rotulo: string): Promise<EstadoCombate> {
    return this.atualizarCombate(rotulo, (c) => {
      c.pendente = null;
      c.alvosIds = [];
    });
  }

  async atualizarFicha(tokenId: string, _rotulo: string, mut: (f: Ficha) => void): Promise<Ficha> {
    const t = this.data.tokens.find((x) => x.id === tokenId);
    if (!t) throw new ErroEstado("token não encontrado na cena");
    const ficha = normalizarFicha(structuredClone(t.ficha), t.nome);
    if (!ficha) throw new ErroEstado("token sem ficha");
    mut(ficha);
    t.ficha = ficha;
    t.nome = ficha.nome || t.nome;
    this.persist();
    this.tokenCbs.forEach((cb) => cb());
    return structuredClone(ficha);
  }

  async substituirFicha(tokenId: string, ficha: Ficha): Promise<void> {
    const t = this.data.tokens.find((x) => x.id === tokenId);
    if (!t) throw new ErroEstado("token não encontrado na cena");
    t.ficha = structuredClone(ficha);
    t.nome = ficha.nome || t.nome;
    this.persist();
    this.tokenCbs.forEach((cb) => cb());
  }

  async registrarEvento(texto: string, tipo = "rolagem", resultado?: ResumoRolagem): Promise<EventoChat> {
    const evento: EventoChat = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      quando: Date.now(), tipo, texto, autor: "demo",
      ...(resultado ? { resultado } : {}),
    };
    this.data.chat = [...(this.data.chat ?? []), evento].slice(-CHAT_TETO);
    this.persist();
    this.chatCbs.forEach((cb) => cb(structuredClone(this.data.chat!)));
    return evento;
  }
}

export function criarEstado(): Estado {
  return OBR.isAvailable ? new ObrEstado() : new DemoEstado();
}

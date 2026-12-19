import OBR from "@owlbear-rodeo/sdk";
import {
  CANAL_ROLAGENS,
  CHAT_KEY,
  CHAT_TETO,
  COMBATE_KEY,
  FICHA_KEY,
  EstadoCombate,
  EventoChat,
  Ficha,
  combatePadrao,
  fichaInvocado,
  fichaPadrao,
  normalizarChat,
  normalizarCombate,
  normalizarFicha,
} from "./model";

export interface TokenInfo {
  id: string;
  nome: string;
  ficha: Ficha | null;
  posicao?: { x: number; y: number };
}

import type { TipoGrade } from "./combate-logic";

export interface GradeInfo { dpi: number; temGrade: boolean; tipo: TipoGrade }

export interface MensagemRolagem {
  id: string;
  texto: string;
  autor?: string;
  quando: number;
}

export interface Store {
  demo: boolean;
  listarTokens(): Promise<TokenInfo[]>;
  salvarFicha(tokenId: string, ficha: Ficha): Promise<void>;
  onTokensChange(cb: () => void): void;
  getCombate(): Promise<EstadoCombate>;
  salvarCombate(c: EstadoCombate): Promise<void>;
  onCombateChange(cb: (c: EstadoCombate) => void): void;
  anunciarRolagem(texto: string, tipo?: string): Promise<void>;
  getChat(): Promise<EventoChat[]>;
  onChatChange(cb: (chat: EventoChat[]) => void): void;
  onRolagemRemota(cb: (m: MensagemRolagem) => void): void;
  ehGM(): Promise<boolean>;
  getGrade(): Promise<GradeInfo>;
}

class ObrStore implements Store {
  demo = false;
  async ehGM(): Promise<boolean> {
    return (await OBR.player.getRole().catch(() => "PLAYER")) === "GM";
  }

  async listarTokens(): Promise<TokenInfo[]> {
    const items = await OBR.scene.items.getItems((i) => i.layer === "CHARACTER" || i.layer === "MOUNT");
    return items.map((i) => ({
      id: i.id,
      nome: i.name,
      ficha: normalizarFicha(i.metadata[FICHA_KEY], i.name),
      posicao: { x: i.position.x, y: i.position.y },
    }));
  }

  async salvarFicha(tokenId: string, ficha: Ficha): Promise<void> {
    const items = await OBR.scene.items.getItems((i) => i.id === tokenId);
    await OBR.scene.items.updateItems(items, (drafts) => {
      for (const d of drafts) {
        d.metadata[FICHA_KEY] = ficha;
      }
    });
  }

  onTokensChange(cb: () => void): void {
    OBR.scene.items.onChange(() => cb());
    OBR.scene.onReadyChange(() => cb());
  }

  async getGrade(): Promise<GradeInfo> {
    const [dpi, opacidade, tipo] = await Promise.all([
      OBR.scene.grid.getDpi().catch(() => 150),
      OBR.scene.grid.getOpacity().catch(() => 1),
      OBR.scene.grid.getType().catch(() => "SQUARE" as TipoGrade),
    ]);
    // Grade desligada no Owlbear = opacidade 0; aí o menu não filtra por alcance.
    return { dpi: dpi || 150, temGrade: opacidade > 0, tipo };
  }

  async getCombate(): Promise<EstadoCombate> {
    const meta = await OBR.room.getMetadata();
    return normalizarCombate(meta[COMBATE_KEY]);
  }

  async salvarCombate(c: EstadoCombate): Promise<void> {
    await OBR.room.setMetadata({ [COMBATE_KEY]: c });
  }

  onCombateChange(cb: (c: EstadoCombate) => void): void {
    OBR.room.onMetadataChange((meta) => cb(normalizarCombate(meta[COMBATE_KEY])));
  }

  async getChat(): Promise<EventoChat[]> {
    const meta = await OBR.room.getMetadata().catch(() => ({}));
    return normalizarChat((meta as Record<string, unknown>)[CHAT_KEY]);
  }
  onChatChange(cb: (chat: EventoChat[]) => void): void {
    OBR.room.onMetadataChange((meta) => cb(normalizarChat((meta as Record<string, unknown>)[CHAT_KEY])));
  }
  /** Registra no chat persistente da sala (teto CHAT_TETO) + notificação discreta. */
  async anunciarRolagem(texto: string, tipo = "rolagem"): Promise<void> {
    const autor = await OBR.player.getName().catch(() => undefined);
    const evento: EventoChat = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      quando: Date.now(), tipo, texto, autor,
    };
    const chat = [...(await this.getChat()), evento].slice(-CHAT_TETO);
    await OBR.room.setMetadata({ [CHAT_KEY]: chat }).catch(() => undefined);
    await OBR.broadcast.sendMessage(CANAL_ROLAGENS, evento, { destination: "REMOTE" }).catch(() => undefined);
    await OBR.notification.show(texto, "INFO").catch(() => undefined);
  }

  onRolagemRemota(cb: (m: MensagemRolagem) => void): void {
    OBR.broadcast.onMessage(CANAL_ROLAGENS, (e) => {
      const m = e.data as MensagemRolagem;
      if (m && typeof m.texto === "string") cb(m);
    });
  }
}

// ---------- Modo demo (fora do Owlbear): dados locais p/ testar a UI ----------

const DEMO_KEY = "degraus-demo-v1";

interface DemoData {
  tokens: TokenInfo[];
  combate: EstadoCombate;
  chat?: EventoChat[];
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

class DemoStore implements Store {
  demo = true;
  async ehGM(): Promise<boolean> { return true; } // demo: selo GM
  async getGrade(): Promise<GradeInfo> { return { dpi: 150, temGrade: true, tipo: "SQUARE" }; }
  private data: DemoData;
  private tokenCbs: Array<() => void> = [];
  private combateCbs: Array<(c: EstadoCombate) => void> = [];
  private chatCbs: Array<(c: EventoChat[]) => void> = [];

  constructor() {
    try {
      const raw = localStorage.getItem(DEMO_KEY);
      this.data = raw ? (JSON.parse(raw) as DemoData) : demoInicial();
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

  async listarTokens(): Promise<TokenInfo[]> {
    return structuredClone(this.data.tokens);
  }

  async salvarFicha(tokenId: string, ficha: Ficha): Promise<void> {
    const t = this.data.tokens.find((x) => x.id === tokenId);
    if (t) {
      t.ficha = structuredClone(ficha);
      t.nome = ficha.nome || t.nome;
    }
    this.persist();
    this.tokenCbs.forEach((cb) => cb());
  }

  onTokensChange(cb: () => void): void {
    this.tokenCbs.push(cb);
  }

  async getCombate(): Promise<EstadoCombate> {
    return structuredClone(this.data.combate);
  }

  async salvarCombate(c: EstadoCombate): Promise<void> {
    this.data.combate = structuredClone(c);
    this.persist();
    this.combateCbs.forEach((cb) => cb(structuredClone(c)));
  }

  onCombateChange(cb: (c: EstadoCombate) => void): void {
    this.combateCbs.push(cb);
  }

  async getChat(): Promise<EventoChat[]> { return structuredClone(this.data.chat ?? []); }
  onChatChange(cb: (chat: EventoChat[]) => void): void { this.chatCbs.push(cb); }
  async anunciarRolagem(texto: string, tipo = "rolagem"): Promise<void> {
    const evento: EventoChat = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, quando: Date.now(), tipo, texto, autor: "demo" };
    this.data.chat = [...(this.data.chat ?? []), evento].slice(-CHAT_TETO);
    this.persist();
    this.chatCbs.forEach((cb) => cb(structuredClone(this.data.chat!)));
  }

  onRolagemRemota(_cb: (m: MensagemRolagem) => void): void {
    /* demo: ninguém remoto */
  }
}

export function criarStore(): Store {
  return OBR.isAvailable ? new ObrStore() : new DemoStore();
}

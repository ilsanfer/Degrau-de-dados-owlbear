import OBR from "@owlbear-rodeo/sdk";
import {
  CANAL_ROLAGENS,
  COMBATE_KEY,
  FICHA_KEY,
  EstadoCombate,
  Ficha,
  combatePadrao,
  fichaInvocado,
  fichaPadrao,
  normalizarCombate,
  normalizarFicha,
} from "./model";

export interface TokenInfo {
  id: string;
  nome: string;
  ficha: Ficha | null;
}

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
  anunciarRolagem(texto: string): Promise<void>;
  onRolagemRemota(cb: (m: MensagemRolagem) => void): void;
}

class ObrStore implements Store {
  demo = false;

  async listarTokens(): Promise<TokenInfo[]> {
    const items = await OBR.scene.items.getItems((i) => i.layer === "CHARACTER" || i.layer === "MOUNT");
    return items.map((i) => ({
      id: i.id,
      nome: i.name,
      ficha: normalizarFicha(i.metadata[FICHA_KEY], i.name),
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

  async anunciarRolagem(texto: string): Promise<void> {
    const autor = await OBR.player.getName().catch(() => undefined);
    const msg: MensagemRolagem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      texto,
      autor,
      quando: Date.now(),
    };
    await OBR.broadcast.sendMessage(CANAL_ROLAGENS, msg, { destination: "REMOTE" });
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
}

function demoInicial(): DemoData {
  const melpomene = fichaPadrao("Melpomene");
  melpomene.ancestralidade = "Familiar";
  melpomene.atributos = { FOR: 12, DES: 11, INT: 10, VON: 12 };
  melpomene.pv = { atual: 17, max: 17 };
  melpomene.pm = { atual: 10, max: 10 };
  return {
    tokens: [
      { id: "demo-invocado", nome: "O Invocado", ficha: fichaInvocado() },
      { id: "demo-melpomene", nome: "Melpomene", ficha: melpomene },
      { id: "demo-bandido", nome: "Bandido (sem ficha)", ficha: null },
    ],
    combate: combatePadrao(),
  };
}

class DemoStore implements Store {
  demo = true;
  private data: DemoData;
  private tokenCbs: Array<() => void> = [];
  private combateCbs: Array<(c: EstadoCombate) => void> = [];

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

  async anunciarRolagem(_texto: string): Promise<void> {
    /* demo: sem sala, o log local já registra */
  }

  onRolagemRemota(_cb: (m: MensagemRolagem) => void): void {
    /* demo: ninguém remoto */
  }
}

export function criarStore(): Store {
  return OBR.isAvailable ? new ObrStore() : new DemoStore();
}

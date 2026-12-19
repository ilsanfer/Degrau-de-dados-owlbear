// Núcleo do módulo único de estado compartilhado (combate, fichas e chat),
// sem dependência do Owlbear: as operações recebem as dependências de
// leitura/escrita de metadados, o que as torna testáveis fora da sala.
//
// Toda escrita é uma operação nomeada que relê os metadados imediatamente
// antes de gravar e aplica só o delta sobre a cópia fresca — nunca grava um
// objeto inteiro montado a partir de estado local possivelmente velho.
// Falha de gravação é visível (notificação de erro) e propagada a quem
// chamou; nada aqui engole erro em silêncio.
//
// Limite honesto: os metadados do Owlbear não têm transação. Relêr e aplicar
// o delta reduz a janela de corrida a quase nada, mas dois clientes gravando
// no mesmo instante ainda podem se sobrescrever — o último vence.
import { adicionarAoGrupo } from "./combate-logic.ts";
import type { TipoGrade } from "./combate-logic.ts";
import {
  CHAT_KEY, CHAT_TETO, COMBATE_KEY, CONFIG_KEY, FICHA_KEY,
  combatePadrao, configPadrao, normalizarChat,
  normalizarCombate, normalizarConfig, normalizarFicha,
} from "./model.ts";
import type { ConfigMesa, EstadoCombate, EventoChat, Ficha, Grupo, ResumoRolagem } from "./model.ts";

export interface TokenInfo {
  id: string;
  nome: string;
  ficha: Ficha | null;
  posicao?: { x: number; y: number };
  /** Raio do token em espaços da grade (0.5 = 1 espaço; 1 = 2×2). */
  raioEspacos?: number;
}

export interface GradeInfo { dpi: number; temGrade: boolean; tipo: TipoGrade }

export class ErroEstado extends Error {}

/**
 * Descreve um erro qualquer de forma legível. O SDK do Owlbear rejeita
 * promessas com o objeto cru vindo do host (não é Error), então
 * String(e) vira "[object Object]" — foi o sintoma da regressão v0.4.0.
 */
export function descreverErro(e: unknown): string {
  if (e instanceof Error) return e.message || e.name;
  if (typeof e === "string") return e;
  if (e && typeof e === "object") {
    const o = e as Record<string, unknown>;
    const partes = [o.message, o.name, o.code, o.error]
      .filter((v): v is string => typeof v === "string" && v.length > 0);
    if (partes.length) return [...new Set(partes)].join(" · ");
    try {
      const json = JSON.stringify(e);
      if (json && json !== "{}") return json;
    } catch { /* objeto circular: cai para o genérico */ }
  }
  return "erro desconhecido (veja o console)";
}

export const GRADE_PADRAO: GradeInfo = { dpi: 150, temGrade: true, tipo: "SQUARE" };

export interface CargaInicial {
  ehGM: boolean;
  grade: GradeInfo;
  combate: EstadoCombate;
  chat: EventoChat[];
  config: ConfigMesa;
  tokens: TokenInfo[];
  /** Falhas parciais já descritas; vazio = carregou tudo. */
  erros: string[];
}

/**
 * Carga inicial do painel: cada leitura é independente e uma falha não
 * derruba as outras. Na v0.4.0 o boot era sequencial — se a grade (cena
 * ainda não pronta) rejeitasse, os tokens nunca eram listados e o painel
 * abria vazio com "[object Object]". Primário: carregar tudo em paralelo;
 * plano B: fallback por item + erro descrito para o aviso.
 */
export async function carregarInicial(estado: Estado): Promise<CargaInicial> {
  const rotulos = ["papel do jogador", "grade da cena", "combate", "chat", "configuração", "tokens da cena"];
  const [gm, grade, combate, chat, config, tokens] = await Promise.allSettled([
    estado.ehGM(), estado.getGrade(), estado.getCombate(), estado.getChat(),
    estado.getConfig(), estado.listarTokens(),
  ]);
  const resultados = [gm, grade, combate, chat, config, tokens];
  const erros = resultados.flatMap((r, i) =>
    r.status === "rejected" ? [`${rotulos[i]}: ${descreverErro(r.reason)}`] : []);
  return {
    ehGM: gm.status === "fulfilled" ? gm.value : false,
    grade: grade.status === "fulfilled" ? grade.value : { ...GRADE_PADRAO },
    combate: combate.status === "fulfilled" ? combate.value : combatePadrao(),
    chat: chat.status === "fulfilled" ? chat.value : [],
    config: config.status === "fulfilled" ? config.value : configPadrao(),
    tokens: tokens.status === "fulfilled" ? tokens.value : [],
    erros,
  };
}

export interface Estado {
  demo: boolean;
  listarTokens(): Promise<TokenInfo[]>;
  onTokensChange(cb: () => void): void;
  ehGM(): Promise<boolean>;
  getGrade(): Promise<GradeInfo>;
  getCombate(): Promise<EstadoCombate>;
  onCombateChange(cb: (c: EstadoCombate) => void): void;
  getChat(): Promise<EventoChat[]>;
  onChatChange(cb: (chat: EventoChat[]) => void): void;
  getConfig(): Promise<ConfigMesa>;
  onConfigChange(cb: (config: ConfigMesa) => void): void;
  /** Liga/desliga os dados 3D (Dice+) para a mesa inteira. */
  definirDados3d(ligado: boolean): Promise<ConfigMesa>;
  /** Operação nomeada sobre o combate: relê, aplica o delta, grava. */
  atualizarCombate(rotulo: string, mut: (c: EstadoCombate) => void): Promise<EstadoCombate>;
  marcarAgindo(tokenId: string): Promise<EstadoCombate>;
  devolverVez(): Promise<EstadoCombate>;
  adicionarCombatentes(
    entradas: Array<{ tokenId: string; nome: string; chefe?: boolean }>, grupo: Grupo,
  ): Promise<{ estado: EstadoCombate; adicionados: number; movidos: number; jaEstavam: number }>;
  /** Limpa a ação pendente (cancelamento ou destrave do mestre). */
  limparPendente(rotulo: string): Promise<EstadoCombate>;
  /** Operação nomeada sobre uma ficha: relê o token, aplica o delta, grava. */
  atualizarFicha(tokenId: string, rotulo: string, mut: (f: Ficha) => void): Promise<Ficha>;
  /** Cria/substitui a ficha inteira (criação guiada e preset). */
  substituirFicha(tokenId: string, ficha: Ficha): Promise<void>;
  /**
   * Registra evento no chat persistente e anuncia para a sala. Com
   * `resultado`, o anúncio é o cartão no canto da tela (sem notificação
   * duplicada); sem, é a notificação de texto de sempre.
   */
  registrarEvento(texto: string, tipo?: string, resultado?: ResumoRolagem): Promise<EventoChat>;
}

/** Dependências de escrita/leitura de metadados (injetáveis para teste). */
export interface DepsEstado {
  lerMetadadosSala(): Promise<Record<string, unknown>>;
  gravarMetadadosSala(patch: Record<string, unknown>): Promise<void>;
  lerItem(tokenId: string): Promise<{ nome: string; metadata: Record<string, unknown> } | null>;
  gravarFichaItem(tokenId: string, ficha: Ficha): Promise<void>;
  nomeJogador(): Promise<string | undefined>;
  notificarErro(texto: string): Promise<void>;
  transmitirEvento(evento: EventoChat): Promise<void>;
  notificarEvento(texto: string): Promise<void>;
}

export class EstadoCompartilhado implements Estado {
  demo = false;
  private deps: DepsEstado;

  constructor(deps: DepsEstado) {
    this.deps = deps;
  }

  /** Executa uma escrita; falha vira notificação visível + erro propagado. */
  private async escrever<T>(rotulo: string, fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (e) {
      const detalhe = descreverErro(e);
      console.error(`[Degraus] falha ao ${rotulo}:`, e);
      await this.deps.notificarErro(`Degraus: falha ao ${rotulo} (${detalhe}). Nada foi salvo.`).catch((erroAviso) => {
        console.error("[Degraus] nem a notificação de erro saiu:", erroAviso);
      });
      throw e instanceof ErroEstado ? e : new ErroEstado(`falha ao ${rotulo}: ${detalhe}`);
    }
  }

  async ehGM(): Promise<boolean> { throw new ErroEstado("adaptador não implementou ehGM"); }

  async listarTokens(): Promise<TokenInfo[]> { throw new ErroEstado("adaptador não implementou listarTokens"); }

  onTokensChange(_cb: () => void): void { throw new ErroEstado("adaptador não implementou onTokensChange"); }

  async getGrade(): Promise<GradeInfo> { throw new ErroEstado("adaptador não implementou getGrade"); }

  async getCombate(): Promise<EstadoCombate> {
    const meta = await this.deps.lerMetadadosSala();
    return normalizarCombate(meta[COMBATE_KEY]);
  }

  onCombateChange(_cb: (c: EstadoCombate) => void): void { throw new ErroEstado("adaptador não implementou onCombateChange"); }

  async getChat(): Promise<EventoChat[]> {
    const meta = await this.deps.lerMetadadosSala();
    return normalizarChat(meta[CHAT_KEY]);
  }

  onChatChange(_cb: (chat: EventoChat[]) => void): void { throw new ErroEstado("adaptador não implementou onChatChange"); }

  async getConfig(): Promise<ConfigMesa> {
    const meta = await this.deps.lerMetadadosSala();
    return normalizarConfig(meta[CONFIG_KEY]);
  }

  onConfigChange(_cb: (config: ConfigMesa) => void): void { throw new ErroEstado("adaptador não implementou onConfigChange"); }

  definirDados3d(ligado: boolean): Promise<ConfigMesa> {
    return this.escrever(ligado ? "ligar os dados 3D" : "desligar os dados 3D", async () => {
      const meta = await this.deps.lerMetadadosSala();
      const config = { ...normalizarConfig(meta[CONFIG_KEY]), dados3d: ligado };
      await this.deps.gravarMetadadosSala({ [CONFIG_KEY]: config });
      return config;
    });
  }

  atualizarCombate(rotulo: string, mut: (c: EstadoCombate) => void): Promise<EstadoCombate> {
    return this.escrever(rotulo, async () => {
      const meta = await this.deps.lerMetadadosSala();
      const combate = normalizarCombate(meta[COMBATE_KEY]);
      mut(combate);
      await this.deps.gravarMetadadosSala({ [COMBATE_KEY]: combate });
      return combate;
    });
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

  atualizarFicha(tokenId: string, rotulo: string, mut: (f: Ficha) => void): Promise<Ficha> {
    return this.escrever(rotulo, async () => {
      const item = await this.deps.lerItem(tokenId);
      if (!item) throw new ErroEstado("token não encontrado na cena");
      const ficha = normalizarFicha(item.metadata[FICHA_KEY], item.nome);
      if (!ficha) throw new ErroEstado("token sem ficha");
      mut(ficha);
      await this.deps.gravarFichaItem(tokenId, ficha);
      return ficha;
    });
  }

  substituirFicha(tokenId: string, ficha: Ficha): Promise<void> {
    return this.escrever("salvar a ficha", () => this.deps.gravarFichaItem(tokenId, ficha));
  }

  registrarEvento(texto: string, tipo = "rolagem", resultado?: ResumoRolagem): Promise<EventoChat> {
    return this.escrever("registrar no chat da mesa", async () => {
      const autor = await this.deps.nomeJogador();
      const evento: EventoChat = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        quando: Date.now(), tipo, texto, autor,
        ...(resultado ? { resultado } : {}),
      };
      const meta = await this.deps.lerMetadadosSala();
      const chat = [...normalizarChat(meta[CHAT_KEY]), evento].slice(-CHAT_TETO);
      await this.deps.gravarMetadadosSala({ [CHAT_KEY]: chat });
      // Anúncio é cortesia: se falhar, o evento já está salvo no chat.
      await this.deps.transmitirEvento(evento).catch((e) =>
        console.warn("[Degraus] broadcast do evento falhou (chat salvo):", e));
      // Com resultado, o cartão no canto é o anúncio (quem rolou mostra o
      // seu; os outros clientes mostram pelo broadcast). Notificar também
      // duplicaria o mesmo número na tela.
      if (!resultado) {
        await this.deps.notificarEvento(texto).catch((e) =>
          console.warn("[Degraus] notificação do evento falhou (chat salvo):", e));
      }
      return evento;
    });
  }
}


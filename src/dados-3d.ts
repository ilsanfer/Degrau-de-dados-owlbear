// Dados 3D via Dice+ — suporte comandado, nunca interface paralela.
//
// Nosso plugin manda: pede a rolagem por broadcast com showResults:false
// (o popup do Dice+ não abre; quem mostra o resultado é a nossa UI) e usa
// o resultado estruturado na resolução. Dice+ ausente, erro ou timeout =
// fallback para a rolagem calculada de sempre, sem travar a mesa e sem
// guardar estado de jogo no suporte. Protocolo documentado em
// https://dice-plus.missinglinkdev.com/learn-more#extension-integration
// (lido em 2026-12-19): ready-check e validação respondem no mesmo canal;
// resultado/erro vêm em {source}/roll-result e {source}/roll-error.

import { rolarDado } from "./logic.ts";
import type { Rng } from "./logic.ts";

/** Canal de broadcast injetável (Owlbear em produção, falso em teste). */
export interface CanalBroadcast {
  enviar(canal: string, dados: unknown, destino: "ALL" | "REMOTE" | "LOCAL"): Promise<void>;
  ouvir(canal: string, cb: (dados: unknown) => void): () => void;
}

export interface PedidoRolagem {
  /** Faces de cada dado, na ordem (ex.: escada +1 = [8, 10]). */
  faces: number[];
  modificador?: number;
  /** Nome do personagem: vira rollAs no Dice+ (exibição, máx. 40). */
  personagem?: string;
}

export interface ResultadoDados {
  dados: number[]; // valores individuais, na ordem dos grupos do Dice+
  modificador: number;
  total: number;
  notacao: string;
  via: "dice-plus" | "calculada";
}

export const FONTE_DICE = "com.degrausdedados";
const CANAL_PRONTO = "dice-plus/isReady";
const CANAL_PEDIDO = "dice-plus/roll-request";

/** Notação Dice+ a partir das faces: [8,10] +2 → "1d8+1d10+2"; [8,8] → "2d8". */
export function notacaoDados(faces: number[], modificador = 0): string {
  const grupos: Array<{ faces: number; qtd: number }> = [];
  for (const f of faces) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.faces === f) ultimo.qtd += 1;
    else grupos.push({ faces: f, qtd: 1 });
  }
  const base = grupos.map((g) => `${g.qtd}d${g.faces}`).join("+");
  if (!modificador) return base;
  return `${base}${modificador > 0 ? "+" : "-"}${Math.abs(modificador)}`;
}

function facesValidas(faces: number[]): boolean {
  return faces.length > 0 && faces.length <= 20
    && faces.every((f) => Number.isInteger(f) && f >= 2 && f <= 1000);
}

/**
 * Extrai os dados individuais do resultado estruturado do Dice+.
 * Formato documentado: result.groups[] (ordem da notação), cada grupo com
 * dice[] {value, kept} e total dos mantidos; result.totalValue é o final.
 * Retorna null se o formato não bate com o pedido (quem chama cai para a
 * rolagem calculada — nunca inventa número a partir de payload estranho).
 */
export function extrairDadosResultado(
  payload: unknown, faces: number[], modificador = 0,
): ResultadoDados | null {
  if (!payload || typeof payload !== "object") return null;
  const result = (payload as Record<string, unknown>).result;
  if (!result || typeof result !== "object") return null;
  const r = result as Record<string, unknown>;
  const totalValue = typeof r.totalValue === "number" ? r.totalValue : null;
  const grupos = Array.isArray(r.groups) ? r.groups : [];
  const dados: number[] = [];
  for (const grupoBruto of grupos) {
    if (!grupoBruto || typeof grupoBruto !== "object") return null;
    const grupo = grupoBruto as Record<string, unknown>;
    if (grupo.isCondensed) return null; // agregado: sem dados individuais
    const lista = Array.isArray(grupo.dice) ? grupo.dice : [];
    for (const dadoBruto of lista) {
      if (!dadoBruto || typeof dadoBruto !== "object") return null;
      const dado = dadoBruto as Record<string, unknown>;
      if (dado.kept === false) continue;
      // Face de texto (label) não soma no total do Dice+; nossa notação
      // nunca pede isso — se vier, o payload não é o que pedimos.
      if (typeof dado.label === "string" && dado.label) return null;
      if (typeof dado.value !== "number" || !Number.isInteger(dado.value)) return null;
      dados.push(dado.value);
    }
  }
  if (dados.length !== faces.length) return null;
  // Cada valor precisa caber no seu dado (grupos vêm na ordem da notação;
  // dentro de um grupo de faces iguais a ordem não importa).
  const ordenadosPedido = [...faces].sort((a, b) => a - b);
  const ordenadosDados = [...dados].sort((a, b) => a - b);
  if (ordenadosDados.some((v, i) => v < 1 || v > ordenadosPedido[i])) return null;
  const total = dados.reduce((a, b) => a + b, 0) + modificador;
  if (totalValue !== null && totalValue !== total) return null;
  return { dados, modificador, total, notacao: notacaoDados(faces, modificador), via: "dice-plus" };
}

export interface OpcoesRolador3D {
  /** Configuração da mesa: dados 3D ligados? (padrão: ligados) */
  habilitado?: () => boolean;
  /** Identidade do jogador que pede (playerId/playerName do protocolo). */
  jogador?: () => Promise<{ id: string; nome: string }>;
  timeoutProntoMs?: number; // padrão 1000 (exemplo da doc do Dice+)
  timeoutRolagemMs?: number; // padrão 10000 (animação 3D demora)
  cacheProntoMs?: number; // padrão 60000
  cacheAusenteMs?: number; // padrão 15000
  agora?: () => number;
  novoId?: () => string;
  fonte?: string;
  rng?: Rng;
}

interface Pendente {
  resolve: (r: ResultadoDados | null) => void;
  faces: number[];
  modificador: number;
  timer: ReturnType<typeof setTimeout>;
}

/**
 * Cliente Dice+ com ready-check em cache, correlação por rollId e timeout
 * por rolagem. Uma instância por página; os ouvintes registram uma vez só.
 * Respostas duplicadas (vários clientes Dice+ na sala) são ignoradas após
 * a primeira — a física é determinística, o resultado é o mesmo.
 */
export class RoladorDados3D {
  private canal: CanalBroadcast;
  private opcoes: Required<Omit<OpcoesRolador3D, "habilitado" | "jogador">>
    & Pick<OpcoesRolador3D, "habilitado" | "jogador">;
  private ouvindo = false;
  private prontoCache: { presente: boolean; ate: number } | null = null;
  private prontoEmAndamento: Promise<boolean> | null = null;
  private esperandoPronto = new Map<string, (presente: boolean) => void>();
  private pendentes = new Map<string, Pendente>();

  constructor(canal: CanalBroadcast, opcoes: OpcoesRolador3D = {}) {
    this.canal = canal;
    let seq = 0;
    this.opcoes = {
      timeoutProntoMs: 1000,
      timeoutRolagemMs: 10000,
      cacheProntoMs: 60000,
      cacheAusenteMs: 15000,
      agora: () => Date.now(),
      novoId: () => `degraus-${Date.now().toString(36)}-${(++seq).toString(36)}${Math.random().toString(36).slice(2, 8)}`,
      fonte: FONTE_DICE,
      rng: Math.random,
      ...opcoes,
    };
  }

  private garantirOuvintes() {
    if (this.ouvindo) return;
    this.ouvindo = true;
    const fonte = this.opcoes.fonte;
    this.canal.ouvir(CANAL_PRONTO, (dados) => {
      if (!dados || typeof dados !== "object") return;
      const d = dados as Record<string, unknown>;
      // Pedido e resposta dividem o canal: resposta é quem traz `ready`.
      if (!("ready" in d) || typeof d.requestId !== "string") return;
      const resolve = this.esperandoPronto.get(d.requestId);
      if (resolve) {
        this.esperandoPronto.delete(d.requestId);
        resolve(d.ready === true);
      }
    });
    this.canal.ouvir(`${fonte}/roll-result`, (dados) => {
      if (!dados || typeof dados !== "object") return;
      const rollId = (dados as Record<string, unknown>).rollId;
      if (typeof rollId !== "string") return;
      const pendente = this.pendentes.get(rollId);
      if (!pendente) return; // duplicada ou atrasada: primeira vence
      this.pendentes.delete(rollId);
      clearTimeout(pendente.timer);
      pendente.resolve(extrairDadosResultado(dados, pendente.faces, pendente.modificador));
    });
    this.canal.ouvir(`${fonte}/roll-error`, (dados) => {
      if (!dados || typeof dados !== "object") return;
      const d = dados as Record<string, unknown>;
      // warning:true = a rolagem foi, só parte do pedido foi ignorada.
      if (d.warning === true) return;
      if (typeof d.rollId !== "string") return;
      const pendente = this.pendentes.get(d.rollId);
      if (!pendente) return;
      this.pendentes.delete(d.rollId);
      clearTimeout(pendente.timer);
      console.warn("[Degraus] Dice+ recusou a rolagem, usando calculada:", d.error);
      pendente.resolve(null);
    });
  }

  /** Dice+ está na sala? Ready-check com cache; nunca lança. */
  async verificarPresenca(forcar = false): Promise<boolean> {
    const agora = this.opcoes.agora();
    if (!forcar && this.prontoCache && agora < this.prontoCache.ate) {
      return this.prontoCache.presente;
    }
    if (this.prontoEmAndamento) return this.prontoEmAndamento;
    this.garantirOuvintes();
    const requestId = this.opcoes.novoId();
    this.prontoEmAndamento = (async () => {
      const presente = await new Promise<boolean>((resolve) => {
        const timer = setTimeout(() => {
          this.esperandoPronto.delete(requestId);
          resolve(false);
        }, this.opcoes.timeoutProntoMs);
        this.esperandoPronto.set(requestId, (p) => {
          clearTimeout(timer);
          resolve(p);
        });
        void this.canal.enviar(CANAL_PRONTO, { requestId, timestamp: this.opcoes.agora() }, "ALL")
          .catch(() => {
            clearTimeout(timer);
            this.esperandoPronto.delete(requestId);
            resolve(false);
          });
      });
      this.prontoCache = {
        presente,
        ate: this.opcoes.agora() + (presente ? this.opcoes.cacheProntoMs : this.opcoes.cacheAusenteMs),
      };
      this.prontoEmAndamento = null;
      return presente;
    })();
    return this.prontoEmAndamento;
  }

  /**
   * Rola pelo Dice+ ou retorna null (desligado, ausente, erro, timeout ou
   * payload estranho) para quem chama usar a rolagem calculada. Nunca
   * lança e nunca rola duas vezes: um pedido, uma resposta ou o fallback.
   */
  async rolar(pedido: PedidoRolagem): Promise<ResultadoDados | null> {
    const faces = pedido.faces;
    const modificador = Math.trunc(pedido.modificador ?? 0) || 0;
    if (!facesValidas(faces)) return null;
    if (this.opcoes.habilitado && !this.opcoes.habilitado()) return null;
    if (!(await this.verificarPresenca())) return null;
    this.garantirOuvintes();
    const rollId = this.opcoes.novoId();
    const jogador = await (this.opcoes.jogador?.() ?? Promise.resolve({ id: "", nome: "" }))
      .catch(() => ({ id: "", nome: "" }));
    const resultado = new Promise<ResultadoDados | null>((resolve) => {
      const timer = setTimeout(() => {
        this.pendentes.delete(rollId);
        console.warn("[Degraus] Dice+ não respondeu a tempo, usando rolagem calculada.");
        // Timeout pode ser Dice+ que saiu da sala: revalida na próxima.
        this.prontoCache = null;
        resolve(null);
      }, this.opcoes.timeoutRolagemMs);
      this.pendentes.set(rollId, { resolve, faces, modificador, timer });
    });
    const payload: Record<string, unknown> = {
      rollId,
      playerId: jogador.id,
      playerName: jogador.nome,
      rollTarget: "everyone",
      diceNotation: notacaoDados(faces, modificador),
      showResults: false, // popup deles não abre; resultado é nosso
      timestamp: this.opcoes.agora(),
      source: this.opcoes.fonte,
    };
    const rollAs = pedido.personagem?.trim().slice(0, 40);
    if (rollAs) payload.rollAs = rollAs;
    // Payload mínimo, muito abaixo do teto de broadcast (16 KB no nosso
    // desenho): nenhum estado de jogo vai para o suporte.
    try {
      await this.canal.enviar(CANAL_PEDIDO, payload, "ALL");
    } catch (e) {
      const pendente = this.pendentes.get(rollId);
      if (pendente) {
        this.pendentes.delete(rollId);
        clearTimeout(pendente.timer);
        pendente.resolve(null);
      }
      console.warn("[Degraus] enviar pedido ao Dice+ falhou, usando calculada:", e);
    }
    return resultado;
  }

  /** Primário Dice+, plano B calculada — o caminho único de toda rolagem. */
  async rolarComFallback(pedido: PedidoRolagem): Promise<ResultadoDados> {
    const via3d = await this.rolar(pedido);
    if (via3d) return via3d;
    const modificador = Math.trunc(pedido.modificador ?? 0) || 0;
    const dados = pedido.faces.map((f) => rolarDado(f, this.opcoes.rng));
    return {
      dados,
      modificador,
      total: dados.reduce((a, b) => a + b, 0) + modificador,
      notacao: notacaoDados(pedido.faces, modificador),
      via: "calculada",
    };
  }
}

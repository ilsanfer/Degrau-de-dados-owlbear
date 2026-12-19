import { CATEGORIAS, KITS, pvPmMaximos } from "./config.ts";
import type { CategoriaAmeaca } from "./config.ts";

export const FICHA_KEY = "com.degrausdedados/ficha";
export const COMBATE_KEY = "com.degrausdedados/combate";
export const CANAL_ROLAGENS = "com.degrausdedados/rolagens";
export const CANAL_CAMERA = "com.degrausdedados/camera";
export const INDICADOR_KEY = "com.degrausdedados/indicador";
export const CHAT_KEY = "com.degrausdedados/chat";
export const CHAT_TETO = 200;

export const ATRIBUTOS = ["FOR", "DES", "INT", "VON"] as const;
export type Atributo = (typeof ATRIBUTOS)[number];
export type { CategoriaAmeaca };

export interface Talento {
  id: string; nome: string; gatilho: string; acao: string;
  custoPm: number; escalavel: boolean; custoPa: number; custoPar: number;
  teste: Atributo | ""; alcance: string; efeito: string; contrapartida: string;
}
export interface Modulo { nome: string; efeito: string; personalizado?: boolean }
export interface Equipamento {
  id: string; kind: "arma" | "defesa" | "item"; nome: string; equipado: boolean;
  tipoArma?: "leve" | "pesada" | "desarmado"; atributo?: Atributo; dadoDano?: number;
  alcance?: string; empunhadura?: string;
  tipoDefesa?: "armadura-leve" | "armadura-pesada" | "escudo-leve" | "escudo-pesado";
  dadoBloqueio?: number | null; modulos: Modulo[]; quantidade?: number; descricao?: string;
}
export interface Ficha {
  versao: 2; tipo: "personagem" | "ameaca"; categoria?: CategoriaAmeaca;
  nome: string; ancestralidade: string; origem: string; profissao: string;
  nivel: number; xp: number; atributos: Record<Atributo, number>;
  pv: { atual: number; max: number }; pm: { atual: number; max: number };
  pa: number; par: number; divida: number;
  /** Condições ativas; Sangrando repetido = marcas (fonte única do sangramento). */
  condicoes: string[];
  cicatrizes: number; riqueza: number; dadoRiqueza: number;
  /** Bloqueios gratuitos do escudo já usados neste ciclo de turno. */
  bloqueiosGratisUsados?: number;
  talentos: Talento[]; equipamentos: Equipamento[]; notas: string;
}

let seq = 0;
export function novoId(prefixo: string): string {
  return `${prefixo}-${Date.now().toString(36)}-${(++seq).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
export function talentoVazio(nome = ""): Talento {
  return { id: novoId("tal"), nome, gatilho: "", acao: "", custoPm: 0, escalavel: false, custoPa: 0, custoPar: 0, teste: "", alcance: "", efeito: "", contrapartida: "" };
}
export function equipamentoDoKit(chave: string): Equipamento {
  const base = { id: novoId("eq"), equipado: true, modulos: [] as Modulo[] };
  switch (chave) {
    case "arma-leve": return { ...base, kind: "arma", nome: "Arma leve", tipoArma: "leve", atributo: "FOR", dadoDano: 6, alcance: "Adjacente", empunhadura: "1 mão" };
    case "arma-leve-disparo": return { ...base, kind: "arma", nome: "Arma leve de disparo", tipoArma: "leve", atributo: "DES", dadoDano: 4, alcance: "Curto (6q)", empunhadura: "1 mão" };
    case "arma-pesada": return { ...base, kind: "arma", nome: "Arma pesada", tipoArma: "pesada", atributo: "FOR", dadoDano: 8, alcance: "Adjacente", empunhadura: "2 mãos" };
    case "arma-pesada-disparo": return { ...base, kind: "arma", nome: "Arma pesada de disparo", tipoArma: "pesada", atributo: "FOR", dadoDano: 6, alcance: "Médio (12q)", empunhadura: "2 mãos" };
    case "armadura-leve": return { ...base, kind: "defesa", nome: "Armadura leve", tipoDefesa: "armadura-leve", dadoBloqueio: 6 };
    case "armadura-pesada": return { ...base, kind: "defesa", nome: "Armadura pesada", tipoDefesa: "armadura-pesada", dadoBloqueio: 10 };
    case "escudo-leve": return { ...base, kind: "defesa", nome: "Escudo leve", tipoDefesa: "escudo-leve", dadoBloqueio: null };
    case "escudo-pesado": return { ...base, kind: "defesa", nome: "Escudo pesado", tipoDefesa: "escudo-pesado", dadoBloqueio: null };
    default: return { ...base, kind: "item", nome: chave, quantidade: 1, descricao: "" };
  }
}
export function fichaPadrao(nome: string): Ficha {
  const atributos = { FOR: 10, DES: 10, INT: 10, VON: 10 };
  const max = pvPmMaximos(atributos, 1);
  return {
    versao: 2, tipo: "personagem", nome, ancestralidade: "", origem: "", profissao: "",
    nivel: 1, xp: 0, atributos, pv: { atual: max.pv, max: max.pv }, pm: { atual: max.pm, max: max.pm },
    pa: 2, par: 1, divida: 0, condicoes: [], cicatrizes: 0,
    riqueza: 2, dadoRiqueza: 4, talentos: [], equipamentos: [], notas: "",
  };
}
export function fichaInvocado(): Ficha {
  const f = fichaPadrao("O Invocado");
  f.ancestralidade = "Invocado"; f.origem = "Cultista"; f.profissao = "Erudito";
  f.atributos = { FOR: 9, DES: 10, INT: 12, VON: 11 };
  const max = pvPmMaximos(f.atributos, 1);
  f.pv = { atual: max.pv, max: max.pv }; f.pm = { atual: max.pm, max: max.pm };
  f.talentos = [
    { ...talentoVazio("Vínculo com Melpomene"), gatilho: "Passivo", efeito: "Familiar centopeia de 3 m, braços humanos, rosto de máscara teatral; poderes psíquicos/ilusão", contrapartida: "Presença impossível de esconder" },
    { ...talentoVazio("Véu Roxo"), gatilho: "Quando conjurar", acao: "Atacar", custoPm: 2, custoPa: 1, teste: "VON", alcance: "Curto (6q)", efeito: "Alvo que falhar fica Exposto e vê duplicata até o início do próximo turno do conjurador", contrapartida: "Termina se o conjurador sofrer dano (provisório)" },
  ];
  f.equipamentos = [
    equipamentoDoKit("arma-leve"), equipamentoDoKit("arma-leve-disparo"), equipamentoDoKit("armadura-leve"),
    { id: novoId("eq"), kind: "item", nome: "Pingente oculto", equipado: true, modulos: [], quantidade: 1, descricao: "" },
    { id: novoId("eq"), kind: "item", nome: "Anéis ornamentados", equipado: true, modulos: [], quantidade: 1, descricao: "" },
    { id: novoId("eq"), kind: "item", nome: "Óculos redondos com corrente (estudo)", equipado: false, modulos: [], quantidade: 1, descricao: "" },
  ];
  return f;
}
function talentoDeTexto(texto: string): Talento {
  const t = talentoVazio();
  const pm = texto.match(/(\d+)\s*PM\b/i); const par = texto.match(/(\d+)\s*PAr\b/); const pa = texto.match(/(\d+)\s*PA(?!r)\b/);
  t.custoPm = pm ? Number(pm[1]) : 0; t.custoPa = pa ? Number(pa[1]) : 0; t.custoPar = par ? Number(par[1]) : 0;
  t.escalavel = /\+\*/.test(texto);
  const corte = texto.search(/\s[—–-]\s/);
  t.nome = (corte > 0 ? texto.slice(0, corte) : texto).replace(/\s*\([^)]*\)\s*$/, "").trim() || texto;
  t.efeito = corte > 0 ? texto.slice(corte).replace(/^\s*[—–-]\s*/, "") : "";
  if (/passivo/i.test(texto)) t.gatilho = "Passivo";
  return t;
}
function equipamentoDeTexto(texto: string): Equipamento {
  const baixo = texto.toLowerCase(); const dado = texto.match(/1d(\d+)/i);
  const limpo = texto.replace(/\s*\([^)]*\)\s*$/, "");
  if (/armadura pesada/.test(baixo)) return { ...equipamentoDoKit("armadura-pesada"), nome: limpo };
  if (/armadura leve/.test(baixo)) return { ...equipamentoDoKit("armadura-leve"), nome: limpo };
  if (/escudo pesado/.test(baixo)) return equipamentoDoKit("escudo-pesado");
  if (/escudo/.test(baixo)) return equipamentoDoKit("escudo-leve");
  if (/arma/.test(baixo)) {
    const pesada = /pesada/.test(baixo); const disparo = /disparo|distância|arco|besta/.test(baixo);
    const eq = equipamentoDoKit(pesada ? (disparo ? "arma-pesada-disparo" : "arma-pesada") : disparo ? "arma-leve-disparo" : "arma-leve");
    eq.nome = limpo; if (dado) eq.dadoDano = Number(dado[1]);
    return eq;
  }
  return { id: novoId("eq"), kind: "item", nome: texto, equipado: false, modulos: [], quantidade: 1, descricao: "" };
}
/** Marcas de Sangrando: a condição repetida na lista é a única fonte. */
export function marcasSangrando(f: Pick<Ficha, "condicoes">): number {
  return f.condicoes.filter((c) => c === "Sangrando").length;
}
function normalizarCondicoes(brutas: unknown, sangrandoLegado: unknown): string[] {
  const lista = Array.isArray(brutas) ? brutas.filter((c): c is string => typeof c === "string") : [];
  const marcasNaLista = lista.filter((c) => c === "Sangrando").length;
  const marcasLegado = typeof sangrandoLegado === "number" ? Math.max(0, Math.trunc(sangrandoLegado)) : 0;
  const marcas = Math.max(marcasNaLista, marcasLegado);
  return [...lista.filter((c) => c !== "Sangrando"), ...Array<string>(marcas).fill("Sangrando")];
}

/** Normaliza/migra qualquer objeto dos metadados para a Ficha v2. */
export function normalizarFicha(bruta: unknown, nomeToken: string): Ficha | null {
  if (!bruta || typeof bruta !== "object") return null;
  const b = bruta as Record<string, any>;
  const base = fichaPadrao(nomeToken);
  const ficha: Ficha = {
    ...base,
    tipo: b.tipo === "ameaca" ? "ameaca" : "personagem",
    categoria: b.categoria && b.categoria in CATEGORIAS ? b.categoria : undefined,
    nome: typeof b.nome === "string" && b.nome ? b.nome : nomeToken,
    ancestralidade: b.ancestralidade ?? "", origem: b.origem ?? "", profissao: b.profissao ?? "",
    nivel: typeof b.nivel === "number" ? b.nivel : 1, xp: typeof b.xp === "number" ? b.xp : 0,
    atributos: { ...base.atributos, ...(b.atributos ?? {}) },
    pv: { ...base.pv, ...(b.pv ?? {}) }, pm: { ...base.pm, ...(b.pm ?? {}) },
    pa: typeof b.pa === "number" ? b.pa : base.pa, par: typeof b.par === "number" ? b.par : base.par,
    divida: b.divida ?? 0,
    condicoes: normalizarCondicoes(b.condicoes, b.sangrando),
    bloqueiosGratisUsados: typeof b.bloqueiosGratisUsados === "number" ? b.bloqueiosGratisUsados : 0,
    cicatrizes: typeof b.cicatrizes === "number" ? b.cicatrizes : 0,
    riqueza: typeof b.riqueza === "number" ? b.riqueza : 2,
    dadoRiqueza: typeof b.dadoRiqueza === "number" ? b.dadoRiqueza : 4,
    notas: typeof b.notas === "string" ? b.notas : "", talentos: [], equipamentos: [], versao: 2,
  };
  if (Array.isArray(b.talentos)) {
    ficha.talentos = b.talentos.map((t: any) => typeof t === "string" ? talentoDeTexto(t) : { ...talentoVazio(), ...t, id: t.id ?? novoId("tal") });
  }
  if (Array.isArray(b.equipamentos) && b.equipamentos.length) {
    ficha.equipamentos = b.equipamentos.map((e: any) => ({ modulos: [], equipado: true, ...e, id: e.id ?? novoId("eq") }));
  } else {
    const eqs: Equipamento[] = [];
    if (b.armadura === "leve" || b.armadura === "pesada") eqs.push(equipamentoDoKit(`armadura-${b.armadura}`));
    if (b.escudo === "leve" || b.escudo === "pesado") eqs.push(equipamentoDoKit(`escudo-${b.escudo}`));
    if (Array.isArray(b.inventario)) for (const item of b.inventario) {
      const eq = equipamentoDeTexto(String(item));
      if (eq.kind === "defesa" && eqs.some((x) => x.tipoDefesa === eq.tipoDefesa)) continue;
      eqs.push(eq);
    }
    ficha.equipamentos = eqs;
  }
  return ficha;
}
export type Grupo = "aliados" | "ameacas";
/** Migra o nome interno antigo do grupo de ameaças. */
export function normalizarGrupo(bruto: unknown): Grupo {
  return bruto === "ameacas" || bruto === "inimigos" ? "ameacas" : "aliados";
}
export interface Combatente {
  tokenId: string; nome: string; grupo: Grupo; agiu: boolean; chefe?: boolean;
  /** Houve falha em teste neste turno: decide o destino da iniciativa ao encerrar. */
  falhou?: boolean;
  /** Ações com teste já feitas no turno (desvantagem de repetição). */
  repetidas?: string[];
  /** Rodada em que o Sangrando já cobrou PV (evita cobrança dupla). */
  sangramentoRodada?: number;
}
export interface EstadoCombate {
  ativo: boolean; rodada: number; iniciativa: Grupo; combatentes: Combatente[];
  /** Token que está agindo agora (menu aberto); null = exclamações em todos os viáveis. */
  agindoId?: string | null;
  /** Alvos atuais (ícone ◎), inclusive área. */
  alvosIds?: string[];
  /** Ação aguardando mira, reação ou escolha de crítico. */
  pendente?: AcaoPendente | null;
  /** Token mostrando a aura de movimento de 6 quadrados. */
  auraMovimentoId?: string | null;
}
export interface AcaoPendente {
  id: string; tipo: "ataque" | "talento"; atacanteId: string; rotulo: string;
  /** Cliente que criou a ação pendente (para o mestre destravar se ele cair). */
  donoId?: string; donoNome?: string; criadaEm?: number;
  atributo: Atributo; dadoDano?: number; areaRaioQ: number; degrauBase: number;
  custoPm: number; talentoId?: string; custosCobrados?: boolean;
  aguardando: "mira" | "reacao" | "critico";
  alvoIds: string[]; resolvidos: string[];
  /** Defesa e teste já rolados aguardando escolha do crítico. */
  defesa?: "esquiva" | "bloqueio" | "nenhuma" | "talento";
  talentoReacaoId?: string;
  teste?: { degrau: number; rotuloDados: string; dados: number[]; modificador: number; total: number; cd: number; grau: string };
}
export interface EventoChat { id: string; quando: number; tipo: string; texto: string; autor?: string }
export function normalizarChat(bruto: unknown): EventoChat[] {
  if (!Array.isArray(bruto)) return [];
  return bruto.filter((e) => e && typeof e.texto === "string").slice(-200);
}
export function combatePadrao(): EstadoCombate {
  return { ativo: false, rodada: 1, iniciativa: "aliados", combatentes: [], agindoId: null, alvosIds: [], pendente: null, auraMovimentoId: null };
}
export function normalizarCombate(bruto: unknown): EstadoCombate {
  if (!bruto || typeof bruto !== "object") return combatePadrao();
  const b = bruto as Partial<EstadoCombate> & { alvoId?: string | null };
  const combatentes = Array.isArray(b.combatentes)
    ? b.combatentes.filter((c) => c && typeof c.tokenId === "string")
      .map((c) => ({ ...c, grupo: normalizarGrupo(c.grupo), agiu: !!c.agiu }))
    : [];
  return { ativo: !!b.ativo, rodada: typeof b.rodada === "number" ? b.rodada : 1,
    iniciativa: normalizarGrupo(b.iniciativa),
    combatentes,
    agindoId: b.agindoId ?? null,
    alvosIds: Array.isArray(b.alvosIds) ? b.alvosIds : (b.alvoId ? [b.alvoId] : []),
    pendente: b.pendente ?? null, auraMovimentoId: b.auraMovimentoId ?? null };
}
export { KITS };

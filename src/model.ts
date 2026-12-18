import { pmInicial, pvInicial } from "./logic";

export const FICHA_KEY = "com.degrausdedados/ficha";
export const COMBATE_KEY = "com.degrausdedados/combate";
export const CANAL_ROLAGENS = "com.degrausdedados/rolagens";

export const ATRIBUTOS = ["FOR", "DES", "INT", "VON"] as const;
export type Atributo = (typeof ATRIBUTOS)[number];

export const CONDICOES = [
  "Atordoado",
  "Caído",
  "Exposto",
  "Flanqueado",
  "Fora de Combate",
  "Terreno Difícil",
] as const;

export interface Ficha {
  versao: 1;
  nome: string;
  ancestralidade: string;
  origem: string;
  profissao: string;
  nivel: number;
  xp: number;
  atributos: Record<Atributo, number>;
  pv: { atual: number; max: number };
  pm: { atual: number; max: number };
  pa: number;
  par: number;
  divida: number;
  cicatrizes: number;
  sangrando: number;
  condicoes: string[];
  armadura: "nenhuma" | "leve" | "pesada";
  escudo: "nenhum" | "leve" | "pesado";
  riqueza: number;
  dadoRiqueza: number; // 4 | 6 | 8
  talentos: string[];
  inventario: string[];
  notas: string;
}

export function fichaPadrao(nome: string): Ficha {
  const atributos = { FOR: 10, DES: 10, INT: 10, VON: 10 };
  return {
    versao: 1,
    nome,
    ancestralidade: "",
    origem: "",
    profissao: "",
    nivel: 1,
    xp: 0,
    atributos,
    pv: { atual: pvInicial(10, 10), max: pvInicial(10, 10) },
    pm: { atual: pmInicial(10, 10), max: pmInicial(10, 10) },
    pa: 2,
    par: 1,
    divida: 0,
    cicatrizes: 0,
    sangrando: 0,
    condicoes: [],
    armadura: "leve",
    escudo: "nenhum",
    riqueza: 2,
    dadoRiqueza: 4,
    talentos: [],
    inventario: [],
    notas: "",
  };
}

export function fichaInvocado(): Ficha {
  const f = fichaPadrao("O Invocado");
  f.ancestralidade = "Invocado";
  f.origem = "Cultista";
  f.profissao = "Erudito";
  f.atributos = { FOR: 9, DES: 10, INT: 12, VON: 11 };
  f.pv = { atual: 15, max: 15 };
  f.pm = { atual: 10, max: 10 };
  f.talentos = [
    "Vínculo com Melpomene (passivo) — familiar centopeia de 3 m, braços humanos, rosto de máscara teatral; poderes psíquicos/ilusão",
    "Véu Roxo (2 PM, 1 PA) — alvo testa VON vs CD de INT; se falhar, Exposto e vê duplicata até o início do próximo turno do conjurador; termina se ele sofrer dano (provisório)",
  ];
  f.inventario = ["Arma leve (1d6)", "Arma leve de disparo (1d4)", "Armadura leve (bloqueio d6)", "Pingente oculto", "Anéis ornamentados", "Óculos redondos com corrente (estudo)"];
  return f;
}

/** Normaliza qualquer objeto vindo dos metadados para uma Ficha completa. */
export function normalizarFicha(bruta: unknown, nomeToken: string): Ficha | null {
  if (!bruta || typeof bruta !== "object") return null;
  const base = fichaPadrao(nomeToken);
  const b = bruta as Partial<Ficha>;
  const ficha: Ficha = {
    ...base,
    ...b,
    atributos: { ...base.atributos, ...(b.atributos ?? {}) },
    pv: { ...base.pv, ...(b.pv ?? {}) },
    pm: { ...base.pm, ...(b.pm ?? {}) },
    condicoes: Array.isArray(b.condicoes) ? b.condicoes : [],
    talentos: Array.isArray(b.talentos) ? b.talentos : [],
    inventario: Array.isArray(b.inventario) ? b.inventario : [],
    versao: 1,
  };
  return ficha;
}

export type Grupo = "aliados" | "inimigos";

export interface Combatente {
  tokenId: string;
  nome: string;
  grupo: Grupo;
  agiu: boolean;
  chefe?: boolean;
}

export interface EstadoCombate {
  ativo: boolean;
  rodada: number;
  iniciativa: Grupo;
  combatentes: Combatente[];
}

export function combatePadrao(): EstadoCombate {
  return { ativo: false, rodada: 1, iniciativa: "aliados", combatentes: [] };
}

export function normalizarCombate(bruto: unknown): EstadoCombate {
  if (!bruto || typeof bruto !== "object") return combatePadrao();
  const b = bruto as Partial<EstadoCombate>;
  return {
    ativo: !!b.ativo,
    rodada: typeof b.rodada === "number" ? b.rodada : 1,
    iniciativa: b.iniciativa === "inimigos" ? "inimigos" : "aliados",
    combatentes: Array.isArray(b.combatentes) ? b.combatentes : [],
  };
}

export const DADO_BLOQUEIO: Record<Ficha["armadura"], number | null> = {
  nenhuma: null,
  leve: 6,
  pesada: 10,
};

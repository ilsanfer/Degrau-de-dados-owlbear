// Config central de regras — Degraus de Dados Beta v1.6.
// Toda lista/fórmula de regra mora aqui: mudou o sistema, muda num ponto só.
import type { Atributo } from "./model.ts";

export interface Ancestralidade { nome: string; restrito: Atributo | null; talentoAncestralidade: boolean }
export const ANCESTRALIDADES: Ancestralidade[] = [
  { nome: "Anão", restrito: "DES", talentoAncestralidade: true },
  { nome: "Elfo", restrito: "FOR", talentoAncestralidade: true },
  { nome: "Humano", restrito: null, talentoAncestralidade: false },
  { nome: "Orc", restrito: "INT", talentoAncestralidade: true },
  { nome: "Pequeninos", restrito: "FOR", talentoAncestralidade: true },
];

export const ORIGENS = [
  "Nobreza Feudal", "Aristocracia Decadente", "Herdeiro de Guilda",
  "Órfão de Rua", "Criminalidade Organizada", "Plebe Urbana",
  "Comunidade Agrícola", "Nômade", "Isolamento Selvagem",
  "Monástico", "Acólito", "Cultista",
  "Guarnição de Fronteira", "Costeiro", "Acampamento Mercenário",
];

export const PROFISSOES = [
  "Ferreiro", "Alquimista", "Carpinteiro", "Mecanicista",
  "Erudito", "Navegador", "Artista", "Comerciante",
  "Caçador", "Minerador", "Herbalista", "Marinheiro",
  "Ladrão", "Espião", "Mercenário", "Contrabandista",
  "Médico", "Coveiro", "Adestrador",
];

export interface Kit { id: string; nome: string; itens: string[] }
export const KITS: Kit[] = [
  { id: "kit1", nome: "Kit 1 — 2 armas leves + armadura leve", itens: ["arma-leve", "arma-leve", "armadura-leve"] },
  { id: "kit2", nome: "Kit 2 — arma leve + escudo leve + armadura leve", itens: ["arma-leve", "escudo-leve", "armadura-leve"] },
  { id: "kit3", nome: "Kit 3 — arma leve + arma leve de disparo + armadura leve", itens: ["arma-leve", "arma-leve-disparo", "armadura-leve"] },
  { id: "kit4", nome: "Kit 4 — arma pesada de disparo + armadura leve", itens: ["arma-pesada-disparo", "armadura-leve"] },
  { id: "kit5", nome: "Kit 5 — arma pesada + armadura pesada", itens: ["arma-pesada", "armadura-pesada"] },
];

export const MODULOS_ARMA = [
  { nome: "Versátil", efeito: "1 ou 2 mãos; +1 categoria de dano com 2 mãos" },
  { nome: "Arremessável", efeito: "Arremesso 6q (só armas leves)" },
  { nome: "Haste", efeito: "+1q de alcance corpo a corpo" },
  { nome: "Precisa", efeito: "Reduz a margem de crítico em 1" },
  { nome: "Letal", efeito: "+1 categoria de dano" },
  { nome: "Controladora", efeito: "+1 Vantagem em Manobras" },
  { nome: "Balanceada", efeito: "Permite DES em armas pesadas" },
  { nome: "Discreta", efeito: "Sacar/guardar livre; +1 Vantagem para ocultar" },
  { nome: "Sanguinária", efeito: "+1 marca de Sangrando" },
];
export const MODULOS_ARMADURA = [
  { nome: "Reforçada", efeito: "+1 categoria no dado de bloqueio" },
  { nome: "Flexível", efeito: "Pesada exige FOR 10; remove penalidade de mobilidade da leve" },
  { nome: "Acolchoada", efeito: "Remove desvantagem em Furtividade/Esconder-se" },
  { nome: "Térmica", efeito: "+1 Vantagem contra frio, fogo, gases e venenos ambientais" },
];
export const MODULOS_ESCUDO = [
  { nome: "Escudo de Torre", efeito: "Cobertura total contra disparos em linha reta (você + 1 aliado adjacente)" },
  { nome: "Broquel", efeito: "Mão livre para itens, armas versáteis ou empunhadura dupla" },
  { nome: "Balanceado", efeito: "−2 na exigência de FOR; sacar/empunhar sem PA/PAr" },
];

export type CategoriaAmeaca = "lacaio" | "comum" | "elite" | "chefe";
export interface CategoriaCfg {
  nome: string; custoP: number | "total"; pa: number; par: number;
  fatorBase: number; pontosPorNivel: number; talentosNiveisImpares?: boolean; nota: string;
}
export const CATEGORIAS: Record<CategoriaAmeaca, CategoriaCfg> = {
  lacaio: { nome: "Lacaio", custoP: 1, pa: 1, par: 1, fatorBase: 0.5, pontosPorNivel: 1, talentosNiveisImpares: true, nota: "PV/PM base à metade; metade dos pontos por nível; talentos em níveis ímpares" },
  comum: { nome: "Comum", custoP: 2, pa: 2, par: 1, fatorBase: 1, pontosPorNivel: 2, nota: "Criado e evoluído como um PJ" },
  elite: { nome: "Elite", custoP: 3, pa: 3, par: 1, fatorBase: 1, pontosPorNivel: 3, nota: "3 pontos PV/PM por nível" },
  chefe: { nome: "Chefe", custoP: "total", pa: 2, par: 0, fatorBase: 1, pontosPorNivel: 4, nota: "4 pontos PV/PM por nível; sem PAr; iniciativa especial" },
};

export const CONDICOES_CFG = [
  { nome: "Atordoado", efeito: "−1 PA no próximo turno" },
  { nome: "Caído", efeito: "3q para levantar; desvantagem para agir e ao sofrer ataques" },
  { nome: "Exposto", efeito: "Vantagem ao próximo teste contra ele; termina após o teste ou no início do próximo turno" },
  { nome: "Flanqueado", efeito: "Vantagem aos atacantes adjacentes opostos" },
  { nome: "Fora de Combate", efeito: "PV zerado; +1 Cicatriz" },
  { nome: "Sangrando", efeito: "Marcas cumulativas; dano no início do turno" },
  { nome: "Terreno Difícil", efeito: "Movimento reduzido" },
];

export interface AcaoCfg { nome: string; tipo: "acao" | "complexa" | "reacao"; custo: string; teste?: string }
export const ACOES: AcaoCfg[] = [
  { nome: "Atacar", tipo: "acao", custo: "1 PA" },
  { nome: "Mover", tipo: "acao", custo: "1 PA ou 1 PAr" },
  { nome: "Interagir com Objeto", tipo: "acao", custo: "1 PA ou 1 PAr" },
  { nome: "Manobra de Combate", tipo: "acao", custo: "1 PA" },
  { nome: "Ajudar", tipo: "acao", custo: "1 PA" },
  { nome: "Avaliar Ameaça", tipo: "acao", custo: "1 PA ou 1 PAr", teste: "INT ou VON" },
  { nome: "Esconder-se", tipo: "acao", custo: "1 PA", teste: "DES" },
  { nome: "Focar", tipo: "acao", custo: "1 PA" },
  { nome: "Ataque Concentrado", tipo: "complexa", custo: "2 PA" },
  { nome: "Carga", tipo: "complexa", custo: "2 PA" },
  { nome: "Correr", tipo: "complexa", custo: "2 PA ou 1 PA + 1 PAr" },
  { nome: "Preparar Ação", tipo: "complexa", custo: "2 PA ou 1 PA + 1 PAr" },
  { nome: "Bloquear", tipo: "reacao", custo: "1 PAr ou 1 PA" },
  { nome: "Proteger Aliado", tipo: "reacao", custo: "1 PAr ou 1 PA" },
  { nome: "Esquivar", tipo: "reacao", custo: "Livre (leve) / 1 PAr ou 1 PA (pesada)" },
];

export const REGRAS = {
  atributoMinCriacao: 9,
  atributoMaxCriacao: 12,
  atributoMaxAbsoluto: 14,
  somaAtributosCriacao: 41, // 4×10 + 1 ponto livre da ancestralidade (ajuste −1/+1 é neutro)
  pvBase: 15,
  pmBase: 8,
  riquezaInicial: 2,
  dadoRiquezaInicial: 4,
  tetoPmTalento: 5,
  cicatrizesMax: 3,
  nivelMax: 12,
};

/** PV/PM máximos por nível e categoria. Pontos de nível divididos meio a meio (PV fica com o ímpar). */
export function pvPmMaximos(
  atributos: Record<Atributo, number>, nivel: number, categoria?: CategoriaAmeaca,
): { pv: number; pm: number } {
  const bonusPv = Math.max(0, Math.max(atributos.FOR, atributos.DES) - 10);
  const bonusPm = Math.max(0, Math.max(atributos.INT, atributos.VON) - 10);
  const cfg = categoria ? CATEGORIAS[categoria] : null;
  const fator = cfg?.fatorBase ?? 1;
  const pontos = (cfg?.pontosPorNivel ?? 2) * Math.max(0, nivel - 1);
  const pv = Math.floor((REGRAS.pvBase + bonusPv) * fator) + Math.ceil(pontos / 2);
  const pm = Math.floor((REGRAS.pmBase + bonusPm) * fator) + Math.floor(pontos / 2);
  return { pv, pm };
}

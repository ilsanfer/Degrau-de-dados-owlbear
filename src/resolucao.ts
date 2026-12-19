// Resolução automática de combate (etapa 3) — lógica pura, sem Owlbear.
// Defesa escolhida pelo alvo define CD/atributo; bloqueio é acerto automático;
// condições semiautomáticas; PV 0 => Fora de Combate + cicatriz.
import { aplicarPisoDeDano, grauDoTeste, rolarDado, rolarTeste, ROTULO_GRAU } from "./logic.ts";
import type { Grau, ResultadoTeste, Rng } from "./logic.ts";
import type { Atributo, Ficha, Talento } from "./model.ts";
import { distanciaEspacos } from "./combate-logic.ts";
import type { TipoGrade } from "./combate-logic.ts";

export type Defesa = "esquiva" | "bloqueio" | "nenhuma" | "talento";

export function armaduraEquipada(f: Ficha) {
  return f.equipamentos.find((e) => e.kind === "defesa" && e.equipado && e.tipoDefesa?.startsWith("armadura"));
}
export function escudoEquipado(f: Ficha) {
  return f.equipamentos.find((e) => e.kind === "defesa" && e.equipado && e.tipoDefesa?.startsWith("escudo"));
}
/** Bloqueios gratuitos por turno concedidos pelo escudo (leve 1, pesado 2). */
export function bloqueiosGratuitos(f: Ficha): number {
  const e = escudoEquipado(f);
  return e?.tipoDefesa === "escudo-pesado" ? 2 : e ? 1 : 0;
}
export function dadoBloqueio(f: Ficha): number | null {
  return armaduraEquipada(f)?.dadoBloqueio ?? escudoEquipado(f)?.dadoBloqueio ?? null;
}

export interface CustoReacao { pa: number; par: number; divida: number; gratuito: boolean; rotulo: string }

/**
 * Cobra a reação do pool atual na ordem PAr → PA; pool vazio gera Dívida
 * Tática (descontada no Fôlego). Esquiva sem armadura/leve é livre; bloqueio
 * com escudo usa os bloqueios gratuitos antes de cobrar. Muta a ficha (clone).
 */
export function cobrarReacao(f: Ficha, defesa: Defesa, talento?: Talento): CustoReacao {
  if (defesa === "nenhuma") return { pa: 0, par: 0, divida: 0, gratuito: true, rotulo: "sem reação" };
  if (defesa === "talento" && talento) {
    const custo: CustoReacao = { pa: 0, par: 0, divida: 0, gratuito: false, rotulo: `${talento.custoPm} PM` };
    f.pm.atual = Math.max(0, f.pm.atual - talento.custoPm);
    for (let i = 0; i < talento.custoPar; i++) cobrarUm(f, custo, true);
    for (let i = 0; i < talento.custoPa; i++) cobrarUm(f, custo, false);
    if (talento.custoPa) custo.rotulo += ` · ${talento.custoPa} PA`;
    if (talento.custoPar) custo.rotulo += ` · ${talento.custoPar} PAr`;
    return custo;
  }
  if (defesa === "esquiva") {
    const arm = armaduraEquipada(f);
    if (!arm || arm.tipoDefesa === "armadura-leve") {
      return { pa: 0, par: 0, divida: 0, gratuito: true, rotulo: "esquiva livre" };
    }
  }
  if (defesa === "bloqueio") {
    const gratis = bloqueiosGratuitos(f);
    const usados = f.bloqueiosGratisUsados ?? 0;
    if (usados < gratis) {
      f.bloqueiosGratisUsados = usados + 1;
      return { pa: 0, par: 0, divida: 0, gratuito: true, rotulo: "bloqueio grátis do escudo" };
    }
  }
  const custo: CustoReacao = { pa: 0, par: 0, divida: 0, gratuito: false, rotulo: "" };
  cobrarUm(f, custo, true);
  custo.rotulo = custo.par ? "1 PAr" : custo.pa ? "1 PA" : "1 Dívida Tática";
  return custo;
}
function cobrarUm(f: Ficha, custo: CustoReacao, preferePar: boolean) {
  if (preferePar && f.par > 0) { f.par -= 1; custo.par += 1; }
  else if (f.pa > 0) { f.pa -= 1; custo.pa += 1; }
  else if (f.par > 0) { f.par -= 1; custo.par += 1; }
  else { f.divida += 1; custo.divida += 1; }
}

/** Modificador de degrau das condições semiautomáticas. */
export function degrauCondicoes(atacante: Ficha, alvo: Ficha): { delta: number; notas: string[]; consomeExposto: boolean } {
  let delta = 0; const notas: string[] = [];
  const consomeExposto = alvo.condicoes.includes("Exposto");
  if (consomeExposto) { delta += 1; notas.push("vantagem: alvo Exposto"); }
  if (alvo.condicoes.includes("Caído")) { delta += 1; notas.push("vantagem: alvo Caído"); }
  if (alvo.condicoes.includes("Flanqueado")) { delta += 1; notas.push("vantagem: alvo Flanqueado"); }
  if (atacante.condicoes.includes("Caído")) { delta -= 1; notas.push("desvantagem: atacante Caído"); }
  return { delta, notas, consomeExposto };
}

export interface EntradaResolucao {
  atacante: Ficha; alvo: Ficha; atributo: Atributo; degrauBase: number;
  defesa: Defesa; talentoReacao?: Talento; dadoDano?: number; area?: boolean;
  criticoEscolha?: "impacto" | "abertura"; rotuloAcao: string; rng?: Rng;
  /** Teste já rolado (fluxo com pausa para escolha do crítico). */
  testePronto?: ResultadoTeste;
}
export interface SaidaResolucao {
  atacante: Ficha; alvo: Ficha; teste: ResultadoTeste | null; grau: Grau | null;
  acertou: boolean; falhou: boolean; danoBruto: number; danoFinal: number;
  bloqueio: number | null; custoReacao: CustoReacao; eventos: string[];
  precisaEscolhaCritico: boolean;
}

function aplicarDano(alvo: Ficha, dano: number, eventos: string[]): void {
  if (dano <= 0) return;
  const antes = alvo.pv.atual;
  alvo.pv.atual = Math.max(0, alvo.pv.atual - dano);
  eventos.push(`${alvo.nome} sofre ${dano} de dano`);
  if (antes > 0 && alvo.pv.atual === 0) {
    if (!alvo.condicoes.includes("Fora de Combate")) alvo.condicoes.push("Fora de Combate");
    if (alvo.cicatrizes < 3) alvo.cicatrizes += 1;
    eventos.push(`${alvo.nome} cai Fora de Combate e ganha 1 Cicatriz (${alvo.cicatrizes}/3)`);
  }
}

/** CD do teste conforme a defesa escolhida. */
export function cdDaDefesa(alvo: Ficha, defesa: Defesa, talentoReacao?: Talento): number {
  if (defesa === "talento" && talentoReacao?.teste) return alvo.atributos[talentoReacao.teste];
  return alvo.atributos.DES;
}

export function resolverAtaque(e: EntradaResolucao): SaidaResolucao {
  const rng = e.rng ?? Math.random;
  const atacante = structuredClone(e.atacante);
  const alvo = structuredClone(e.alvo);
  const eventos: string[] = [];
  const custoReacao = cobrarReacao(alvo, e.defesa, e.talentoReacao);
  const cond = degrauCondicoes(atacante, alvo);
  if (cond.consomeExposto) alvo.condicoes = alvo.condicoes.filter((c) => c !== "Exposto");

  // Bloqueio: acerto automático, sem teste (não gera crítico nem falha).
  if (e.defesa === "bloqueio") {
    const faces = e.dadoDano ?? 6;
    const bruto = rolarDado(faces, rng);
    const comPiso = e.area ? bruto : aplicarPisoDeDano(bruto, faces);
    const bloqFaces = dadoBloqueio(alvo);
    const bloqueio = bloqFaces ? rolarDado(bloqFaces, rng) : 0;
    const danoFinal = Math.max(1, comPiso - bloqueio);
    eventos.push(`${atacante.nome} · ${e.rotuloAcao} contra ${alvo.nome}: bloqueio (${custoReacao.rotulo}) — dano d${faces} ${bruto}${comPiso !== bruto ? ` → ${comPiso} (Piso)` : ""} − bloqueio ${bloqueio} = ${danoFinal}`);
    aplicarDano(alvo, danoFinal, eventos);
    return { atacante, alvo, teste: null, grau: null, acertou: true, falhou: false,
      danoBruto: bruto, danoFinal, bloqueio, custoReacao, eventos, precisaEscolhaCritico: false };
  }

  const cd = cdDaDefesa(alvo, e.defesa, e.talentoReacao);
  const teste = e.testePronto ?? rolarTeste(e.degrauBase + cond.delta, atacante.atributos[e.atributo], cd, rng);
  const grau = teste.grau;
  const falhou = grau === "falha" || grau === "falha-critica";
  const defesaRotulo = e.defesa === "esquiva" ? `Esquiva CD ${cd}`
    : e.defesa === "talento" ? `${e.talentoReacao?.nome ?? "talento de reação"} CD ${cd}` : `CD ${cd}`;
  eventos.push(`${atacante.nome} · ${e.rotuloAcao} contra ${alvo.nome} (${defesaRotulo}${cond.notas.length ? `; ${cond.notas.join(", ")}` : ""}): [${teste.dados.join(", ")}] ${teste.modificador >= 0 ? "+" : ""}${teste.modificador} = ${teste.total} — ${ROTULO_GRAU[grau]}`);

  if (grau === "falha-critica" && e.defesa === "esquiva") {
    if (!atacante.condicoes.includes("Exposto")) atacante.condicoes.push("Exposto");
    eventos.push(`Esquiva Crítica: ${atacante.nome} fica Exposto`);
  }

  // Crítico de ataque com dano: atacante escolhe Impacto ou Abertura.
  if (grau === "critico" && e.dadoDano && !e.criticoEscolha) {
    return { atacante, alvo, teste, grau, acertou: true, falhou: false, danoBruto: 0, danoFinal: 0,
      bloqueio: null, custoReacao, eventos, precisaEscolhaCritico: true };
  }

  let danoBruto = 0; let danoFinal = 0;
  const acertou = !falhou || !!e.area; // em área, esquiva bem-sucedida reduz à metade
  if (e.dadoDano && acertou) {
    const faces = e.dadoDano;
    if (grau === "critico" && e.criticoEscolha === "impacto") {
      danoBruto = faces; danoFinal = faces;
      eventos.push(`Impacto: dano maximizado d${faces} = ${faces}`);
    } else {
      danoBruto = rolarDado(faces, rng);
      danoFinal = e.area ? danoBruto : aplicarPisoDeDano(danoBruto, faces);
      if (e.area && falhou) {
        danoFinal = Math.floor(danoFinal / 2);
        eventos.push(`Área: esquiva reduz o dano à metade (${danoBruto} → ${danoFinal})`);
      } else {
        eventos.push(`Dano d${faces}: ${danoBruto}${danoFinal !== danoBruto ? ` → ${danoFinal} (Piso)` : ` = ${danoFinal}`}`);
      }
    }
    if (grau === "critico" && e.criticoEscolha === "abertura") {
      if (!alvo.condicoes.includes("Exposto")) alvo.condicoes.push("Exposto");
      eventos.push(`Abertura: ${alvo.nome} fica Exposto`);
    }
    aplicarDano(alvo, danoFinal, eventos);
  } else if (falhou) {
    eventos.push(`${alvo.nome} evita o golpe`);
  }
  return { atacante, alvo, teste, grau, acertou: !falhou, falhou, danoBruto, danoFinal,
    bloqueio: null, custoReacao, eventos, precisaEscolhaCritico: false };
}

/** Sangrando cobra PV no início do turno do afetado. Muta clone; retorna eventos. */
export function aplicarSangramento(ficha: Ficha): { ficha: Ficha; eventos: string[] } {
  const f = structuredClone(ficha);
  const eventos: string[] = [];
  if (f.sangrando > 0 && f.pv.atual > 0) {
    eventos.push(`${f.nome} sangra no início do turno (${f.sangrando} marca${f.sangrando > 1 ? "s" : ""})`);
    aplicarDano(f, f.sangrando, eventos);
  }
  return { ficha: f, eventos };
}

/** Raio de área em quadrados a partir do texto de alcance do talento. */
export function raioAreaQuadrados(alcance: string | undefined): number {
  const s = (alcance ?? "").toLowerCase();
  const m = s.match(/[áa]rea[^0-9]*(\d+)\s*q/) ?? s.match(/raio[^0-9]*(\d+)\s*q/);
  return m ? Number(m[1]) : 0;
}

export function tokensNaArea<T extends { id: string; posicao?: { x: number; y: number } }>(
  centro: { x: number; y: number }, tokens: T[], raioQ: number, dpi: number,
  tipo: TipoGrade = "SQUARE",
): T[] {
  if (!raioQ || !dpi) return [];
  return tokens.filter((t) => t.posicao && distanciaEspacos(centro, t.posicao, dpi, tipo) <= raioQ + 0.5);
}

/** Dado de dano citado no efeito do talento (ex.: "causa 1d8 de dano"). */
export function dadoDanoDoTalento(t: Talento): number | undefined {
  const m = t.efeito.match(/1d(\d+)/i);
  return m ? Number(m[1]) : undefined;
}

export { grauDoTeste };

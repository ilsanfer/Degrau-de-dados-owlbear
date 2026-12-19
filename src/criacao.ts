// Criação guiada com validação (Beta v1.6, passo a passo N1; ameaça usa o mesmo método no nível N).
import { ANCESTRALIDADES, CATEGORIAS, KITS, ORIGENS, PROFISSOES, REGRAS, pvPmMaximos } from "./config.ts";
import type { CategoriaAmeaca } from "./config.ts";
import { ATRIBUTOS, equipamentoDoKit, fichaPadrao, talentoVazio } from "./model.ts";
import type { Atributo, Ficha, Talento } from "./model.ts";

export interface RascunhoCriacao {
  tipo: "personagem" | "ameaca";
  categoria: CategoriaAmeaca;
  nome: string;
  ancestralidade: string;
  atributos: Record<Atributo, number>;
  origem: string;
  profissao: string;
  nivel: number;
  talentos: Talento[]; // 2 iniciais
  kitId: string;
}

export function rascunhoPadrao(nome: string): RascunhoCriacao {
  return {
    tipo: "personagem", categoria: "comum", nome, ancestralidade: "Humano",
    atributos: { FOR: 10, DES: 10, INT: 10, VON: 11 },
    origem: "", profissao: "", nivel: 1,
    talentos: [talentoVazio(), talentoVazio()], kitId: KITS[0].id,
  };
}

/** Erros por campo; objeto vazio = pode salvar. */
export function validarCriacao(r: RascunhoCriacao): Record<string, string> {
  const erros: Record<string, string> = {};
  if (!r.nome.trim()) erros.nome = "Dê um nome.";
  const anc = ANCESTRALIDADES.find((a) => a.nome === r.ancestralidade);
  if (!anc) erros.ancestralidade = "Escolha a ancestralidade.";
  let soma = 0;
  for (const a of ATRIBUTOS) {
    const v = r.atributos[a];
    soma += v;
    if (!Number.isInteger(v) || v < REGRAS.atributoMinCriacao || v > REGRAS.atributoMaxCriacao)
      erros[`atr-${a}`] = `${a} entre ${REGRAS.atributoMinCriacao} e ${REGRAS.atributoMaxCriacao} na criação.`;
    if (anc?.restrito === a && v > 10)
      erros[`atr-${a}`] = `${a} é o atributo restrito de ${anc.nome}: não recebe bônus (máx. 10).`;
  }
  if (soma !== REGRAS.somaAtributosCriacao)
    erros.atributos = `Distribua exatamente ${REGRAS.somaAtributosCriacao} pontos (base 10 + 1 livre; ajuste −1/+1 é neutro). Atual: ${soma}.`;
  if (!ORIGENS.includes(r.origem)) erros.origem = "Escolha a origem.";
  if (!PROFISSOES.includes(r.profissao)) erros.profissao = "Escolha a profissão.";
  if (!Number.isInteger(r.nivel) || r.nivel < 1 || r.nivel > REGRAS.nivelMax)
    erros.nivel = `Nível entre 1 e ${REGRAS.nivelMax}.`;
  r.talentos.forEach((t, i) => {
    if (!t.nome.trim()) erros[`talento-${i}`] = i === 0 ? "Nomeie o talento de ancestralidade." : "Nomeie o talento geral.";
    if (t.custoPm < 0 || t.custoPm > REGRAS.tetoPmTalento) erros[`talento-${i}-pm`] = `Custo entre 0 e ${REGRAS.tetoPmTalento} PM.`;
  });
  if (!KITS.some((k) => k.id === r.kitId)) erros.kit = "Escolha um kit inicial.";
  return erros;
}

export function construirFicha(r: RascunhoCriacao): Ficha {
  const f = fichaPadrao(r.nome.trim());
  f.tipo = r.tipo;
  f.categoria = r.tipo === "ameaca" ? r.categoria : undefined;
  f.ancestralidade = r.ancestralidade; f.origem = r.origem; f.profissao = r.profissao;
  f.nivel = r.nivel; f.atributos = { ...r.atributos };
  const max = pvPmMaximos(r.atributos, r.nivel, f.categoria);
  f.pv = { atual: max.pv, max: max.pv }; f.pm = { atual: max.pm, max: max.pm };
  const cfg = f.categoria ? CATEGORIAS[f.categoria] : null;
  f.pa = cfg?.pa ?? 2; f.par = cfg?.par ?? 1;
  f.riqueza = REGRAS.riquezaInicial; f.dadoRiqueza = REGRAS.dadoRiquezaInicial;
  f.talentos = r.talentos.map((t) => ({ ...t }));
  const kit = KITS.find((k) => k.id === r.kitId) ?? KITS[0];
  f.equipamentos = kit.itens.map(equipamentoDoKit);
  return f;
}

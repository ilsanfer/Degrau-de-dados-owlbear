import { test } from "node:test";
import assert from "node:assert/strict";
import { fichaPadrao, equipamentoDoKit, talentoVazio } from "../src/model.ts";
import type { Ficha } from "../src/model.ts";
import {
  aplicarSangramento, bloqueiosGratuitos, cobrarReacao, degrauCondicoes,
  raioAreaQuadrados, resolverAtaque,
} from "../src/resolucao.ts";

/** RNG determinístico: devolve os valores da fila (0..1). */
function rngFila(valores: number[]) {
  let i = 0;
  return () => valores[Math.min(i++, valores.length - 1)];
}
const dado = (resultado: number, faces: number) => (resultado - 0.5) / faces;

function lutador(nome: string, pv = 15): Ficha {
  const f = fichaPadrao(nome);
  f.pv = { atual: pv, max: 15 };
  f.equipamentos = [equipamentoDoKit("arma-leve"), equipamentoDoKit("armadura-leve")];
  return f;
}

test("bloqueio: acerto automático, dano − bloqueio mínimo 1, piso aplicado", () => {
  const a = lutador("Atacante"); const alvo = lutador("Alvo");
  // dano d6 = 2 (piso → 3), bloqueio d6 = 5 → máx(1, 3-5) = 1
  const s = resolverAtaque({ atacante: a, alvo, atributo: "FOR", degrauBase: 0,
    defesa: "bloqueio", dadoDano: 6, rotuloAcao: "Atacar", rng: rngFila([dado(2, 6), dado(5, 6)]) });
  assert.equal(s.acertou, true); assert.equal(s.falhou, false);
  assert.equal(s.danoFinal, 1); assert.equal(s.alvo.pv.atual, 14);
  assert.equal(s.custoReacao.par, 1); // sem escudo: cobra PAr
});

test("escudo concede bloqueios gratuitos sem dívida; depois cobra", () => {
  const alvo = lutador("Alvo");
  alvo.equipamentos.push(equipamentoDoKit("escudo-pesado"));
  assert.equal(bloqueiosGratuitos(alvo), 2);
  const f = structuredClone(alvo);
  assert.equal(cobrarReacao(f, "bloqueio").gratuito, true);
  assert.equal(cobrarReacao(f, "bloqueio").gratuito, true);
  const terceira = cobrarReacao(f, "bloqueio");
  assert.equal(terceira.gratuito, false); assert.equal(terceira.par, 1);
  assert.equal(f.divida, 0);
});

test("dívida tática: pool vazio gera dívida na ordem PAr→PA→PA", () => {
  const f = lutador("Alvo"); f.pa = 2; f.par = 1;
  assert.equal(cobrarReacao(f, "bloqueio").par, 1);
  assert.equal(cobrarReacao(f, "bloqueio").pa, 1);
  assert.equal(cobrarReacao(f, "bloqueio").pa, 1);
  const quarta = cobrarReacao(f, "bloqueio");
  assert.equal(quarta.divida, 1); assert.equal(f.divida, 1);
});

test("esquiva: armadura leve livre, pesada cobra; CD = DES", () => {
  const leve = lutador("Leve");
  assert.equal(cobrarReacao(structuredClone(leve), "esquiva").gratuito, true);
  const pesada = lutador("Pesada");
  pesada.equipamentos = [equipamentoDoKit("armadura-pesada")];
  assert.equal(cobrarReacao(structuredClone(pesada), "esquiva").par, 1);
  const a = lutador("Atacante"); a.atributos.FOR = 12;
  const alvo = lutador("Alvo"); alvo.atributos.DES = 10;
  // 2d8: 3+3 +2 = 8 < CD 10 falha, sem dano
  const s = resolverAtaque({ atacante: a, alvo, atributo: "FOR", degrauBase: 0,
    defesa: "esquiva", dadoDano: 6, rotuloAcao: "Atacar", rng: rngFila([dado(3, 8), dado(3, 8)]) });
  assert.equal(s.falhou, true); assert.equal(s.danoFinal, 0); assert.equal(s.alvo.pv.atual, 15);
});

test("área: sem piso e esquiva bem-sucedida reduz à metade", () => {
  const a = lutador("Mago"); a.atributos.INT = 10;
  const alvo = lutador("Alvo"); alvo.atributos.DES = 12;
  // teste 2d8 4+4=8 < CD 12 (esquiva ok), dano d8=7 → metade 3
  const s = resolverAtaque({ atacante: a, alvo, atributo: "INT", degrauBase: 0,
    defesa: "esquiva", dadoDano: 8, area: true, rotuloAcao: "Explosão",
    rng: rngFila([dado(4, 8), dado(4, 8), dado(7, 8)]) });
  assert.equal(s.falhou, true); assert.equal(s.danoFinal, 3); assert.equal(s.alvo.pv.atual, 12);
});

test("crítico: pausa para escolha; Impacto maximiza, Abertura expõe", () => {
  const a = lutador("Atacante"); a.atributos.FOR = 12;
  const alvo = lutador("Alvo"); alvo.atributos.DES = 10;
  // 2d8 8+6 +2 = 16 ≥ CD+4 crítico
  const pausa = resolverAtaque({ atacante: a, alvo, atributo: "FOR", degrauBase: 0,
    defesa: "esquiva", dadoDano: 6, rotuloAcao: "Atacar", rng: rngFila([dado(8, 8), dado(6, 8)]) });
  assert.equal(pausa.precisaEscolhaCritico, true); assert.equal(pausa.danoFinal, 0);
  const impacto = resolverAtaque({ atacante: a, alvo, atributo: "FOR", degrauBase: 0,
    defesa: "esquiva", dadoDano: 6, rotuloAcao: "Atacar", criticoEscolha: "impacto",
    testePronto: pausa.teste!, rng: rngFila([0.1]) });
  assert.equal(impacto.danoFinal, 6);
  const abertura = resolverAtaque({ atacante: a, alvo, atributo: "FOR", degrauBase: 0,
    defesa: "esquiva", dadoDano: 6, rotuloAcao: "Atacar", criticoEscolha: "abertura",
    testePronto: pausa.teste!, rng: rngFila([dado(4, 6)]) });
  assert.equal(abertura.danoFinal, 4);
  assert.ok(abertura.alvo.condicoes.includes("Exposto"));
});

test("condições: Exposto dá vantagem e some; Caído dos dois lados", () => {
  const a = lutador("A"); const alvo = lutador("Alvo");
  alvo.condicoes = ["Exposto", "Caído"];
  const cond = degrauCondicoes(a, alvo);
  assert.equal(cond.delta, 2); assert.equal(cond.consomeExposto, true);
  a.condicoes = ["Caído"];
  assert.equal(degrauCondicoes(a, alvo).delta, 1);
  const s = resolverAtaque({ atacante: lutador("A"), alvo, atributo: "FOR", degrauBase: 0,
    defesa: "nenhuma", dadoDano: 6, rotuloAcao: "Atacar",
    rng: rngFila([dado(5, 10), dado(5, 10), dado(3, 6)]) }); // degrau +2 = 2d10
  assert.ok(!s.alvo.condicoes.includes("Exposto"));
});

test("PV 0: Fora de Combate + cicatriz (teto 3); sangramento cobra no turno", () => {
  const a = lutador("A"); a.atributos.FOR = 12;
  const alvo = lutador("Alvo", 3); alvo.cicatrizes = 2;
  const s = resolverAtaque({ atacante: a, alvo, atributo: "FOR", degrauBase: 0,
    defesa: "nenhuma", dadoDano: 6, rotuloAcao: "Atacar",
    rng: rngFila([dado(5, 8), dado(5, 8), dado(6, 6)]) }); // 12 vs CD 10 sucesso, dano 6
  assert.equal(s.alvo.pv.atual, 0);
  assert.ok(s.alvo.condicoes.includes("Fora de Combate"));
  assert.equal(s.alvo.cicatrizes, 3);
  const sangrando = lutador("S", 5); sangrando.condicoes = ["Sangrando", "Sangrando"];
  const r = aplicarSangramento(sangrando);
  assert.equal(r.ficha.pv.atual, 3); assert.ok(r.eventos.length >= 1);
});

test("talento de reação cobra PM e define CD pelo atributo do teste", () => {
  const a = lutador("A"); const alvo = lutador("Alvo");
  alvo.atributos.VON = 12; alvo.pm = { atual: 8, max: 8 };
  const tal = { ...talentoVazio("Mente de Ferro"), acao: "Bloquear", custoPm: 2, teste: "VON" as const };
  const s = resolverAtaque({ atacante: a, alvo, atributo: "INT", degrauBase: 0,
    defesa: "talento", talentoReacao: tal, dadoDano: 6, rotuloAcao: "Véu Roxo",
    rng: rngFila([dado(4, 8), dado(4, 8)]) }); // 8 < CD VON 12
  assert.equal(s.falhou, true); assert.equal(s.alvo.pm.atual, 6);
});

test("área: raio do texto de alcance do talento", () => {
  assert.equal(raioAreaQuadrados("Área 3q"), 3);
  assert.equal(raioAreaQuadrados("Curto (6q)"), 0);
});

test("dados prontos (Dice+): resolução usa os valores 3D, sem rolar de novo", () => {
  const a = lutador("Atacante"); const alvo = lutador("Alvo");
  // rng que explodiria o resultado se fosse usado: prova que não rolou.
  const rngProibido = () => { throw new Error("não deveria rolar"); };
  const s = resolverAtaque({
    atacante: a, alvo, atributo: "FOR", degrauBase: 0, defesa: "esquiva",
    dadoDano: 6, rotuloAcao: "Atacar", rng: rngProibido,
    testePronto: {
      degrau: 0, rotuloDados: "2d8", dados: [7, 3], modificador: 0,
      total: 10, cd: 10, grau: "sucesso",
    },
    danoBrutoPronto: 2,
  });
  assert.equal(s.teste?.total, 10);
  assert.equal(s.danoFinal, 3); // piso do d6
  assert.equal(s.alvo.pv.atual, 12);
  // Bloquear com dano e bloqueio prontos (um pedido Dice+ só).
  const b = resolverAtaque({
    atacante: a, alvo: lutador("Alvo"), atributo: "FOR", degrauBase: 0,
    defesa: "bloqueio", dadoDano: 6, rotuloAcao: "Atacar", rng: rngProibido,
    danoBrutoPronto: 4, bloqueioBrutoPronto: 6,
  });
  assert.equal(b.danoBruto, 4);
  assert.equal(b.bloqueio, 6);
  assert.equal(b.danoFinal, 1);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  aplicarFolegoMax, comExclamacao, corArcoPv, destinoIniciativa, distanciaQuadrados,
  encerrarTurnoEstado, gastarMovimento, opcaoDentroDoAlcance, paParMaximos, pontosArco, proporcao,
  adicionarAoGrupo, idIndicador, mostrarNumeros, removerCombatentesAusentes, tokenSobClique,
} from "../src/combate-logic.ts";
import { combatePadrao, normalizarCombate } from "../src/model.ts";
import type { EstadoCombate } from "../src/model.ts";

function estado(): EstadoCombate {
  return {
    ativo: true, rodada: 1, iniciativa: "aliados", agindoId: null, alvosIds: [], auraMovimentoId: null,
    combatentes: [
      { tokenId: "pj1", nome: "PJ1", grupo: "aliados", agiu: false },
      { tokenId: "pj2", nome: "PJ2", grupo: "aliados", agiu: false },
      { tokenId: "lac", nome: "Lacaio", grupo: "ameacas", agiu: false },
    ],
  };
}

test("destino da iniciativa: falha passa ao oposto, sucesso mantém", () => {
  const c = estado();
  assert.equal(destinoIniciativa(c, c.combatentes[0]), "aliados");
  c.combatentes[0].falhou = true;
  assert.equal(destinoIniciativa(c, c.combatentes[0]), "ameacas");
});

test("encerrar turno: marca agiu, exclamações só nos viáveis, rodada vira", () => {
  let c = estado();
  c.agindoId = "pj1";
  assert.deepEqual(comExclamacao(c), ["pj1"]);
  c.combatentes[0].falhou = true;
  c = encerrarTurnoEstado(c, "pj1");
  assert.equal(c.iniciativa, "ameacas");
  assert.deepEqual(comExclamacao(c), ["lac"]);
  c = encerrarTurnoEstado(c, "lac"); // sem falha: mantém ameaças, mas só pj2 resta
  assert.equal(c.iniciativa, "aliados");
  assert.deepEqual(comExclamacao(c), ["pj2"]);
  c = encerrarTurnoEstado(c, "pj2");
  assert.equal(c.rodada, 2);
  assert.ok(c.combatentes.every((x) => !x.agiu));
});

test("movimento gasta PAr primeiro, depois PA", () => {
  assert.deepEqual(gastarMovimento(2, 1), { pa: 2, par: 0, gasto: "PAr" });
  assert.deepEqual(gastarMovimento(2, 0), { pa: 1, par: 0, gasto: "PA" });
  assert.equal(gastarMovimento(0, 0), null);
});

test("fôlego por categoria desconta dívida PAr→PA", () => {
  assert.deepEqual(aplicarFolegoMax(2, 1, 0), { pa: 2, par: 1, divida: 0 });
  assert.deepEqual(aplicarFolegoMax(2, 1, 2), { pa: 1, par: 0, divida: 0 });
  assert.deepEqual(aplicarFolegoMax(1, 1, 1), { pa: 1, par: 0, divida: 0 }); // lacaio
  assert.deepEqual(aplicarFolegoMax(3, 1, 3), { pa: 1, par: 0, divida: 0 }); // elite
  assert.deepEqual(paParMaximos("ameaca", "chefe"), { pa: 2, par: 0 });
  assert.deepEqual(paParMaximos("personagem"), { pa: 2, par: 1 });
});

test("filtro de alcance na grade; sem grade mostra tudo", () => {
  const origem = { x: 0, y: 0 };
  const longe = [{ x: 150 * 4, y: 0 }]; // 4 quadrados
  assert.equal(distanciaQuadrados(origem, longe[0], 150), 4);
  assert.equal(opcaoDentroDoAlcance("Adjacente", origem, longe, 150, true), false);
  assert.equal(opcaoDentroDoAlcance("Curto (6q)", origem, longe, 150, true), true);
  assert.equal(opcaoDentroDoAlcance("Adjacente", origem, longe, 150, false), true);
  assert.equal(opcaoDentroDoAlcance("Adjacente", origem, [{ x: 150, y: 150 }], 150, true), true);
});

test("proporção e cor do arco de PV escurece abaixo de 50%", () => {
  assert.equal(proporcao(15, 15), 1);
  assert.equal(proporcao(30, 15), 1);
  assert.equal(proporcao(-1, 15), 0);
  assert.equal(corArcoPv(1), corArcoPv(0.5));
  assert.notEqual(corArcoPv(0.25), corArcoPv(0.5));
  const lum = (hex: string) => parseInt(hex.slice(1, 3), 16);
  assert.ok(lum(corArcoPv(0)) < lum(corArcoPv(0.25)));
  assert.ok(lum(corArcoPv(0.25)) < lum(corArcoPv(0.5)));
});

test("pontos do arco cobrem início e fim", () => {
  const pts = pontosArco({ x: 0, y: 0 }, 100, 200, 340);
  assert.ok(pts.length > 10);
  assert.ok(Math.abs(Math.hypot(pts[0].x, pts[0].y) - 100) < 0.001);
  assert.ok(pts.every((p) => p.y < 20)); // arco superior
});

import { rotuloGrupo, textoFimTurno } from "../src/combate-logic.ts";
test("terminologia: Ameaças, nunca Inimigos; chat de fim de turno", () => {
  assert.equal(rotuloGrupo("ameacas"), "Ameaças");
  assert.equal(rotuloGrupo("aliados"), "Aliados");
  assert.match(textoFimTurno("Fighter", true, "ameacas", 1, 1), /com falha.*iniciativa com Ameaças/);
  assert.match(textoFimTurno("Lacaio", false, "aliados", 1, 2), /sem falha.*Rodada 2 começou/);
});

import { distanciaEspacos, opcaoDentroDoAlcance as opcaoAlc, pontosAura, posicaoParaAxial } from "../src/combate-logic.ts";
import { comVersao, VERSAO, VERSAO_QUERY } from "../src/versao.ts";

test("hex vertical (ponta p/ cima): vizinhos distam 1, alcance em espaços", () => {
  const dpi = 150;
  const size = dpi / Math.sqrt(3);
  // centro axial (q,r) -> pixel pointy-top
  const px = (q: number, r: number) => ({ x: size * Math.sqrt(3) * (q + r / 2), y: size * 1.5 * r });
  assert.deepEqual(posicaoParaAxial(px(2, 1), dpi, "HEX_VERTICAL"), { q: 2, r: 1 });
  assert.equal(distanciaEspacos(px(0, 0), px(1, 0), dpi, "HEX_VERTICAL"), 1);
  assert.equal(distanciaEspacos(px(0, 0), px(0, 1), dpi, "HEX_VERTICAL"), 1);
  assert.equal(distanciaEspacos(px(0, 0), px(1, -1), dpi, "HEX_VERTICAL"), 1);
  assert.equal(distanciaEspacos(px(0, 0), px(3, 1), dpi, "HEX_VERTICAL"), 4);
  assert.equal(distanciaEspacos(px(0, 0), px(6, 0), dpi, "HEX_VERTICAL"), 6);
  assert.equal(opcaoAlc("Adjacente", px(0, 0), [px(2, 0)], dpi, true, "HEX_VERTICAL"), false);
  assert.equal(opcaoAlc("Curto (6q)", px(0, 0), [px(6, 0)], dpi, true, "HEX_VERTICAL"), true);
});

test("hex horizontal (ponta p/ direita): vizinhos distam 1", () => {
  const dpi = 150;
  const size = dpi / Math.sqrt(3);
  const px = (q: number, r: number) => ({ x: size * 1.5 * q, y: size * Math.sqrt(3) * (r + q / 2) });
  assert.deepEqual(posicaoParaAxial(px(1, 2), dpi, "HEX_HORIZONTAL"), { q: 1, r: 2 });
  assert.equal(distanciaEspacos(px(0, 0), px(1, 0), dpi, "HEX_HORIZONTAL"), 1);
  assert.equal(distanciaEspacos(px(0, 0), px(0, 1), dpi, "HEX_HORIZONTAL"), 1);
  assert.equal(distanciaEspacos(px(0, 0), px(2, -1), dpi, "HEX_HORIZONTAL"), 2);
  assert.equal(distanciaEspacos(px(0, 0), px(-3, 3), dpi, "HEX_HORIZONTAL"), 3);
});

test("quadrada mantém Chebyshev; aura hex tem 6 lados orientados", () => {
  assert.equal(distanciaEspacos({ x: 0, y: 0 }, { x: 300, y: 150 }, 150, "SQUARE"), 2);
  const v = pontosAura({ x: 0, y: 0 }, 6, 150, "HEX_VERTICAL");
  assert.equal(v.length, 7);
  assert.ok(v[0].y < 0 && Math.abs(v[0].x) < 0.001); // ponta para cima
  const h = pontosAura({ x: 0, y: 0 }, 6, 150, "HEX_HORIZONTAL");
  assert.ok(h[0].x > 0 && Math.abs(h[0].y) < 0.001); // ponta para a direita
});

test("cache-bust: comVersao acrescenta ?v= e preserva existente", () => {
  assert.equal(VERSAO_QUERY, VERSAO.replaceAll(".", ""));
  assert.match(comVersao("https://x.test/index.html", { menu: "abc" }), new RegExp(`\\?v=${VERSAO_QUERY}&menu=abc$`));
  assert.match(comVersao("https://x.test/index.html?v=031"), /\?v=031$/);
});

import { motivoSelecaoIgnorada } from "../src/combate-logic.ts";
test("motivoSelecaoIgnorada explica cada barreira e libera o viável", () => {
  const c = estado();
  assert.equal(motivoSelecaoIgnorada(c, "pj1"), null);
  assert.match(motivoSelecaoIgnorada(c, "lac")!, /iniciativa/);
  assert.match(motivoSelecaoIgnorada(c, "sumiu")!, /fora dos grupos/);
  c.combatentes[0].agiu = true;
  assert.match(motivoSelecaoIgnorada(c, "pj1")!, /já agiu/);
  c.ativo = false;
  assert.match(motivoSelecaoIgnorada(c, "pj2")!, /não ativo/);
});

test("tokenSobClique: mais próximo dentro do raio, fora retorna null", () => {
  const cands = [
    { tokenId: "a", posicao: { x: 0, y: 0 }, raio: 75 },
    { tokenId: "b", posicao: { x: 60, y: 0 }, raio: 75 },
  ];
  assert.equal(tokenSobClique(cands, { x: 50, y: 0 })?.tokenId, "b");
  assert.equal(tokenSobClique(cands, { x: -70, y: 0 })?.tokenId, "a");
  assert.equal(tokenSobClique(cands, { x: 500, y: 500 }), null);
});

test("adicionarAoGrupo: seleção múltipla, move de grupo, não inicia combate", () => {
  const base = combatePadrao();
  const r1 = adicionarAoGrupo(base, [
    { tokenId: "1", nome: "PJ1" }, { tokenId: "2", nome: "PJ2" },
  ], "aliados");
  assert.equal(r1.adicionados, 2);
  assert.equal(r1.estado.ativo, false);
  const r2 = adicionarAoGrupo(r1.estado, [
    { tokenId: "2", nome: "PJ2" }, { tokenId: "3", nome: "Lacaio", chefe: false },
  ], "ameacas");
  assert.equal(r2.movidos, 1);
  assert.equal(r2.adicionados, 1);
  assert.equal(r2.estado.combatentes.find((x) => x.tokenId === "2")?.grupo, "ameacas");
  const r3 = adicionarAoGrupo(r2.estado, [{ tokenId: "3", nome: "Lacaio" }], "ameacas");
  assert.equal(r3.jaEstavam, 1);
  assert.equal(r3.estado.combatentes.length, 3);
});

test("migração: grupo antigo vira ameacas e alvoId legado vira alvosIds", () => {
  const c = normalizarCombate({
    ativo: true, rodada: 2, iniciativa: "inimigos", alvoId: "lac",
    combatentes: [{ tokenId: "lac", nome: "Lacaio", grupo: "inimigos", agiu: false }],
  });
  assert.equal(c.iniciativa, "ameacas");
  assert.equal(c.combatentes[0].grupo, "ameacas");
  assert.deepEqual(c.alvosIds, ["lac"]);
  assert.equal("alvoId" in c, false);
});

test("token apagado sai dos grupos e limpa agindo/aura/alvos/pendente", () => {
  const c = estado();
  c.agindoId = "lac"; c.auraMovimentoId = "lac"; c.alvosIds = ["lac", "pj1"];
  c.pendente = {
    id: "p1", tipo: "ataque", atacanteId: "pj1", rotulo: "Atacar", atributo: "FOR",
    areaRaioQ: 0, degrauBase: 0, custoPm: 0, aguardando: "reacao",
    alvoIds: ["lac"], resolvidos: [], donoId: "u1", criadaEm: 1,
  };
  const r = removerCombatentesAusentes(c, new Set(["pj1", "pj2"]));
  assert.deepEqual(r.removidos.map((x) => x.tokenId), ["lac"]);
  assert.equal(r.estado.combatentes.length, 2);
  assert.equal(r.estado.agindoId, null);
  assert.equal(r.estado.auraMovimentoId, null);
  assert.deepEqual(r.estado.alvosIds, []);
  assert.equal(r.estado.pendente, null);
  const intacto = removerCombatentesAusentes(c, new Set(["pj1", "pj2", "lac"]));
  assert.equal(intacto.removidos.length, 0);
});

test("indicadores locais: id determinístico e números de ameaça só p/ mestre", () => {
  assert.equal(idIndicador("tok1", "arco-pv"), "com.degrausdedados.indicador.tok1.arco-pv");
  assert.equal(idIndicador("tok1", "arco-pv"), idIndicador("tok1", "arco-pv"));
  assert.notEqual(idIndicador("tok1", "arco-pv"), idIndicador("tok1", "arco-pm"));
  assert.equal(mostrarNumeros("aliados", false), true);
  assert.equal(mostrarNumeros("ameacas", false), false);
  assert.equal(mostrarNumeros("ameacas", true), true);
});

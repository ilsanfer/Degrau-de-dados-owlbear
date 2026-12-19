import { test } from "node:test";
import assert from "node:assert/strict";
import {
  aplicarFolegoMax, comExclamacao, corArcoPv, destinoIniciativa, distanciaQuadrados,
  encerrarTurnoEstado, gastarMovimento, opcaoDentroDoAlcance, paParMaximos, pontosArco, proporcao,
} from "../src/combate-logic.ts";
import type { EstadoCombate } from "../src/model.ts";

function estado(): EstadoCombate {
  return {
    ativo: true, rodada: 1, iniciativa: "aliados", agindoId: null, alvoId: null, auraMovimentoId: null,
    combatentes: [
      { tokenId: "pj1", nome: "PJ1", grupo: "aliados", agiu: false },
      { tokenId: "pj2", nome: "PJ2", grupo: "aliados", agiu: false },
      { tokenId: "lac", nome: "Lacaio", grupo: "inimigos", agiu: false },
    ],
  };
}

test("destino da iniciativa: falha passa ao oposto, sucesso mantém", () => {
  const c = estado();
  assert.equal(destinoIniciativa(c, c.combatentes[0]), "aliados");
  c.combatentes[0].falhou = true;
  assert.equal(destinoIniciativa(c, c.combatentes[0]), "inimigos");
});

test("encerrar turno: marca agiu, exclamações só nos viáveis, rodada vira", () => {
  let c = estado();
  c.agindoId = "pj1";
  assert.deepEqual(comExclamacao(c), ["pj1"]);
  c.combatentes[0].falhou = true;
  c = encerrarTurnoEstado(c, "pj1");
  assert.equal(c.iniciativa, "inimigos");
  assert.deepEqual(comExclamacao(c), ["lac"]);
  c = encerrarTurnoEstado(c, "lac"); // sem falha: mantém inimigos, mas só pj2 resta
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
  assert.equal(rotuloGrupo("inimigos"), "Ameaças");
  assert.equal(rotuloGrupo("aliados"), "Aliados");
  assert.match(textoFimTurno("Fighter", true, "inimigos", 1, 1), /com falha.*iniciativa com Ameaças/);
  assert.match(textoFimTurno("Lacaio", false, "aliados", 1, 2), /sem falha.*Rodada 2 começou/);
});

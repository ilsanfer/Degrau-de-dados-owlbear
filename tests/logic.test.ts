import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ESCADA,
  aplicarFolego,
  aplicarPisoDeDano,
  dadosDoDegrau,
  deteriorarRiqueza,
  grauDoTeste,
  modificador,
  pmInicial,
  pvInicial,
  rolarDano,
  rolarTeste,
} from "../src/logic.ts";

test("escada tem 9 degraus de 2d4 a 2d12 com base 2d8", () => {
  assert.equal(ESCADA.length, 9);
  assert.equal(dadosDoDegrau(-4).rotulo, "2d4");
  assert.equal(dadosDoDegrau(0).rotulo, "2d8");
  assert.equal(dadosDoDegrau(4).rotulo, "2d12");
  assert.deepEqual(dadosDoDegrau(1).dados, [8, 10]);
  assert.deepEqual(dadosDoDegrau(-1).dados, [6, 8]);
  // piso e teto
  assert.equal(dadosDoDegrau(-99).rotulo, "2d4");
  assert.equal(dadosDoDegrau(99).rotulo, "2d12");
});

test("modificador = valor − 10", () => {
  assert.equal(modificador(9), -1);
  assert.equal(modificador(10), 0);
  assert.equal(modificador(12), 2);
  assert.equal(modificador(14), 4);
});

test("graus de sucesso com margens de 4", () => {
  assert.equal(grauDoTeste(14, 10), "critico");
  assert.equal(grauDoTeste(13, 10), "sucesso");
  assert.equal(grauDoTeste(10, 10), "sucesso");
  assert.equal(grauDoTeste(9, 10), "falha");
  assert.equal(grauDoTeste(7, 10), "falha");
  assert.equal(grauDoTeste(6, 10), "falha-critica");
});

test("rolarTeste soma dados + modificador (rng determinístico)", () => {
  const seq = [0, 0.999]; // 1 e máximo
  let i = 0;
  const rng = () => seq[i++];
  const r = rolarTeste(0, 12, 10, rng); // 2d8: 1 e 8, +2 = 11
  assert.deepEqual(r.dados, [1, 8]);
  assert.equal(r.total, 11);
  assert.equal(r.grau, "sucesso");
});

test("piso de dano só em alvo único", () => {
  assert.equal(aplicarPisoDeDano(1, 6), 3);
  assert.equal(aplicarPisoDeDano(3, 6), 3);
  assert.equal(aplicarPisoDeDano(5, 12), 6);
  assert.equal(aplicarPisoDeDano(12, 12), 12);
  const area = rolarDano(12, true, () => 0); // rola 1
  assert.equal(area.final, 1);
  const unico = rolarDano(12, false, () => 0);
  assert.equal(unico.final, 6);
  assert.equal(unico.pisoAplicado, true);
});

test("dado de riqueza deteriora ao rolar 1", () => {
  assert.deepEqual(deteriorarRiqueza(8, 1), { dado: 6, esgotou: false });
  assert.deepEqual(deteriorarRiqueza(6, 1), { dado: 4, esgotou: false });
  assert.deepEqual(deteriorarRiqueza(4, 1), { dado: 4, esgotou: true });
  assert.deepEqual(deteriorarRiqueza(4, 3), { dado: 4, esgotou: false });
});

test("fôlego restaura PA/PAr descontando a dívida na ordem PAr→PA→PA", () => {
  assert.deepEqual(aplicarFolego(0), { pa: 2, par: 1, divida: 0 });
  assert.deepEqual(aplicarFolego(1), { pa: 2, par: 0, divida: 0 });
  assert.deepEqual(aplicarFolego(2), { pa: 1, par: 0, divida: 0 });
  assert.deepEqual(aplicarFolego(3), { pa: 0, par: 0, divida: 0 });
});

test("PV/PM iniciais do nível 1", () => {
  assert.equal(pvInicial(9, 10), 15);
  assert.equal(pvInicial(12, 10), 17);
  assert.equal(pmInicial(12, 11), 10);
  assert.equal(pmInicial(10, 10), 8);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { pvPmMaximos } from "../src/config.ts";
import { construirFicha, rascunhoPadrao, validarCriacao } from "../src/criacao.ts";
import { marcasSangrando, normalizarFicha } from "../src/model.ts";

function rascunhoValido() {
  const r = rascunhoPadrao("Teste");
  r.ancestralidade = "Elfo"; // FOR restrito
  r.atributos = { FOR: 9, DES: 12, INT: 10, VON: 10 }; // soma 41
  r.origem = "Cultista"; r.profissao = "Erudito";
  r.talentos[0].nome = "Graça Élfica"; r.talentos[1].nome = "Véu Roxo";
  r.talentos[1].custoPm = 2; r.talentos[1].custoPa = 1;
  return r;
}

test("criação válida não tem erros e constrói ficha com kit e PV/PM", () => {
  const r = rascunhoValido();
  assert.deepEqual(validarCriacao(r), {});
  const f = construirFicha(r);
  assert.equal(f.tipo, "personagem");
  assert.equal(f.pv.max, 17); // 15 + 2 (DES 12)
  assert.equal(f.pm.max, 8);
  assert.equal(f.equipamentos.length, 3); // kit 1
  assert.equal(f.talentos[1].custoPm, 2);
});

test("validação: soma, restrição ancestral, faixa e campos obrigatórios", () => {
  const r = rascunhoValido();
  r.atributos = { FOR: 12, DES: 12, INT: 10, VON: 10 }; // FOR restrito + soma 44
  r.origem = ""; r.talentos[0].nome = "";
  const erros = validarCriacao(r);
  assert.ok(erros["atr-FOR"]);
  assert.ok(erros.atributos);
  assert.ok(erros.origem);
  assert.ok(erros["talento-0"]);
  const r2 = rascunhoValido();
  r2.atributos.DES = 13;
  assert.ok(validarCriacao(r2)["atr-DES"]);
});

test("PV/PM por categoria de ameaça e nível", () => {
  const atr = { FOR: 10, DES: 10, INT: 10, VON: 10 };
  assert.deepEqual(pvPmMaximos(atr, 1), { pv: 15, pm: 8 });
  assert.deepEqual(pvPmMaximos(atr, 1, "lacaio"), { pv: 7, pm: 4 }); // base à metade
  assert.deepEqual(pvPmMaximos(atr, 3, "comum"), { pv: 17, pm: 10 }); // +2/nível dividido
  assert.deepEqual(pvPmMaximos(atr, 3, "elite"), { pv: 18, pm: 11 }); // +3/nível
  assert.deepEqual(pvPmMaximos(atr, 3, "chefe"), { pv: 19, pm: 12 }); // +4/nível
  assert.deepEqual(pvPmMaximos(atr, 3, "lacaio"), { pv: 8, pm: 5 }); // +1/nível
});

test("ameaça construída aplica PA/PAr da categoria", () => {
  const r = rascunhoValido();
  r.tipo = "ameaca"; r.categoria = "lacaio"; r.nivel = 2;
  const f = construirFicha(r);
  assert.equal(f.pa, 1); assert.equal(f.par, 1);
  r.categoria = "chefe";
  const chefe = construirFicha(r);
  assert.equal(chefe.pa, 2); assert.equal(chefe.par, 0);
});

test("migração v0.2: talentos texto, armadura/escudo e inventário viram estruturados", () => {
  const antiga = {
    versao: 1, nome: "Barbarian", ancestralidade: "Anão", origem: "Plebe Urbana", profissao: "Ferreiro",
    nivel: 1, xp: 0, atributos: { FOR: 12, DES: 10, INT: 9, VON: 10 },
    pv: { atual: 15, max: 15 }, pm: { atual: 8, max: 8 }, pa: 2, par: 1, divida: 0,
    cicatrizes: 1, sangrando: 0, condicoes: ["Exposto"], armadura: "pesada", escudo: "pesado",
    riqueza: 2, dadoRiqueza: 4,
    talentos: ["Mover com o Barro (2 PM, 1 PA) — desliza pela terra", "Pele de Pedra (passivo) — resistência"],
    inventario: ["Arma pesada (1d8)", "Armadura pesada (bloqueio d10)", "Corda"],
    notas: "oi",
  };
  const f = normalizarFicha(antiga, "Barbarian")!;
  assert.equal(f.versao, 2);
  assert.equal(f.cicatrizes, 1);
  assert.equal(f.talentos[0].nome, "Mover com o Barro");
  assert.equal(f.talentos[0].custoPm, 2);
  assert.equal(f.talentos[0].custoPa, 1);
  assert.equal(f.talentos[1].gatilho, "Passivo");
  const tipos = f.equipamentos.map((e) => e.kind + ":" + (e.tipoDefesa ?? e.tipoArma ?? e.nome));
  assert.ok(tipos.includes("defesa:armadura-pesada"));
  assert.ok(tipos.includes("defesa:escudo-pesado"));
  assert.ok(tipos.includes("arma:pesada"));
  assert.equal(f.equipamentos.filter((e) => e.tipoDefesa === "armadura-pesada").length, 1); // sem duplicar
  assert.ok(f.equipamentos.some((e) => e.kind === "item" && e.nome === "Corda"));
});

test("normalizar lixo retorna null; ficha v2 passa intacta", () => {
  assert.equal(normalizarFicha(null, "X"), null);
  assert.equal(normalizarFicha("texto", "X"), null);
  const f = construirFicha(rascunhoValido());
  const deNovo = normalizarFicha(JSON.parse(JSON.stringify(f)), "Teste")!;
  assert.equal(deNovo.talentos[1].nome, "Véu Roxo");
  assert.equal(deNovo.equipamentos.length, f.equipamentos.length);
});

test("regressão: bloqueios grátis do escudo sobrevivem à normalização", () => {
  const f = construirFicha(rascunhoValido());
  f.bloqueiosGratisUsados = 1;
  const deNovo = normalizarFicha(JSON.parse(JSON.stringify(f)), "Teste")!;
  assert.equal(deNovo.bloqueiosGratisUsados, 1);
});

test("Sangrando fonte única: contador legado vira marcas na lista de condições", () => {
  const antiga = { ...construirFicha(rascunhoValido()), sangrando: 2, condicoes: ["Exposto"] };
  const f = normalizarFicha(antiga, "Teste")!;
  assert.equal(marcasSangrando(f), 2);
  assert.ok(f.condicoes.includes("Exposto"));
  assert.equal("sangrando" in f, false);
  const ambas = { ...construirFicha(rascunhoValido()), sangrando: 1, condicoes: ["Sangrando", "Sangrando", "Sangrando"] };
  assert.equal(marcasSangrando(normalizarFicha(ambas, "Teste")!), 3);
});

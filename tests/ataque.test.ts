import { test } from "node:test";
import assert from "node:assert/strict";
import {
  armaDoBotaoGenerico, cancelarPendenteEstado, cobrarCustoPendente,
  diagnosticarAtaque, escolherAlvoPendente, pendenteDeAtaque,
} from "../src/ataque-logic.ts";
import { alcanceMaxQuadrados, distanciaEntreTokens } from "../src/combate-logic.ts";
import { equipamentoDoKit, fichaPadrao, normalizarFicha } from "../src/model.ts";
import type { EstadoCombate, Ficha } from "../src/model.ts";
import { resolverAtaque } from "../src/resolucao.ts";

const GRADE = { dpi: 150, temGrade: true, tipo: "SQUARE" as const };

function lutador(nome: string): Ficha {
  const f = fichaPadrao(nome);
  f.equipamentos = [equipamentoDoKit("arma-leve"), equipamentoDoKit("armadura-leve")];
  return f;
}

function combate(): EstadoCombate {
  return {
    ativo: true, rodada: 1, iniciativa: "aliados", agindoId: "pj1",
    alvosIds: [], pendente: null, auraMovimentoId: null,
    combatentes: [
      { tokenId: "pj1", nome: "PJ1", grupo: "aliados", agiu: false },
      { tokenId: "lac", nome: "Lacaio", grupo: "ameacas", agiu: false },
    ],
  };
}

const rngFila = (valores: number[]) => {
  let i = 0;
  return () => valores[Math.min(i++, valores.length - 1)];
};
const dado = (resultado: number, faces: number) => (resultado - 0.5) / faces;

// --- Sintoma 1: aliado com lacaio adjacente sem Atacar ---------------------

test("adjacente (lado e diagonal) tem arma no alcance; longe não, com motivo e distância", () => {
  const f = lutador("PJ1");
  const origem = { x: 0, y: 0 };
  for (const alvo of [{ x: 150, y: 0 }, { x: 150, y: 150 }, { x: 170, y: 20 }]) {
    const diag = diagnosticarAtaque(f, origem, [alvo], GRADE);
    assert.equal(diag.armasNoAlcance.length, 1, `alvo ${JSON.stringify(alvo)}`);
    assert.equal(diag.motivoSemAtaque, null);
  }
  const longe = diagnosticarAtaque(f, origem, [{ x: 450, y: 0 }], GRADE);
  assert.equal(longe.armasNoAlcance.length, 0);
  assert.equal(longe.distanciaMaisProxima, 3);
  assert.match(longe.motivoSemAtaque!, /mais próximo a 3 espaço/);
  assert.match(longe.motivoSemAtaque!, /Arma leve \(Adjacente\)/);
});

test("token grande encostado: centro longe não esconde Atacar (raio descontado)", () => {
  const f = lutador("PJ1");
  // Aliado 2×2 (raio 1) encostado em lacaio 2×2: centros a 2 células.
  const origem = { x: 0, y: 0, raioEspacos: 1 };
  const alvo = { x: 300, y: 0, raioEspacos: 1 };
  assert.equal(distanciaEntreTokens(origem, alvo, 150), 1);
  assert.equal(diagnosticarAtaque(f, origem, [alvo], GRADE).armasNoAlcance.length, 1);
  // Grande contra normal encostado: centros a 1,5 célula.
  assert.equal(distanciaEntreTokens(origem, { x: 225, y: 0, raioEspacos: 0.5 }, 150), 1);
});

test("hex adjacente tem ataque; alcance em texto variado é interpretado", () => {
  const f = lutador("PJ1");
  const dpi = 150;
  const size = dpi / Math.sqrt(3);
  const vizinho = { x: size * Math.sqrt(3), y: 0 }; // axial (1,0) HEX_VERTICAL
  const diag = diagnosticarAtaque(f, { x: 0, y: 0 }, [vizinho],
    { dpi, temGrade: true, tipo: "HEX_VERTICAL" });
  assert.equal(diag.armasNoAlcance.length, 1);

  assert.equal(alcanceMaxQuadrados("Adjacente"), 1.5);
  assert.equal(alcanceMaxQuadrados("Adjacente (1q)"), 1.5);
  assert.equal(alcanceMaxQuadrados("1 espaço"), 1.5);
  assert.equal(alcanceMaxQuadrados("Corpo a corpo"), 1.5);
  assert.equal(alcanceMaxQuadrados("Curto (6q)"), 6);
  assert.equal(alcanceMaxQuadrados("6 espaços"), 6);
  assert.equal(alcanceMaxQuadrados("alcance 12"), 12);
  assert.equal(alcanceMaxQuadrados(undefined), 1.5);
});

test("ficha herdada sem arma ganha ataque desarmado; arma só no inventário é recuperada", () => {
  const semArma = normalizarFicha({
    nome: "Fighter", equipamentos: [{ kind: "defesa", nome: "Armadura leve", tipoDefesa: "armadura-leve", dadoBloqueio: 6, equipado: true, modulos: [] }],
  }, "Fighter")!;
  const desarmado = semArma.equipamentos.find((e) => e.kind === "arma");
  assert.equal(desarmado?.nome, "Ataque desarmado");
  assert.equal(desarmado?.equipado, true);
  assert.equal(diagnosticarAtaque(semArma, { x: 0, y: 0 }, [{ x: 150, y: 0 }], GRADE).armasNoAlcance.length, 1);
  // Id estável entre normalizações (sem churn a cada leitura).
  const deNovo = normalizarFicha(JSON.parse(JSON.stringify(semArma)), "Fighter")!;
  assert.equal(deNovo.equipamentos.filter((e) => e.kind === "arma").length, 1);
  assert.equal(deNovo.equipamentos.find((e) => e.kind === "arma")?.id, desarmado?.id);

  const soInventario = normalizarFicha({
    nome: "Ranger",
    equipamentos: [{ kind: "defesa", nome: "Armadura leve", tipoDefesa: "armadura-leve", dadoBloqueio: 6, equipado: true, modulos: [] }],
    inventario: ["Arma leve (1d6)", "Corda"],
  }, "Ranger")!;
  assert.ok(soInventario.equipamentos.some((e) => e.kind === "arma" && e.equipado && e.dadoDano === 6));
});

test("equipamento legado sem kind/equipado/alcance e dado em texto vira arma equipada", () => {
  const f = normalizarFicha({
    nome: "Teste PJ2",
    equipamentos: [{ nome: "Espada curta", dadoDano: "1d6" }],
  }, "Teste PJ2")!;
  const arma = f.equipamentos.find((e) => e.kind === "arma")!;
  assert.equal(arma.equipado, true);
  assert.equal(arma.dadoDano, 6);
  assert.equal(arma.alcance, "Adjacente");
  assert.equal(diagnosticarAtaque(f, { x: 0, y: 0 }, [{ x: 150, y: 0 }], GRADE).armasNoAlcance.length, 1);
});

test("arma desequipada: diagnóstico acionável, sem fingir alcance", () => {
  const f = lutador("PJ1");
  f.equipamentos[0].equipado = false;
  const diag = diagnosticarAtaque(f, { x: 0, y: 0 }, [{ x: 150, y: 0 }], GRADE);
  assert.equal(diag.armasNoAlcance.length, 0);
  assert.deepEqual(diag.armasDesequipadas.map((e) => e.nome), ["Arma leve"]);
  assert.match(diag.motivoSemAtaque!, /Arma desequipada: Arma leve\. Equipe para atacar\./);
  // equipado: false explícito sobrevive à normalização.
  const deNovo = normalizarFicha(JSON.parse(JSON.stringify(f)), "PJ1")!;
  assert.equal(deNovo.equipamentos.find((e) => e.kind === "arma")?.equipado, false);
});

// --- Sintoma 2: Atacar genérico gastava PA sem mira/reação -----------------

test("botão genérico Atacar: uma arma vira mira; várias pedem escolha; nenhuma explica", () => {
  const f = lutador("PJ1");
  const diag = diagnosticarAtaque(f, { x: 0, y: 0 }, [{ x: 150, y: 0 }], GRADE);
  const escolha = armaDoBotaoGenerico(diag);
  assert.ok("arma" in escolha && escolha.arma.nome === "Arma leve");

  f.equipamentos.push(equipamentoDoKit("arma-leve-disparo"));
  const diag2 = diagnosticarAtaque(f, { x: 0, y: 0 }, [{ x: 150, y: 0 }], GRADE);
  const escolha2 = armaDoBotaoGenerico(diag2);
  assert.ok("erro" in escolha2 && /Escolha a arma/.test(escolha2.erro));

  const diag3 = diagnosticarAtaque(lutador("PJ1"), { x: 0, y: 0 }, [{ x: 900, y: 0 }], GRADE);
  const escolha3 = armaDoBotaoGenerico(diag3);
  assert.ok("erro" in escolha3 && /Sem alvo no alcance/.test(escolha3.erro));
});

test("fluxo completo: mira sem custo → alvo ◎ → reação Esquivar → dano e PA só na resolução", () => {
  const atacante = lutador("PJ1");
  atacante.atributos.FOR = 12;
  const alvo = lutador("Lacaio");
  alvo.atributos.DES = 10;
  const arma = atacante.equipamentos.find((e) => e.kind === "arma")!;

  // Atacar abre a mira; PA intacto.
  let estado = combate();
  estado.pendente = pendenteDeAtaque("pj1", arma, false);
  assert.equal(estado.pendente.aguardando, "mira");
  assert.equal(atacante.pa, 2);

  const posicoes = new Map([
    ["pj1", { x: 0, y: 0 }],
    ["lac", { x: 150, y: 0 }],
  ]);
  const escolha = escolherAlvoPendente(estado, "lac", posicoes, GRADE);
  assert.equal(escolha.erro, null);
  estado = escolha.estado;
  assert.equal(estado.pendente?.aguardando, "reacao");
  assert.deepEqual(estado.alvosIds, ["lac"]); // ícone ◎
  assert.equal(atacante.pa, 2); // ainda sem custo

  // Reação Esquivar resolve: teste 2d8 5+5+2=12 vs CD 10, dano d6=4.
  const atacanteResolvendo = structuredClone(atacante);
  cobrarCustoPendente(atacanteResolvendo, estado.pendente!);
  const saida = resolverAtaque({
    atacante: atacanteResolvendo, alvo, atributo: estado.pendente!.atributo,
    degrauBase: estado.pendente!.degrauBase, defesa: "esquiva",
    dadoDano: estado.pendente!.dadoDano, rotuloAcao: estado.pendente!.rotulo,
    rng: rngFila([dado(5, 8), dado(5, 8), dado(4, 6)]),
  });
  assert.equal(saida.atacante.pa, 1); // 1 PA cobrado na resolução
  assert.equal(saida.falhou, false);
  assert.equal(saida.danoFinal, 4);
  assert.equal(saida.alvo.pv.atual, alvo.pv.atual - 4);
  assert.match(saida.eventos.join(" "), /Esquiva CD 10/);
});

test("fluxo com Bloquear: acerto automático, dano reduzido, custo uma única vez", () => {
  const atacante = lutador("Lacaio");
  const alvo = lutador("PJ1");
  const arma = atacante.equipamentos.find((e) => e.kind === "arma")!;
  let estado = combate();
  estado.pendente = pendenteDeAtaque("lac", arma, false);
  const posicoes = new Map([["pj1", { x: 0, y: 0 }], ["lac", { x: 150, y: 0 }]]);
  estado = escolherAlvoPendente(estado, "pj1", posicoes, GRADE).estado;
  assert.equal(estado.pendente?.aguardando, "reacao");

  const resolvendo = structuredClone(atacante);
  cobrarCustoPendente(resolvendo, estado.pendente!);
  estado.pendente!.custosCobrados = true;
  cobrarCustoPendente(resolvendo, estado.pendente!); // segunda vez não cobra
  assert.equal(resolvendo.pa, atacante.pa - 1);

  // dano d6=6, bloqueio d6=2 → 4
  const saida = resolverAtaque({
    atacante: resolvendo, alvo, atributo: "FOR", degrauBase: 0, defesa: "bloqueio",
    dadoDano: 6, rotuloAcao: estado.pendente!.rotulo,
    rng: rngFila([dado(6, 6), dado(2, 6)]),
  });
  assert.equal(saida.acertou, true);
  assert.equal(saida.danoFinal, 4);
  assert.equal(saida.alvo.pv.atual, alvo.pv.atual - 4);
});

test("mira recusada com motivo: próprio atacante, fora dos grupos, fora do alcance", () => {
  const arma = equipamentoDoKit("arma-leve");
  const base = combate();
  base.pendente = pendenteDeAtaque("pj1", arma, false);
  const posicoes = new Map([["pj1", { x: 0, y: 0 }], ["lac", { x: 150, y: 0 }]]);

  assert.match(escolherAlvoPendente(base, "pj1", posicoes, GRADE).erro!, /próprio atacante/);
  assert.match(escolherAlvoPendente(base, "fantasma", posicoes, GRADE).erro!, /grupos da iniciativa/);
  const comAliado = combate();
  comAliado.combatentes.push({ tokenId: "pj2", nome: "PJ2", grupo: "aliados", agiu: false });
  comAliado.pendente = pendenteDeAtaque("pj1", arma, false);
  assert.match(escolherAlvoPendente(comAliado, "pj2", posicoes, GRADE).erro!, /mesmo grupo/);

  const longe = new Map([["pj1", { x: 0, y: 0 }], ["lac", { x: 600, y: 0 }]]);
  const recusado = escolherAlvoPendente(base, "lac", longe, GRADE);
  assert.match(recusado.erro!, /fora do alcance/);
  assert.equal(recusado.estado.pendente?.aguardando, "mira"); // segue mirando
  assert.deepEqual(recusado.estado.alvosIds, []);
});

test("cancelar a mira limpa pendente e ◎ sem custo; repetição dá desvantagem", () => {
  const atacante = lutador("PJ1");
  const arma = atacante.equipamentos.find((e) => e.kind === "arma")!;
  let estado = combate();
  estado.pendente = pendenteDeAtaque("pj1", arma, true);
  assert.equal(estado.pendente.degrauBase, -1);
  estado.alvosIds = ["lac"];
  estado = cancelarPendenteEstado(estado);
  assert.equal(estado.pendente, null);
  assert.deepEqual(estado.alvosIds, []);
  assert.equal(atacante.pa, 2);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  RoladorDados3D, extrairDadosResultado, notacaoDados,
} from "../src/dados-3d.ts";
import type { CanalBroadcast } from "../src/dados-3d.ts";

/** Broadcast falso: registra pedidos e responde conforme o roteiro. */
function canalFalso(roteiro: {
  presente?: boolean;
  resultado?: (pedido: Record<string, unknown>) => unknown;
  erro?: (pedido: Record<string, unknown>) => unknown;
  responderPedido?: boolean;
}) {
  const ouvintes = new Map<string, Array<(dados: unknown) => void>>();
  const enviados: Array<{ canal: string; dados: Record<string, unknown>; destino: string }> = [];
  const entregar = (canal: string, dados: unknown) => {
    for (const cb of ouvintes.get(canal) ?? []) cb(dados);
  };
  const canal: CanalBroadcast = {
    enviar: async (nome, dados, destino) => {
      const d = dados as Record<string, unknown>;
      enviados.push({ canal: nome, dados: d, destino });
      if (nome === "dice-plus/isReady" && roteiro.presente) {
        queueMicrotask(() => entregar(nome, {
          requestId: d.requestId, ready: true, timestamp: 1, features: ["replay"],
        }));
      }
      if (nome === "dice-plus/roll-request" && roteiro.responderPedido !== false) {
        queueMicrotask(() => {
          if (roteiro.erro) entregar(`${d.source}/roll-error`, roteiro.erro(d));
          if (roteiro.resultado) entregar(`${d.source}/roll-result`, roteiro.resultado(d));
        });
      }
    },
    ouvir: (nome, cb) => {
      const lista = ouvintes.get(nome) ?? [];
      lista.push(cb);
      ouvintes.set(nome, lista);
      return () => undefined;
    },
  };
  return { canal, enviados, entregar };
}

function resultadoDice(rollId: string, dados: Array<{ faces: number; valor: number }>, total: number) {
  return {
    rollId, playerId: "u1", playerName: "Jogador", rollTarget: "everyone", timestamp: 1,
    result: {
      rollId, diceNotation: "2d8+2", totalValue: total, rollSummary: `= ${total}`,
      groups: dados.map((d) => ({
        diceType: `d${d.faces}`,
        dice: [{ diceId: "x", rollId, diceType: `d${d.faces}`, value: d.valor, kept: true }],
        total: d.valor, isNegative: false,
      })),
    },
  };
}

const jogador = async () => ({ id: "u1", nome: "Jogador" });

test("notacaoDados monta a escada e modificador", () => {
  assert.equal(notacaoDados([8, 8]), "2d8");
  assert.equal(notacaoDados([8, 10], 2), "1d8+1d10+2");
  assert.equal(notacaoDados([4, 6], -1), "1d4+1d6-1");
  assert.equal(notacaoDados([6]), "1d6");
  assert.equal(notacaoDados([12, 12], 0), "2d12");
});

test("extrairDadosResultado lê groups/dice/kept e valida o total", () => {
  const payload = resultadoDice("r1", [{ faces: 8, valor: 7 }, { faces: 10, valor: 9 }], 18);
  const r = extrairDadosResultado(payload, [8, 10], 2);
  assert.deepEqual(r?.dados, [7, 9]);
  assert.equal(r?.total, 18);
  assert.equal(r?.via, "dice-plus");
  // Total divergente, dado fora do alcance e payload estranho: null.
  assert.equal(extrairDadosResultado(
    resultadoDice("r1", [{ faces: 8, valor: 7 }, { faces: 10, valor: 9 }], 99), [8, 10], 2), null);
  assert.equal(extrairDadosResultado(
    resultadoDice("r1", [{ faces: 8, valor: 20 }], 20), [8]), null);
  assert.equal(extrairDadosResultado({ result: { groups: [] } }, [8]), null);
  assert.equal(extrairDadosResultado(null, [8]), null);
});

test("presente: ready-check, pedido sem popup e resultado estruturado na resolução", async () => {
  const { canal, enviados } = canalFalso({
    presente: true,
    resultado: (p) => resultadoDice(p.rollId as string,
      [{ faces: 8, valor: 7 }, { faces: 10, valor: 9 }], 18),
  });
  const rolador = new RoladorDados3D(canal, { jogador });
  assert.equal(await rolador.verificarPresenca(), true);
  const r = await rolador.rolarComFallback({ faces: [8, 10], modificador: 2, personagem: "Fighter" });
  assert.equal(r.via, "dice-plus");
  assert.deepEqual(r.dados, [7, 9]);
  assert.equal(r.total, 18);
  const pedido = enviados.find((e) => e.canal === "dice-plus/roll-request")!;
  assert.equal(pedido.destino, "ALL");
  assert.equal(pedido.dados.diceNotation, "1d8+1d10+2");
  assert.equal(pedido.dados.showResults, false); // popup deles não abre
  assert.equal(pedido.dados.rollTarget, "everyone");
  assert.equal(pedido.dados.rollAs, "Fighter");
  assert.equal(pedido.dados.source, "com.degrausdedados");
  // Payload mínimo, muito abaixo do teto de broadcast.
  assert.ok(JSON.stringify(pedido.dados).length < 1024);
  // Ready-check em cache: segunda rolagem não pergunta de novo.
  const antes = enviados.filter((e) => e.canal === "dice-plus/isReady").length;
  await rolador.rolarComFallback({ faces: [8, 10], modificador: 2 });
  assert.equal(enviados.filter((e) => e.canal === "dice-plus/isReady").length, antes);
});

test("ausente: ready-check estoura o timeout e cai para a calculada", async () => {
  const { canal, enviados } = canalFalso({ presente: false });
  const rolador = new RoladorDados3D(canal, {
    jogador, timeoutProntoMs: 20, rng: () => 0.5,
  });
  const r = await rolador.rolarComFallback({ faces: [8, 8], modificador: 1 });
  assert.equal(r.via, "calculada");
  assert.deepEqual(r.dados, [5, 5]);
  assert.equal(r.total, 11);
  // Sem Dice+, nenhum pedido de rolagem é enviado.
  assert.equal(enviados.some((e) => e.canal === "dice-plus/roll-request"), false);
});

test("desligado na config: nem ready-check, direto calculada", async () => {
  const { canal, enviados } = canalFalso({ presente: true });
  const rolador = new RoladorDados3D(canal, {
    jogador, habilitado: () => false, rng: () => 0,
  });
  const r = await rolador.rolarComFallback({ faces: [6] });
  assert.equal(r.via, "calculada");
  assert.deepEqual(r.dados, [1]);
  assert.equal(enviados.length, 0);
});

test("erro do Dice+ (fairness test) cai para a calculada sem travar", async () => {
  const { canal } = canalFalso({
    presente: true,
    erro: (p) => ({
      rollId: p.rollId,
      error: "Dice+ is running a fairness test. Try again when it finishes.",
      notation: p.diceNotation,
    }),
  });
  const rolador = new RoladorDados3D(canal, { jogador, rng: () => 0.99 });
  const r = await rolador.rolarComFallback({ faces: [6] });
  assert.equal(r.via, "calculada");
  assert.deepEqual(r.dados, [6]);
});

test("warning não cancela: a rolagem foi e o resultado vale", async () => {
  const { canal } = canalFalso({
    presente: true,
    erro: (p) => ({ rollId: p.rollId, warning: true, error: "parte ignorada", notation: p.diceNotation }),
    resultado: (p) => resultadoDice(p.rollId as string, [{ faces: 6, valor: 5 }], 5),
  });
  const rolador = new RoladorDados3D(canal, { jogador });
  const r = await rolador.rolarComFallback({ faces: [6] });
  assert.equal(r.via, "dice-plus");
  assert.deepEqual(r.dados, [5]);
});

test("timeout da rolagem cai para a calculada e ignora resultado atrasado", async () => {
  const { canal, enviados, entregar } = canalFalso({
    presente: true, responderPedido: false,
  });
  const rolador = new RoladorDados3D(canal, {
    jogador, timeoutRolagemMs: 30, rng: () => 0,
  });
  const r = await rolador.rolarComFallback({ faces: [8, 8] });
  assert.equal(r.via, "calculada");
  assert.deepEqual(r.dados, [1, 1]);
  // Resultado atrasado com o rollId certo não muda nada nem quebra.
  const pedido = enviados.find((e) => e.canal === "dice-plus/roll-request")!;
  entregar("com.degrausdedados/roll-result",
    resultadoDice(pedido.dados.rollId as string,
      [{ faces: 8, valor: 8 }, { faces: 8, valor: 8 }], 16));
  assert.deepEqual(r.dados, [1, 1]);
});

test("resposta duplicada de vários clientes: a primeira vence", async () => {
  const { canal, enviados, entregar } = canalFalso({
    presente: true, responderPedido: false,
  });
  const rolador = new RoladorDados3D(canal, { jogador, timeoutRolagemMs: 500 });
  const promessa = rolador.rolarComFallback({ faces: [6] });
  await new Promise((r) => setTimeout(r, 10));
  const pedido = enviados.find((e) => e.canal === "dice-plus/roll-request")!;
  const rollId = pedido.dados.rollId as string;
  entregar("com.degrausdedados/roll-result",
    resultadoDice(rollId, [{ faces: 6, valor: 4 }], 4));
  entregar("com.degrausdedados/roll-result",
    resultadoDice(rollId, [{ faces: 6, valor: 6 }], 6));
  const r = await promessa;
  assert.equal(r.via, "dice-plus");
  assert.deepEqual(r.dados, [4]);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { EstadoCompartilhado, carregarInicial, descreverErro } from "../src/estado-core.ts";
import type { DepsEstado, Estado } from "../src/estado-core.ts";
import { CHAT_KEY, COMBATE_KEY, CONFIG_KEY, FICHA_KEY, combatePadrao, fichaPadrao } from "../src/model.ts";

/** Backend falso em memória: simula os metadados compartilhados da sala. */
function backendFalso() {
  const sala: Record<string, unknown> = {};
  const itens = new Map<string, { nome: string; metadata: Record<string, unknown> }>();
  const erros: string[] = [];
  const notificacoes: string[] = [];
  const transmissoes: unknown[] = [];
  let falharGravacao = false;
  const deps: DepsEstado = {
    lerMetadadosSala: async () => structuredClone(sala),
    gravarMetadadosSala: async (patch) => {
      if (falharGravacao) throw new Error("rede caiu");
      Object.assign(sala, structuredClone(patch));
    },
    lerItem: async (id) => {
      const item = itens.get(id);
      return item ? structuredClone(item) : null;
    },
    gravarFichaItem: async (id, ficha) => {
      if (falharGravacao) throw new Error("rede caiu");
      const item = itens.get(id);
      if (!item) throw new Error("sem item");
      item.metadata[FICHA_KEY] = structuredClone(ficha);
    },
    nomeJogador: async () => "Jogador Teste",
    notificarErro: async (texto) => { erros.push(texto); },
    transmitirEvento: async (evento) => { transmissoes.push(evento); },
    notificarEvento: async (texto) => { notificacoes.push(texto); },
  };
  return {
    sala, itens, erros, notificacoes, transmissoes, deps,
    falhar: (v: boolean) => { falharGravacao = v; },
  };
}

test("atualizarCombate relê e aplica delta sem apagar mudança de outro cliente", async () => {
  const b = backendFalso();
  const estado = new EstadoCompartilhado(b.deps);
  // Outro cliente já gravou rodada 3 e um combatente.
  b.sala[COMBATE_KEY] = {
    ...combatePadrao(), ativo: true, rodada: 3,
    combatentes: [{ tokenId: "pj1", nome: "PJ1", grupo: "aliados", agiu: false }],
  };
  const c = await estado.marcarAgindo("pj1");
  assert.equal(c.agindoId, "pj1");
  assert.equal(c.rodada, 3); // não voltou para a cópia velha
  assert.equal(c.combatentes.length, 1);
});

test("registrarEvento anexa ao chat fresco, sem perder evento simultâneo", async () => {
  const b = backendFalso();
  const estado = new EstadoCompartilhado(b.deps);
  b.sala[CHAT_KEY] = [{ id: "e1", quando: 1, tipo: "rolagem", texto: "evento do outro cliente" }];
  await estado.registrarEvento("meu evento");
  const chat = b.sala[CHAT_KEY] as Array<{ texto: string }>;
  assert.deepEqual(chat.map((e) => e.texto), ["evento do outro cliente", "meu evento"]);
});

test("atualizarFicha relê o token e preserva campo mudado por outro cliente", async () => {
  const b = backendFalso();
  const estado = new EstadoCompartilhado(b.deps);
  const ficha = fichaPadrao("PJ1");
  ficha.pv.atual = 5; // outro cliente já aplicou dano
  b.itens.set("tok1", { nome: "PJ1", metadata: { [FICHA_KEY]: ficha } });
  const salva = await estado.atualizarFicha("tok1", "gastar PM", (f) => { f.pm.atual -= 2; });
  assert.equal(salva.pv.atual, 5);
  assert.equal(salva.pm.atual, ficha.pm.max - 2);
});

test("falha de gravação é visível (notificação) e propagada, sem fingir sucesso", async () => {
  const b = backendFalso();
  const estado = new EstadoCompartilhado(b.deps);
  b.falhar(true);
  await assert.rejects(() => estado.marcarAgindo("pj1"), /falha ao marcar quem está agindo/);
  assert.equal(b.erros.length, 1);
  assert.match(b.erros[0], /Nada foi salvo/);
  await assert.rejects(() => estado.registrarEvento("oi"), /falha ao registrar no chat/);
  assert.equal(b.erros.length, 2);
});

test("adicionarCombatentes e limparPendente são operações nomeadas sobre o fresco", async () => {
  const b = backendFalso();
  const estado = new EstadoCompartilhado(b.deps);
  b.sala[COMBATE_KEY] = {
    ...combatePadrao(), ativo: true,
    pendente: {
      id: "p1", tipo: "ataque", atacanteId: "pj1", rotulo: "Atacar", atributo: "FOR",
      areaRaioQ: 0, degrauBase: 0, custoPm: 0, aguardando: "mira",
      alvoIds: [], resolvidos: [], donoId: "u1", donoNome: "Alguém", criadaEm: 1,
    },
    alvosIds: ["lac"],
  };
  const r = await estado.adicionarCombatentes(
    [{ tokenId: "lac", nome: "Lacaio" }, { tokenId: "pj1", nome: "PJ1" }], "ameacas",
  );
  assert.equal(r.adicionados, 2);
  assert.equal(r.estado.pendente?.rotulo, "Atacar"); // delta não apagou o pendente
  const limpo = await estado.limparPendente("destravar a ação pendente");
  assert.equal(limpo.pendente, null);
  assert.deepEqual(limpo.alvosIds, []);
  assert.equal(limpo.combatentes.length, 2);
});

// Regressão v0.4.0: painel abria com "[object Object]" e nenhum token,
// mesmo com tokens na cena — boot sequencial morria na primeira leitura
// que rejeitava (objeto cru do host Owlbear, não Error).
test("descreverErro traduz objeto cru do SDK, nunca [object Object]", () => {
  assert.equal(descreverErro(new Error("boom")), "boom");
  assert.equal(descreverErro({ message: "Scene not ready" }), "Scene not ready");
  assert.equal(descreverErro({ name: "SceneError", code: "NOT_READY" }), "SceneError · NOT_READY");
  assert.match(descreverErro({ detalhe: 42 }), /detalhe/);
  assert.doesNotMatch(descreverErro({}), /object Object/);
  assert.doesNotMatch(descreverErro(null), /object Object/);
});

test("carregarInicial lista tokens mesmo se grade/combate rejeitarem (v0.4.0)", async () => {
  const estado = {
    demo: false,
    ehGM: async () => true,
    getGrade: async () => { throw { message: "Scene not ready" }; },
    getCombate: async () => { throw { code: "ROOM_ERROR" }; },
    getChat: async () => [],
    getConfig: async () => ({ dados3d: false }),
    listarTokens: async () => [
      { id: "pj1", nome: "Fighter", ficha: null },
      { id: "lac1", nome: "Lacaio 1", ficha: null },
    ],
  } as unknown as Estado;
  const carga = await carregarInicial(estado);
  assert.deepEqual(carga.tokens.map((t) => t.id), ["pj1", "lac1"]);
  assert.equal(carga.ehGM, true);
  assert.deepEqual(carga.grade, { dpi: 150, temGrade: true, tipo: "SQUARE" });
  assert.equal(carga.combate.ativo, false);
  assert.equal(carga.config.dados3d, false);
  assert.equal(carga.erros.length, 2);
  assert.match(carga.erros.join(" "), /Scene not ready/);
  assert.doesNotMatch(carga.erros.join(" "), /object Object/);
});

test("carregarInicial sem falhas não gera erros e preserva valores", async () => {
  const estado = {
    demo: false,
    ehGM: async () => false,
    getGrade: async () => ({ dpi: 200, temGrade: false, tipo: "HEX_VERTICAL" }),
    getCombate: async () => ({ ...combatePadrao(), ativo: true, rodada: 2 }),
    getChat: async () => [{ id: "e1", quando: 1, tipo: "sistema", texto: "oi" }],
    getConfig: async () => ({ dados3d: true }),
    listarTokens: async () => [],
  } as unknown as Estado;
  const carga = await carregarInicial(estado);
  assert.deepEqual(carga.erros, []);
  assert.equal(carga.grade.dpi, 200);
  assert.equal(carga.combate.rodada, 2);
  assert.equal(carga.chat.length, 1);
  assert.equal(carga.config.dados3d, true);
});

test("config da mesa: padrão ligado, definirDados3d relê e grava o delta", async () => {
  const b = backendFalso();
  const estado = new EstadoCompartilhado(b.deps);
  assert.equal((await estado.getConfig()).dados3d, true); // padrão ligado
  const desligada = await estado.definirDados3d(false);
  assert.equal(desligada.dados3d, false);
  assert.deepEqual(b.sala[CONFIG_KEY], { dados3d: false });
  assert.equal((await estado.getConfig()).dados3d, false);
  await estado.definirDados3d(true);
  assert.equal((await estado.getConfig()).dados3d, true);
});

test("registrarEvento com resultado: cartão no broadcast, sem notificação duplicada", async () => {
  const b = backendFalso();
  const estado = new EstadoCompartilhado(b.deps);
  const resumo = {
    titulo: "Fighter · Atacar → Lacaio 1", total: 10,
    detalhe: "2d8 [7, 3] +0 vs CD 10 — Sucesso · dano 2",
    grau: "sucesso" as const, via: "dice-plus" as const,
  };
  const evento = await estado.registrarEvento("Fighter acerta", "dano", resumo);
  assert.deepEqual(evento.resultado, resumo);
  assert.equal(b.notificacoes.length, 0); // cartão substitui a notificação
  assert.equal(b.transmissoes.length, 1);
  assert.deepEqual(
    (b.transmissoes[0] as { resultado: unknown }).resultado, resumo);
  const chat = b.sala[CHAT_KEY] as Array<{ resultado?: unknown }>;
  assert.deepEqual(chat[0].resultado, resumo);
  // Sem resultado, a notificação de texto continua.
  await estado.registrarEvento("Combate iniciado", "sistema");
  assert.deepEqual(b.notificacoes, ["Combate iniciado"]);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { EstadoCompartilhado } from "../src/estado-core.ts";
import type { DepsEstado } from "../src/estado-core.ts";
import { CHAT_KEY, COMBATE_KEY, FICHA_KEY, combatePadrao, fichaPadrao } from "../src/model.ts";

/** Backend falso em memória: simula os metadados compartilhados da sala. */
function backendFalso() {
  const sala: Record<string, unknown> = {};
  const itens = new Map<string, { nome: string; metadata: Record<string, unknown> }>();
  const erros: string[] = [];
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
    transmitirEvento: async () => undefined,
    notificarEvento: async () => undefined,
  };
  return {
    sala, itens, erros, deps,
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

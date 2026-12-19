import { test } from "node:test";
import assert from "node:assert/strict";
import { aguardarReacaoPronta, diagnosticarReacao } from "../src/reacao-logic.ts";
import { escolherAlvoPendente, pendenteDeAtaque, cobrarCustoPendente } from "../src/ataque-logic.ts";
import { EstadoCompartilhado } from "../src/estado-core.ts";
import type { DepsEstado } from "../src/estado-core.ts";
import {
  COMBATE_KEY, FICHA_KEY, combatePadrao, equipamentoDoKit, fichaPadrao,
} from "../src/model.ts";
import type { EstadoCombate, Ficha } from "../src/model.ts";
import { resolverAtaque } from "../src/resolucao.ts";

const GRADE = { dpi: 150, temGrade: true, tipo: "SQUARE" as const };
const semDormir = async () => undefined;
const rngFila = (valores: number[]) => {
  let i = 0;
  return () => valores[Math.min(i++, valores.length - 1)];
};
const dado = (resultado: number, faces: number) => (resultado - 0.5) / faces;

function lutador(nome: string): Ficha {
  const f = fichaPadrao(nome);
  f.equipamentos = [equipamentoDoKit("arma-leve"), equipamentoDoKit("armadura-leve")];
  return f;
}

function combateComPendente(): EstadoCombate {
  const arma = equipamentoDoKit("arma-leve");
  const base: EstadoCombate = {
    ...combatePadrao(), ativo: true, agindoId: "fighter",
    combatentes: [
      { tokenId: "fighter", nome: "Fighter", grupo: "aliados", agiu: false },
      { tokenId: "lac1", nome: "Lacaio 1", grupo: "ameacas", agiu: false },
    ],
    pendente: pendenteDeAtaque("fighter", arma, false),
  };
  const posicoes = new Map([["fighter", { x: 0, y: 0 }], ["lac1", { x: 150, y: 0 }]]);
  return escolherAlvoPendente(base, "lac1", posicoes, GRADE).estado;
}

const TOKENS = [
  { id: "fighter", ficha: lutador("Fighter") },
  { id: "lac1", ficha: lutador("Lacaio 1") },
];

// Regressão v0.4.2: pendente gravada e visível no painel, mas o popover de
// reação concluía "Nenhuma reação pendente." a partir de estado velho
// (esqueleto inicial). O diagnóstico precisa distinguir os motivos e a
// espera precisa reler até a pendente aparecer.
test("diagnosticarReacao: pronta só com pendente de reação mirando este token com ficha", () => {
  const combate = combateComPendente();
  assert.equal(combate.pendente?.aguardando, "reacao");
  const ok = diagnosticarReacao(combate, "lac1", TOKENS);
  assert.equal(ok.pronta, true);
  assert.equal(ok.motivo, null);

  // Esqueleto inicial / leitura velha: sem pendente.
  assert.match(diagnosticarReacao(combatePadrao(), "lac1", TOKENS).motivo!, /Nenhuma reação pendente/);
  // Ainda mirando.
  const mirando = structuredClone(combate);
  mirando.pendente!.aguardando = "mira";
  mirando.pendente!.alvoIds = [];
  assert.match(diagnosticarReacao(mirando, "lac1", TOKENS).motivo!, /Mira em andamento/);
  // Token errado.
  assert.match(diagnosticarReacao(combate, "fighter", TOKENS).motivo!, /não é o alvo/);
  // Alvo sem ficha / ausente.
  assert.match(
    diagnosticarReacao(combate, "lac1", [TOKENS[0], { id: "lac1", ficha: null }]).motivo!,
    /sem ficha/,
  );
  assert.match(diagnosticarReacao(combate, "lac1", [TOKENS[0]]).motivo!, /não encontrado/);
});

test("aguardarReacaoPronta relê estado fresco até a pendente ficar visível (corrida v0.4.2)", async () => {
  const pronto = combateComPendente();
  // Leituras velhas primeiro: sem pendente, depois ainda em mira, só então
  // a gravação fica visível — era o que o popover enxergava.
  const leituras: EstadoCombate[] = [
    combatePadrao(),
    { ...structuredClone(pronto), pendente: { ...pronto.pendente!, aguardando: "mira", alvoIds: [] } },
    pronto,
  ];
  let i = 0;
  const r = await aguardarReacaoPronta(
    async () => ({ combate: leituras[Math.min(i++, leituras.length - 1)], tokens: TOKENS }),
    "lac1",
    { tentativas: 10, esperaMs: 1, dormir: semDormir },
  );
  assert.equal(r.diagnostico.pronta, true);
  assert.equal(i, 3); // não concluiu na primeira leitura velha
  assert.equal(r.combate.pendente?.alvoIds[0], "lac1");
});

test("aguardarReacaoPronta desiste com motivo após as tentativas e propaga erro total", async () => {
  const r = await aguardarReacaoPronta(
    async () => ({ combate: combatePadrao(), tokens: TOKENS }),
    "lac1",
    { tentativas: 3, esperaMs: 1, dormir: semDormir },
  );
  assert.equal(r.diagnostico.pronta, false);
  assert.match(r.diagnostico.motivo!, /Nenhuma reação pendente/);

  await assert.rejects(
    () => aguardarReacaoPronta(
      async () => { throw new Error("sala inacessível"); },
      "lac1",
      { tentativas: 2, esperaMs: 1, dormir: semDormir },
    ),
    /sala inacessível/,
  );
});

/** Backend falso: metadados da sala + fichas, como no Owlbear. */
function backend() {
  const sala: Record<string, unknown> = {};
  const itens = new Map<string, { nome: string; metadata: Record<string, unknown> }>();
  const deps: DepsEstado = {
    lerMetadadosSala: async () => structuredClone(sala),
    gravarMetadadosSala: async (patch) => { Object.assign(sala, structuredClone(patch)); },
    lerItem: async (id) => {
      const item = itens.get(id);
      return item ? structuredClone(item) : null;
    },
    gravarFichaItem: async (id, ficha) => {
      const item = itens.get(id);
      if (!item) throw new Error("sem item");
      item.metadata[FICHA_KEY] = structuredClone(ficha);
    },
    nomeJogador: async () => "Mestre",
    notificarErro: async () => undefined,
    transmitirEvento: async () => undefined,
    notificarEvento: async () => undefined,
  };
  return { sala, itens, deps };
}

test("fluxo completo pelo estado compartilhado: mira → ◎ → reação relida → Esquivar → dano/PA", async () => {
  const b = backend();
  const estado = new EstadoCompartilhado(b.deps);
  const fighter = lutador("Fighter");
  fighter.atributos.FOR = 12;
  const lacaio = lutador("Lacaio 1");
  b.itens.set("fighter", { nome: "Fighter", metadata: { [FICHA_KEY]: fighter } });
  b.itens.set("lac1", { nome: "Lacaio 1", metadata: { [FICHA_KEY]: lacaio } });
  b.sala[COMBATE_KEY] = {
    ...combatePadrao(), ativo: true, agindoId: "fighter",
    combatentes: [
      { tokenId: "fighter", nome: "Fighter", grupo: "aliados", agiu: false },
      { tokenId: "lac1", nome: "Lacaio 1", grupo: "ameacas", agiu: false },
    ],
  };

  // Atacar abre a mira sem cobrar PA.
  const arma = fighter.equipamentos.find((e) => e.kind === "arma")!;
  await estado.atualizarCombate("iniciar a mira", (c) => {
    c.pendente = pendenteDeAtaque("fighter", arma, false);
    c.alvosIds = [];
  });
  // Botão "◎ Lacaio 1" no menu: mesma transição do clique no mapa.
  const posicoes = new Map([["fighter", { x: 0, y: 0 }], ["lac1", { x: 150, y: 0 }]]);
  await estado.atualizarCombate("escolher o alvo", (c) => {
    const r = escolherAlvoPendente(c, "lac1", posicoes, GRADE);
    assert.equal(r.erro, null);
    Object.assign(c, r.estado);
  });

  // Popover de reação relê o fresco (não o esqueleto): pronta de primeira.
  const leitura = await aguardarReacaoPronta(
    async () => ({
      combate: await estado.getCombate(),
      tokens: [
        { id: "fighter", ficha: fighter },
        { id: "lac1", ficha: lacaio },
      ],
    }),
    "lac1",
    { dormir: semDormir },
  );
  assert.equal(leitura.diagnostico.pronta, true);
  assert.deepEqual(leitura.combate.alvosIds, ["lac1"]);

  // Esquivar: 2d8 5+5+2=12 vs CD DES 10, dano d6=4; PA cobrado só aqui.
  const p = leitura.combate.pendente!;
  const atacante = structuredClone(fighter);
  cobrarCustoPendente(atacante, p);
  const saida = resolverAtaque({
    atacante, alvo: lacaio, atributo: p.atributo, degrauBase: p.degrauBase,
    defesa: "esquiva", dadoDano: p.dadoDano, rotuloAcao: p.rotulo,
    rng: rngFila([dado(5, 8), dado(5, 8), dado(4, 6)]),
  });
  await estado.atualizarFicha("fighter", "aplicar resultado", (f) => Object.assign(f, saida.atacante));
  await estado.atualizarFicha("lac1", "aplicar resultado", (f) => Object.assign(f, saida.alvo));
  await estado.limparPendente("concluir a ação pendente");

  const fichaFighter = (b.itens.get("fighter")!.metadata[FICHA_KEY] as Ficha);
  const fichaLacaio = (b.itens.get("lac1")!.metadata[FICHA_KEY] as Ficha);
  assert.equal(fichaFighter.pa, fighter.pa - 1);
  assert.equal(fichaLacaio.pv.atual, lacaio.pv.atual - 4);
  assert.equal((await estado.getCombate()).pendente, null);
});

test("fluxo com Bloquear pelo estado: acerto automático e dano reduzido", async () => {
  const combate = combateComPendente();
  const diag = diagnosticarReacao(combate, "lac1", TOKENS);
  assert.equal(diag.pronta, true);
  const atacante = structuredClone(TOKENS[0].ficha!);
  cobrarCustoPendente(atacante, diag.pendente!);
  // dano d6=6, bloqueio d6=2 → 4 (mín. 1)
  const saida = resolverAtaque({
    atacante, alvo: TOKENS[1].ficha!, atributo: diag.pendente!.atributo,
    degrauBase: diag.pendente!.degrauBase, defesa: "bloqueio",
    dadoDano: 6, rotuloAcao: diag.pendente!.rotulo,
    rng: rngFila([dado(6, 6), dado(2, 6)]),
  });
  assert.equal(saida.acertou, true);
  assert.equal(saida.danoFinal, 4);
  assert.equal(saida.atacante.pa, TOKENS[0].ficha!.pa - 1);
});

import OBR from "@owlbear-rodeo/sdk";
import "./style.css";
import { ROTULO_GRAU, dadosDoDegrau, deteriorarRiqueza, modificador, resultadoDanoComBruto, resultadoTesteComDados } from "./logic";
import type { ResultadoTeste } from "./logic";
import { ATRIBUTOS, Atributo, Combatente, ConfigMesa, Equipamento, EstadoCombate, Ficha, Grupo, ResumoRolagem, Talento, combatePadrao, configPadrao, equipamentoDoKit, fichaInvocado, marcasSangrando, novoId, talentoVazio } from "./model";
import { ACOES, ANCESTRALIDADES, CATEGORIAS, CategoriaAmeaca, KITS, MODULOS_ARMA, MODULOS_ARMADURA, MODULOS_ESCUDO, ORIGENS, PROFISSOES, REGRAS, pvPmMaximos } from "./config";
import { RascunhoCriacao, construirFicha, rascunhoPadrao, validarCriacao } from "./criacao";
import { Estado, GradeInfo, TokenInfo, carregarInicial, criarEstado, descreverErro } from "./estado";
import { abrirMenuToken, fecharMenuToken } from "./menu-token";
import { aplicarFolegoMax, distanciaDentroDoAlcance, distanciaEntreTokens, encerrarTurnoEstado, gastarMovimento, opcaoDentroDoAlcance, paParMaximos, rotuloGrupo, textoFimTurno } from "./combate-logic";
import type { PosicaoToken } from "./combate-logic";
import { armaDoBotaoGenerico, cobrarCustoPendente, diagnosticarAtaque, escolherAlvoPendente, formatarEspacos, pendenteDeAtaque } from "./ataque-logic";
import { CONDICOES_CFG } from "./config";
import { AcaoPendente, EventoChat } from "./model";
import { aplicarSangramento, bloqueiosGratuitos, cdDaDefesa, dadoBloqueio, dadoDanoDoTalento, degrauCondicoes, raioAreaQuadrados, resolverAtaque, Defesa } from "./resolucao";
import { RoladorDados3D } from "./dados-3d";
import type { ResultadoDados } from "./dados-3d";
import { mostrarResultadoCanto } from "./resultado-popover";
import { aguardarReacaoPronta, diagnosticarReacao } from "./reacao-logic";

// Painel: ficha (criação guiada = a própria ficha), iniciativa, chat da mesa
// e bastidores. O menu do token e o menu de reação são o mesmo painel aberto
// como popover ancorado (?menu= / ?reacao=). Escritas passam por estado.ts.

const params = new URLSearchParams(location.search);
const estado: Estado = criarEstado();
let tokens: TokenInfo[] = [];
let selecionadoId: string | null = params.get("token");
let combate: EstadoCombate = combatePadrao();
let chat: EventoChat[] = [];
let ehGM = false;
let atrAberto: Atributo | null = null;
const degraus: Record<Atributo, number> = { FOR: 0, DES: 0, INT: 0, VON: 0 };
let cdTeste = 10;
let ultimoResultado: { atr: Atributo; texto: string; grau: string } | null = null;
let talentoAberto: string | null = null;
let equipAberto: string | null = null;
let referenciaAberta = false;
let aviso = "";
let rascunho: RascunhoCriacao | null = null;
let rascunhoTokenId: string | null = null;
let errosCriacao: Record<string, string> = {};
// Tela do popover é estado em memória, NUNCA navegação: recarregar o
// iframe por dentro (location.search) deixava a nova instância presa no
// esqueleto inicial — reação dizia "Nenhuma reação pendente." com a
// pendente gravada e o Fechar morto (v0.4.2). Transições menu↔reação
// trocam estas variáveis e renderizam na mesma página viva.
let menuTokenId = params.get("menu");
let reacaoTokenId = params.get("reacao");
/** true enquanto a reação ainda relê o estado fresco ao abrir. */
let carregandoReacao = !!reacaoTokenId;
let abaAtual: "ficha" | "iniciativa" | "chat" | "bastidores" = params.get("aba") === "iniciativa" ? "iniciativa" : "ficha";
let menuCategoria: string | null = null;
let grade: GradeInfo = { dpi: 150, temGrade: true, tipo: "SQUARE" };
let movendo = false;
let config: ConfigMesa = configPadrao();
/** Dice+ detectado nesta página: null = ainda não verificado. */
let dicePresente: boolean | null = null;
/**
 * true enquanto resolverPendente roda: o eco dos metadados (pendente
 * limpa) não pode renderizar "Nenhuma reação pendente." no meio da
 * resolução — era o resíduo que sobrava após o Bloquear (v0.4.3).
 */
let resolvendoReacao = false;

// Caminho único de rolagem: Dice+ 3D comandado por broadcast
// (showResults:false, sem abrir a interface dele) com fallback para a
// rolagem calculada. Fora do Owlbear ou com a config desligada, calculada.
const rolador = new RoladorDados3D(
  {
    enviar: (canal, dados, destino) => OBR.broadcast.sendMessage(canal, dados, { destination: destino }),
    ouvir: (canal, cb) => OBR.broadcast.onMessage(canal, (e) => cb(e.data)),
  },
  {
    habilitado: () => OBR.isAvailable && config.dados3d,
    jogador: async () => ({
      id: OBR.player.id,
      nome: await OBR.player.getName().catch(() => ""),
    }),
  },
);

async function rolarDados(faces: number[], modificadorDados = 0, personagem?: string): Promise<ResultadoDados> {
  const r = await rolador.rolarComFallback({ faces, modificador: modificadorDados, personagem });
  if (r.via === "dice-plus") dicePresente = true;
  return r;
}

const app = document.getElementById("app")!;
const ICO_DADO = `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/></svg>`;
const ICO_LIVRO = `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 4.5v15z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>`;
const ICO_ESPADAS = `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4l11 11M20 4L9 15M4 4v4M4 4h4M20 4v4M20 4h-4M14 14l4 4M10 14l-4 4"/></svg>`;

function esc(s: unknown): string {
  return String(s ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
function selecionado(): TokenInfo | null { return tokens.find((t) => t.id === selecionadoId) ?? tokens[0] ?? null; }

/** Troca a tela do popover sem recarregar a página (ver menuTokenId). */
function mostrarTela(tela: { menu: string } | { reacao: string }) {
  menuTokenId = "menu" in tela ? tela.menu : null;
  reacaoTokenId = "reacao" in tela ? tela.reacao : null;
  carregandoReacao = false;
  resolvendoReacao = false;
  menuCategoria = null;
  // URL acompanha sem navegar: recarregar manualmente cai na mesma tela.
  try {
    const url = new URL(location.href);
    url.searchParams.delete("menu");
    url.searchParams.delete("reacao");
    if (menuTokenId) url.searchParams.set("menu", menuTokenId);
    if (reacaoTokenId) url.searchParams.set("reacao", reacaoTokenId);
    history.replaceState(null, "", url);
  } catch { /* URL estranha: a tela em memória já trocou */ }
  render();
}

/**
 * Reação aberta de fora (ferramenta/Agir/painel): relê combate e tokens
 * frescos com retry curto até a pendente ficar visível, em vez de
 * concluir "nenhuma reação" a partir do esqueleto inicial.
 */
async function sincronizarReacao() {
  if (!reacaoTokenId) return;
  const alvoId = reacaoTokenId;
  carregandoReacao = true;
  render();
  try {
    const leitura = await aguardarReacaoPronta(async () => {
      const [combateFresco, tokensFrescos] = await Promise.all([
        estado.getCombate(), estado.listarTokens(),
      ]);
      return { combate: combateFresco, tokens: tokensFrescos };
    }, alvoId);
    if (reacaoTokenId !== alvoId) return; // trocou de tela no meio
    combate = leitura.combate;
    tokens = leitura.tokens as TokenInfo[];
  } catch (e) {
    console.warn("[Degraus] reler a reação falhou", e);
    aviso = `Não consegui reler a reação: ${descreverErro(e)}`;
  } finally {
    if (reacaoTokenId === alvoId) {
      carregandoReacao = false;
      render();
    }
  }
}
function fmtMod(m: number): string { return m >= 0 ? `+${m}` : `${m}`; }
async function recarregar() {
  tokens = await estado.listarTokens();
  if (!selecionadoId && tokens.length) selecionadoId = tokens[0].id;
  if (tokens.length && aviso.startsWith("Parte do painel")) aviso = "";
  render();
}
async function salvarFichaAtual(mut: (f: Ficha) => void) {
  const t = selecionado(); if (!t?.ficha) return;
  t.ficha = await estado.atualizarFicha(t.id, "salvar a ficha", mut);
  render();
}
async function anunciar(texto: string, tipo = "rolagem", resultado?: ResumoRolagem) {
  await estado.registrarEvento(texto, tipo, resultado);
  chat = await estado.getChat();
  render();
  // Cartão no canto para quem rolou; os outros clientes recebem o mesmo
  // resumo pelo broadcast do evento (página de fundo). Sem notificação
  // duplicada: registrarEvento suprime a dela quando há resultado.
  if (resultado) void mostrarResultadoCanto(resultado);
}

/** Resumo do cartão a partir de um teste resolvido. */
function resumoDeTeste(
  titulo: string, teste: ResultadoTeste, via: ResultadoDados["via"], extra = "",
): ResumoRolagem {
  return {
    titulo,
    total: teste.total,
    detalhe: `${teste.rotuloDados} [${teste.dados.join(", ")}] ${fmtMod(teste.modificador)} vs CD ${teste.cd} — ${ROTULO_GRAU[teste.grau]}${extra}`,
    grau: teste.grau,
    via,
  };
}
function rotuloCustoTalento(t: Talento): string {
  const partes: string[] = [];
  if (t.custoPm) partes.push(`${t.custoPm} PM${t.escalavel ? " +*" : ""}`);
  if (t.custoPa) partes.push(`${t.custoPa} PA`);
  if (t.custoPar) partes.push(`${t.custoPar} PAr`);
  return partes.length ? partes.join(" · ") : "passivo";
}
function opcoes(lista: string[], atual: string, vazio = "— escolher —"): string {
  return `<option value="">${vazio}</option>` + lista.map((x) => `<option ${x === atual ? "selected" : ""}>${esc(x)}</option>`).join("");
}
function erro(campo: string): string { return errosCriacao[campo] ? `<p class="erro">${esc(errosCriacao[campo])}</p>` : ""; }

const ehTelaResultado = params.get("resultado") === "1";

function viewResultado(): string {
  const titulo = params.get("titulo") ?? "Rolagem";
  const total = params.get("total") ?? "—";
  const detalhe = params.get("detalhe") ?? "";
  const grau = params.get("grau") ?? "neutro";
  const via = params.get("via");
  return `<section class="cartao resultado-canto grau-${esc(grau)}">
    <div class="resultado-canto-topo"><span class="resultado-canto-titulo">${esc(titulo)}</span>
      <span class="resultado-canto-total">${esc(total)}</span></div>
    ${detalhe ? `<p class="resultado-canto-detalhe">${esc(detalhe)}</p>` : ""}
    ${via === "dice-plus" ? `<p class="nota">dados 3D · Dice+</p>` : ""}
  </section>`;
}

function render() {
  const t = selecionado();
  if (ehTelaResultado) { app.innerHTML = viewResultado(); return; }
  if (reacaoTokenId) { app.innerHTML = viewReacao(); bind(); return; }
  if (menuTokenId) { app.innerHTML = viewMenuToken(); bind(); return; }
  app.innerHTML = `
    <header class="topo">
      <div class="topo-linha">
        <h1 class="titulo">Degraus de Dados</h1>
        <button class="botao-icone" data-acao="abrir-referencia" title="Referência rápida v1.6">${ICO_LIVRO}<span>Referência</span></button>
      </div>
      ${estado.demo ? `<p class="nota demo">Modo demo (fora do Owlbear)${ehGM ? ` · <span class="selo-chefe">GM</span>` : ""}</p>` : ehGM ? `<p class="nota"><span class="selo-chefe">Mestre</span></p>` : ""}
      <label class="campo"><span>Personagem</span>
        <select id="sel-token">
          ${tokens.length ? tokens.map((x) => `<option value="${esc(x.id)}" ${t?.id === x.id ? "selected" : ""}>${esc(x.ficha?.nome ?? x.nome)}${x.ficha ? "" : " (sem ficha)"}</option>`).join("") : `<option>Nenhum token na cena</option>`}
        </select>
      </label>
    </header>
    <nav class="abas">
      <button data-acao="aba" data-valor="ficha" class="${abaAtual === "ficha" ? "ativa" : ""}">Ficha</button>
      <button data-acao="aba" data-valor="iniciativa" class="${abaAtual === "iniciativa" ? "ativa" : ""}">Iniciativa${combate.ativo ? ` · R${combate.rodada}` : ""}</button>
      <button data-acao="aba" data-valor="chat" class="${abaAtual === "chat" ? "ativa" : ""}">Chat</button>
      <button data-acao="aba" data-valor="bastidores" class="${abaAtual === "bastidores" ? "ativa" : ""}">Bastidores</button>
    </nav>
    ${aviso ? `<p class="aviso">${esc(aviso)}</p>` : ""}
    ${abaAtual === "iniciativa" ? viewCombate(t)
      : abaAtual === "chat" ? viewChat()
      : abaAtual === "bastidores" ? viewBastidores()
      : !t ? `<section class="cartao"><p class="vazio">Nenhum token de personagem na cena. Arraste um token para o mapa.</p></section>`
      : !t.ficha ? viewCriacao(t)
      : viewFicha(t)}
    ${referenciaAberta ? viewReferencia() : ""}`;
  bind();
}

// ---------------- Criação guiada ----------------
function viewCriacao(t: TokenInfo): string {
  if (!rascunho || rascunhoTokenId !== t.id) { rascunho = rascunhoPadrao(t.nome); rascunhoTokenId = t.id; errosCriacao = {}; }
  const r = rascunho;
  const anc = ANCESTRALIDADES.find((a) => a.nome === r.ancestralidade);
  const max = pvPmMaximos(r.atributos, r.nivel, r.tipo === "ameaca" ? r.categoria : undefined);
  const soma = ATRIBUTOS.reduce((s, a) => s + r.atributos[a], 0);
  return `<section class="cartao criacao">
    <h3>Criar ficha — ${esc(t.nome)}</h3>
    <div class="linha">
      <button data-acao="criacao-tipo" data-valor="personagem" class="${r.tipo === "personagem" ? "primario" : ""}">Personagem</button>
      <button data-acao="criacao-tipo" data-valor="ameaca" class="${r.tipo === "ameaca" ? "primario" : ""}">Ameaça</button>
      ${r.tipo === "ameaca" ? `<select data-criacao="categoria">${(Object.keys(CATEGORIAS) as CategoriaAmeaca[]).map((c) => `<option value="${c}" ${r.categoria === c ? "selected" : ""}>${CATEGORIAS[c].nome} (${CATEGORIAS[c].custoP === "total" ? "total P" : CATEGORIAS[c].custoP + "P"})</option>`).join("")}</select>` : ""}
    </div>
    ${r.tipo === "ameaca" ? `<p class="nota">${esc(CATEGORIAS[r.categoria].nota)} · ${CATEGORIAS[r.categoria].pa} PA + ${CATEGORIAS[r.categoria].par} PAr</p>` : ""}
    <label class="campo"><span>Nome</span><input data-criacao="nome" value="${esc(r.nome)}"></label>${erro("nome")}
    <div class="grade">
      <label class="campo"><span>Ancestralidade</span><select data-criacao="ancestralidade">${ANCESTRALIDADES.map((a) => `<option ${a.nome === r.ancestralidade ? "selected" : ""}>${a.nome}</option>`).join("")}</select></label>
      <label class="campo"><span>Nível</span><input type="number" min="1" max="12" data-criacao="nivel" value="${r.nivel}"></label>
    </div>${erro("ancestralidade")}${erro("nivel")}
    ${anc?.restrito ? `<p class="nota">${anc.nome}: ${anc.restrito} restrito (sem bônus). +1 ponto livre nos outros.</p>` : `<p class="nota">Humano: sem restrição e sem talento de ancestralidade.</p>`}
    <h4>Atributos <span class="nota">(${soma}/${REGRAS.somaAtributosCriacao} pontos)</span></h4>
    <div class="grade atributos-criacao">
      ${ATRIBUTOS.map((a) => `<label class="campo"><span>${a}${anc?.restrito === a ? " (restrito)" : ""}</span>
        <input type="number" min="9" max="12" data-criacao-atr="${a}" value="${r.atributos[a]}"></label>${erro(`atr-${a}`)}`).join("")}
    </div>${erro("atributos")}
    <p class="nota">PV ${max.pv} · PM ${max.pm} (calculados)</p>
    <div class="grade">
      <label class="campo"><span>Origem</span><select data-criacao="origem">${opcoes(ORIGENS, r.origem)}</select></label>
      <label class="campo"><span>Profissão</span><select data-criacao="profissao">${opcoes(PROFISSOES, r.profissao)}</select></label>
    </div>${erro("origem")}${erro("profissao")}
    <h4>Talentos iniciais</h4>
    ${r.talentos.map((tal, i) => `<div class="talento-form">
      <label class="campo"><span>${i === 0 ? "Talento de ancestralidade" : "Talento geral"}</span>
      <input data-criacao-talento="${i}" data-sub="nome" value="${esc(tal.nome)}" placeholder="Nome do talento"></label>${erro(`talento-${i}`)}
      <div class="grade">
        <label class="campo"><span>Custo PM</span><input type="number" min="0" max="5" data-criacao-talento="${i}" data-sub="custoPm" value="${tal.custoPm}"></label>
        <label class="campo"><span>Ação</span><select data-criacao-talento="${i}" data-sub="acao"><option value="">— nenhuma/passivo —</option>${ACOES.map((a) => `<option ${a.nome === tal.acao ? "selected" : ""}>${a.nome}</option>`).join("")}</select></label>
      </div>${erro(`talento-${i}-pm`)}
    </div>`).join("")}
    <label class="campo"><span>Kit inicial</span><select data-criacao="kitId">${KITS.map((k) => `<option value="${k.id}" ${r.kitId === k.id ? "selected" : ""}>${esc(k.nome)}</option>`).join("")}</select></label>${erro("kit")}
    ${Object.keys(errosCriacao).length ? `<div class="erro-resumo" role="alert"><b>Confira ${Object.keys(errosCriacao).length} ${Object.keys(errosCriacao).length === 1 ? "campo" : "campos"}:</b><ul>${Object.values(errosCriacao).map((e) => `<li>${esc(e)}</li>`).join("")}</ul></div>` : ""}
    <button class="primario grande" data-acao="criar-ficha-guiada">Criar ficha</button>
    <button data-acao="criar-invocado">Preset: O Invocado</button>
  </section>`;
}

// ---------------- Ficha de jogo (limpa: só editável) ----------------
function barra(rotulo: string, campo: string, atual: number, max: number, classe: string): string {
  const pct = max > 0 ? Math.max(0, Math.min(100, (atual / max) * 100)) : 0;
  return `<div class="recurso">
    <span class="recurso-rotulo">${rotulo}</span>
    <button class="mini" data-acao="res" data-campo="${campo}.atual" data-delta="-1">−</button>
    <div class="barra ${classe}"><div class="barra-fill" style="width:${pct}%"></div>
      <span class="barra-texto">${atual}/${max}</span></div>
    <button class="mini" data-acao="res" data-campo="${campo}.atual" data-delta="1">+</button>
    <input class="max-input" type="number" title="Máximo" data-campo="${campo}.max" value="${max}">
  </div>`;
}

function viewFicha(t: TokenInfo): string {
  const f = t.ficha!;
  return `
  <section class="cartao">
    <input class="nome-personagem" data-campo="nome" value="${esc(f.nome)}" aria-label="Nome">
    <p class="nota">${f.tipo === "ameaca" ? `Ameaça · ${CATEGORIAS[f.categoria ?? "comum"].nome}` : "Personagem"} · Nível ${f.nivel} · PA ${f.pa} · PAr ${f.par}</p>
    <div class="grade">
      <label class="campo"><span>Ancestralidade</span><input data-campo="ancestralidade" value="${esc(f.ancestralidade)}"></label>
      <label class="campo"><span>Nível</span><input type="number" min="1" max="12" data-campo="nivel" value="${f.nivel}"></label>
      <label class="campo"><span>Origem</span><select data-campo="origem">${opcoes(ORIGENS, f.origem)}</select></label>
      <label class="campo"><span>Profissão</span><select data-campo="profissao">${opcoes(PROFISSOES, f.profissao)}</select></label>
      <label class="campo"><span>XP</span><input type="number" min="0" data-campo="xp" value="${f.xp}"></label>
      <label class="campo"><span>Riqueza</span><input type="number" min="1" max="5" data-campo="riqueza" value="${f.riqueza}"></label>
    </div>
    ${barra("PV", "pv", f.pv.atual, f.pv.max, "pv")}
    ${barra("PM", "pm", f.pm.atual, f.pm.max, "pm")}
    <div class="linha">
      <span>Cicatrizes: <b>${f.cicatrizes}/${REGRAS.cicatrizesMax}</b>${ehGM ? ` <span class="selo-chefe">GM</span>` : ` <span class="nota">(só o mestre altera)</span>`}</span>
      ${ehGM ? `<button class="mini" data-acao="cicatriz" data-delta="-1">−</button><button class="mini" data-acao="cicatriz" data-delta="1">+</button>` : ""}
      <button data-acao="rolar-riqueza">Riqueza d${f.dadoRiqueza}</button>
    </div>
  </section>
  <section class="cartao">
    <h3>Atributos</h3>
    <div class="atributos-grade">${ATRIBUTOS.map((a) => cartaoAtributo(f, a)).join("")}</div>
    ${atrAberto ? painelRolagem(f, atrAberto) : `<p class="nota">Clique num atributo para rolar o teste na escada.</p>`}
  </section>
  <section class="cartao">
    <div class="secao-topo"><h3>Talentos</h3><button class="mini-texto" data-acao="add-talento">+ Talento</button></div>
    ${f.talentos.length ? f.talentos.map((tal) => viewTalento(f, tal)).join("") : `<p class="vazio">Nenhum talento.</p>`}
  </section>
  <section class="cartao">
    <div class="secao-topo"><h3>Equipamentos</h3>
      <span><button class="mini-texto" data-acao="add-equip" data-kind="arma">+ Arma</button>
      <button class="mini-texto" data-acao="add-equip" data-kind="defesa">+ Defesa</button>
      <button class="mini-texto" data-acao="add-equip" data-kind="item">+ Item</button></span></div>
    <p class="nota">Esquiva CD = DES ${f.atributos.DES} · Bloqueio ${dadoBloqueio(f) ? `d${dadoBloqueio(f)}` : "—"}</p>
    ${f.equipamentos.length ? f.equipamentos.map((e) => viewEquipamento(f, e)).join("") : `<p class="vazio">Nenhum equipamento.</p>`}
  </section>
  <section class="cartao">
    <h3>Notas</h3>
    <textarea data-campo="notas" rows="3">${esc(f.notas)}</textarea>
  </section>`;
}

function cartaoAtributo(f: Ficha, a: Atributo): string {
  const v = f.atributos[a];
  return `<div class="atributo ${atrAberto === a ? "aberto" : ""}">
    <button class="atributo-rolar" data-acao="abrir-atributo" data-atr="${a}" title="Rolar teste de ${a}">
      <span class="atributo-nome">${a}</span><span class="atributo-mod">${fmtMod(modificador(v))}</span>${ICO_DADO}
    </button>
    <div class="atributo-rodape">
      <input class="atributo-valor" type="number" min="1" max="14" data-campo="atributos.${a}" value="${v}" aria-label="Valor de ${a}">
      <span class="nota">CD ${v}</span>
    </div>
  </div>`;
}

function painelRolagem(f: Ficha, a: Atributo): string {
  const d = degraus[a];
  const { rotulo } = dadosDoDegrau(d);
  const res = ultimoResultado?.atr === a ? ultimoResultado : null;
  return `<div class="painel-rolagem">
    <div class="painel-topo"><b>Teste de ${a}</b><span class="nota">${f.atributos[a]} (${fmtMod(modificador(f.atributos[a]))}) · CD passiva ${f.atributos[a]}</span>
      <button class="mini" data-acao="fechar-atributo">✕</button></div>
    <div class="linha degrau">
      <button data-acao="degrau" data-atr="${a}" data-delta="-1" title="Desvantagem">−</button>
      <div class="escada-mini">${[-4,-3,-2,-1,0,1,2,3,4].map((x) => `<button class="degrau-ponto ${x === d ? "ativo" : ""}" data-acao="degrau-exato" data-atr="${a}" data-valor="${x}" title="${dadosDoDegrau(x).rotulo}">${x > 0 ? `+${x}` : x}</button>`).join("")}</div>
      <button data-acao="degrau" data-atr="${a}" data-delta="1" title="Vantagem">+</button>
    </div>
    <div class="linha">
      <label class="campo-inline">CD <input id="cd-teste" type="number" value="${cdTeste}"></label>
      <button class="primario grande" data-acao="rolar-teste" data-atr="${a}">${ICO_DADO} Rolar ${a} (${rotulo}${fmtMod(modificador(f.atributos[a]))})</button>
    </div>
    ${res ? `<p class="resultado grau-${res.grau}">${esc(res.texto)}</p>` : ""}
  </div>`;
}

function viewTalento(f: Ficha, tal: Talento): string {
  const aberto = talentoAberto === tal.id;
  const semSaldo = f.pm.atual < tal.custoPm || f.pa < tal.custoPa || f.par < tal.custoPar;
  return `<div class="talento">
    <button class="talento-topo" data-acao="abrir-talento" data-id="${tal.id}">
      <span class="talento-nome">${esc(tal.nome || "(sem nome)")}</span>
      <span class="talento-custo">${esc(rotuloCustoTalento(tal))}</span>
    </button>
    ${aberto ? `<div class="talento-detalhe">
      ${tal.gatilho ? `<p><b>Gatilho:</b> ${esc(tal.gatilho)}</p>` : ""}
      ${tal.acao ? `<p><b>Ação:</b> ${esc(tal.acao)}</p>` : ""}
      ${tal.teste ? `<p><b>Teste do alvo:</b> ${tal.teste}</p>` : ""}
      ${tal.alcance ? `<p><b>Alcance/área:</b> ${esc(tal.alcance)}</p>` : ""}
      ${tal.efeito ? `<p>${esc(tal.efeito)}</p>` : ""}
      ${tal.contrapartida ? `<p class="nota"><b>Contrapartida:</b> ${esc(tal.contrapartida)}</p>` : ""}
      <div class="linha">
        <button class="primario" data-acao="usar-talento" data-id="${tal.id}" ${semSaldo ? "disabled" : ""}>Usar (${esc(rotuloCustoTalento(tal))})</button>
        <button data-acao="remover-talento" data-id="${tal.id}">Remover</button>
      </div>
      ${semSaldo ? `<p class="nota">Saldo insuficiente (PM ${f.pm.atual} · PA ${f.pa} · PAr ${f.par}).</p>` : ""}
      <details><summary>Editar talento</summary>
        <label class="campo"><span>Nome</span><input data-talento="${tal.id}" data-sub="nome" value="${esc(tal.nome)}"></label>
        <label class="campo"><span>Gatilho / momento</span><input data-talento="${tal.id}" data-sub="gatilho" value="${esc(tal.gatilho)}" placeholder="Quando atacar..."></label>
        <div class="grade">
          <label class="campo"><span>Ação</span><select data-talento="${tal.id}" data-sub="acao"><option value="">— nenhuma/passivo —</option>${ACOES.map((a) => `<option ${a.nome === tal.acao ? "selected" : ""}>${a.nome}</option>`).join("")}</select></label>
          <label class="campo"><span>Teste do alvo</span><select data-talento="${tal.id}" data-sub="teste"><option value="">— sem teste —</option>${ATRIBUTOS.map((a) => `<option ${a === tal.teste ? "selected" : ""}>${a}</option>`).join("")}</select></label>
          <label class="campo"><span>Custo PM</span><input type="number" min="0" max="5" data-talento="${tal.id}" data-sub="custoPm" value="${tal.custoPm}"></label>
          <label class="campo"><span>Custo PA</span><input type="number" min="0" max="3" data-talento="${tal.id}" data-sub="custoPa" value="${tal.custoPa}"></label>
          <label class="campo"><span>Custo PAr</span><input type="number" min="0" max="1" data-talento="${tal.id}" data-sub="custoPar" value="${tal.custoPar}"></label>
          <label class="campo"><span>Alcance/área</span><input data-talento="${tal.id}" data-sub="alcance" value="${esc(tal.alcance)}" placeholder="Curto (6q), Área 3q..."></label>
        </div>
        <label class="check"><input type="checkbox" data-talento="${tal.id}" data-sub="escalavel" ${tal.escalavel ? "checked" : ""}> Escalável (PM +*, teto ${REGRAS.tetoPmTalento})</label>
        <label class="campo"><span>Efeito</span><textarea data-talento="${tal.id}" data-sub="efeito" rows="2">${esc(tal.efeito)}</textarea></label>
        <label class="campo"><span>Contrapartida</span><input data-talento="${tal.id}" data-sub="contrapartida" value="${esc(tal.contrapartida)}"></label>
      </details>
    </div>` : ""}
  </div>`;
}

function catalogoModulos(e: Equipamento) {
  if (e.kind === "arma") return MODULOS_ARMA;
  if (e.tipoDefesa?.startsWith("escudo")) return MODULOS_ESCUDO;
  return MODULOS_ARMADURA;
}

function viewEquipamento(f: Ficha, e: Equipamento): string {
  const aberto = equipAberto === e.id;
  const resumo = e.kind === "arma" ? `${e.tipoArma} · dano 1d${e.dadoDano} · ${esc(e.alcance ?? "")}`
    : e.kind === "defesa" ? `${e.tipoDefesa}${e.dadoBloqueio ? ` · bloqueio d${e.dadoBloqueio}` : " · bloqueios grátis"}`
    : `×${e.quantidade ?? 1}`;
  return `<div class="talento">
    <button class="talento-topo" data-acao="abrir-equip" data-id="${e.id}">
      <span class="talento-nome">${e.equipado ? "◆ " : ""}${esc(e.nome)}</span>
      <span class="talento-custo">${esc(resumo)}</span>
    </button>
    ${aberto ? `<div class="talento-detalhe">
      <div class="linha">
        <button data-acao="equipar" data-id="${e.id}">${e.equipado ? "Desequipar" : "Equipar"}</button>
        ${e.kind === "arma" ? `<button class="primario" data-acao="rolar-dano-equip" data-id="${e.id}">Rolar dano 1d${e.dadoDano}</button>` : ""}
        ${e.kind === "defesa" && e.dadoBloqueio ? `<button class="primario" data-acao="rolar-bloqueio-equip" data-id="${e.id}">Rolar bloqueio d${e.dadoBloqueio}</button>` : ""}
        <button data-acao="remover-equip" data-id="${e.id}">Remover</button>
      </div>
      ${e.modulos.length ? `<p>${e.modulos.map((m, i) => `<span class="selo ligado" title="${esc(m.efeito)}">${esc(m.nome)} <button class="mini" data-acao="remover-modulo" data-id="${e.id}" data-idx="${i}">✕</button></span>`).join(" ")}</p>` : ""}
      <details><summary>Editar equipamento</summary>
        <label class="campo"><span>Nome</span><input data-equip="${e.id}" data-sub="nome" value="${esc(e.nome)}"></label>
        ${e.kind === "arma" ? `<div class="grade">
          <label class="campo"><span>Tipo</span><select data-equip="${e.id}" data-sub="tipoArma">${["leve","pesada","desarmado"].map((x) => `<option ${x === e.tipoArma ? "selected" : ""}>${x}</option>`).join("")}</select></label>
          <label class="campo"><span>Atributo</span><select data-equip="${e.id}" data-sub="atributo">${ATRIBUTOS.map((a) => `<option ${a === e.atributo ? "selected" : ""}>${a}</option>`).join("")}</select></label>
          <label class="campo"><span>Dado de dano (faces)</span><input type="number" min="2" max="20" data-equip="${e.id}" data-sub="dadoDano" value="${e.dadoDano}"></label>
          <label class="campo"><span>Alcance</span><input data-equip="${e.id}" data-sub="alcance" value="${esc(e.alcance ?? "")}"></label>
          <label class="campo"><span>Empunhadura</span><input data-equip="${e.id}" data-sub="empunhadura" value="${esc(e.empunhadura ?? "")}"></label>
        </div>` : ""}
        ${e.kind === "defesa" ? `<div class="grade">
          <label class="campo"><span>Tipo</span><select data-equip="${e.id}" data-sub="tipoDefesa">${["armadura-leve","armadura-pesada","escudo-leve","escudo-pesado"].map((x) => `<option ${x === e.tipoDefesa ? "selected" : ""}>${x}</option>`).join("")}</select></label>
          <label class="campo"><span>Dado de bloqueio (faces, 0 = usa armadura)</span><input type="number" min="0" max="20" data-equip="${e.id}" data-sub="dadoBloqueio" value="${e.dadoBloqueio ?? 0}"></label>
        </div>` : ""}
        ${e.kind === "item" ? `<div class="grade">
          <label class="campo"><span>Quantidade</span><input type="number" min="0" data-equip="${e.id}" data-sub="quantidade" value="${e.quantidade ?? 1}"></label>
          <label class="campo"><span>Descrição</span><input data-equip="${e.id}" data-sub="descricao" value="${esc(e.descricao ?? "")}"></label>
        </div>` : ""}
        ${e.kind !== "item" ? `<label class="campo"><span>Adicionar módulo do catálogo</span>
          <select data-modulo-catalogo="${e.id}"><option value="">— escolher —</option>
          ${catalogoModulos(e).filter((m) => !e.modulos.some((x) => x.nome === m.nome)).map((m) => `<option value="${esc(m.nome)}">${esc(m.nome)} — ${esc(m.efeito)}</option>`).join("")}</select></label>
        <div class="linha"><input id="modulo-custom-${e.id}" placeholder="Módulo personalizado (nome)">
          <button data-acao="add-modulo-custom" data-id="${e.id}">Adicionar</button></div>` : ""}
      </details>
    </div>` : ""}
  </div>`;
}

function fichaDe(tokenId: string): Ficha | null { return tokens.find((x) => x.id === tokenId)?.ficha ?? null; }

function viewCombate(t: TokenInfo | null): string {
  const comFicha = tokens.filter((x) => x.ficha);
  const grupoView = (g: Grupo, titulo: string) => {
    const membros = combate.combatentes.filter((c) => c.grupo === g);
    return `<div class="grupo ${combate.ativo && combate.iniciativa === g ? "iniciativa" : ""}">
      <h4>${titulo}${combate.ativo && combate.iniciativa === g ? " · tem a iniciativa" : ""}</h4>
      ${
        membros.length
          ? membros
              .map((c) => {
                const f = fichaDe(c.tokenId);
                return `<div class="combatente ${c.agiu ? "agiu" : ""}">
                  <div class="combatente-info"><b>${combate.ativo && !c.agiu && c.grupo === combate.iniciativa && (!combate.agindoId || combate.agindoId === c.tokenId) ? "❗ " : ""}${esc(c.nome)}</b>${combate.agindoId === c.tokenId ? ` <span class="selo-chefe">agindo</span>` : ""}${c.chefe ? ` <span class="selo-chefe">Chefe</span>` : ""}${c.agiu ? " · já agiu" : ""}
                    ${f ? (c.grupo === "aliados" || ehGM
                      ? `<span class="nota">PV ${f.pv.atual}/${f.pv.max} · PM ${f.pm.atual}/${f.pm.max} · PA ${f.pa} · PAr ${f.par} · Dívida ${f.divida}</span>`
                      : `<span class="nota">dano sofrido: ${Math.max(0, f.pv.max - f.pv.atual)} · PA ${f.pa} · PAr ${f.par}</span>`) : ""}</div>
                  <div class="linha compacta">
                    ${combate.ativo && !c.agiu && c.grupo === combate.iniciativa ? `<button class="primario" data-acao="abrir-menu-token" data-id="${esc(c.tokenId)}" title="Abrir o menu de ações deste token">Menu</button>` : ""}
                    <button data-acao="turno" data-id="${esc(c.tokenId)}" data-falha="0" title="Concluir turno sem falha: grupo mantém a iniciativa">Sem falha</button>
                    <button data-acao="turno" data-id="${esc(c.tokenId)}" data-falha="1" title="Concluir turno com falha: iniciativa passa ao adversário">Com falha</button>
                    <button data-acao="folego-combatente" data-id="${esc(c.tokenId)}">Fôlego</button>
                    <button class="mini" data-acao="remover-combatente" data-id="${esc(c.tokenId)}" title="Remover do combate">✕</button>
                  </div>
                </div>`;
              })
              .join("")
          : `<p class="vazio">Nenhum combatente.</p>`
      }
    </div>`;
  };

  const atualFora = t?.ficha && !combate.combatentes.some((c) => c.tokenId === t.id) ? t : null;
  const fora = comFicha.filter((x) => x.id !== atualFora?.id && !combate.combatentes.some((c) => c.tokenId === x.id));
  return `
  <section class="cartao combate">
    <div class="secao-topo"><h3>${ICO_ESPADAS} Combate ${combate.ativo ? `· Rodada ${combate.rodada}` : ""}</h3>
      <span class="nota">${combate.ativo ? `iniciativa: ${combate.iniciativa === "aliados" ? "Aliados" : "Ameaças"}` : "não iniciado"}</span></div>
    <div class="linha">
      ${ehGM ? (combate.ativo ? `<button data-acao="encerrar-combate">Encerrar combate</button>` : `<button class="primario" data-acao="iniciar-combate">Iniciar combate</button>`) : `<span class="nota">só o mestre inicia/encerra</span>`}
      <button data-acao="nova-rodada" ${combate.ativo ? "" : "disabled"}>Nova rodada</button>
      <button data-acao="passar-iniciativa" ${combate.ativo ? "" : "disabled"}>Passar iniciativa</button>
    </div>
    ${combate.pendente ? `<div class="aviso">
      Ação pendente: <b>${esc(combate.pendente.rotulo)}</b> aguardando ${esc(combate.pendente.aguardando)}${combate.pendente.donoNome ? ` · iniciada por ${esc(combate.pendente.donoNome)}` : ""}${combate.pendente.criadaEm ? ` · ${new Date(combate.pendente.criadaEm).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}` : ""}.
      ${combate.pendente.aguardando !== "mira" && combate.pendente.alvoIds.length
        ? `<button class="primario" data-acao="abrir-reacao" data-id="${esc(combate.pendente.alvoIds.find((id) => !combate.pendente!.resolvidos.includes(id)) ?? combate.pendente.alvoIds[0])}">◎ Abrir reação</button>` : ""}
      ${ehGM ? `<button data-acao="destravar-pendente">Destravar (mestre)</button>` : `<span class="nota">Se travou, o mestre pode destravar aqui.</span>`}
    </div>` : ""}
    ${
      atualFora
        ? `<div class="linha"><span>Adicionar <b>${esc(atualFora.ficha!.nome)}</b>:</span>
            <button data-acao="add-combatente" data-id="${esc(atualFora.id)}" data-grupo="aliados">+ Aliados</button>
            <button data-acao="add-combatente" data-id="${esc(atualFora.id)}" data-grupo="ameacas">+ Ameaças</button>
            <button data-acao="add-combatente" data-id="${esc(atualFora.id)}" data-grupo="ameacas" data-chefe="1">+ Chefe</button></div>`
        : ""
    }
    ${
      fora.length
        ? fora
            .map(
              (x) => `<div class="linha compacta"><span>${esc(x.ficha!.nome)}</span>
                <button data-acao="add-combatente" data-id="${esc(x.id)}" data-grupo="aliados">+ Aliados</button>
                <button data-acao="add-combatente" data-id="${esc(x.id)}" data-grupo="ameacas">+ Ameaças</button>
                <button data-acao="add-combatente" data-id="${esc(x.id)}" data-grupo="ameacas" data-chefe="1">+ Chefe</button></div>`,
            )
            .join("")
        : ""
    }
    ${grupoView("aliados", "Aliados")}
    ${grupoView("ameacas", "Ameaças")}
    <p class="nota">Exclamação = pode agir. Clique no token no mapa para abrir o menu de ações; clicar fora devolve a vez ao grupo. Falha não corta o turno: decide para onde a iniciativa vai ao encerrar. Encerrar combate apaga arcos, letras A/R e ícones.</p>
  </section>`;
}

function viewChat(): string {
  const itens = [...chat].reverse();
  return `<section class="cartao"><h3>Chat da mesa</h3>
    <p class="nota">Histórico compartilhado e persistente da sala (últimos ${chat.length} eventos). Ameaças: só o dano sofrido aparece, sem PV total.</p>
    ${itens.length ? `<ul class="log chat-log">${itens.map((e) => `<li><span class="nota">${new Date(e.quando).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} · ${esc(e.tipo)}</span><br>${esc(e.texto)}</li>`).join("")}</ul>` : `<p class="vazio">Nenhum evento ainda.</p>`}
  </section>`;
}

function talentosReacao(f: Ficha): Talento[] {
  return f.talentos.filter((tal) => ACOES.some((a) => a.tipo === "reacao" && a.nome === tal.acao)
    || /rea[çc][ãa]o|quando.*(alvo|atacad|defend)/i.test(tal.gatilho));
}

function viewReacao(): string {
  // Resolvendo: o eco dos metadados não pode mostrar "nenhuma reação"
  // no meio da resolução (resíduo v0.4.3 após o Bloquear).
  if (resolvendoReacao) {
    return `<section class="cartao menu-token"><p class="vazio">◎ Resolvendo…</p></section>`;
  }
  const diag = diagnosticarReacao(combate, reacaoTokenId, tokens);
  const p = diag.pendente;
  const alvoTok = tokens.find((x) => x.id === reacaoTokenId);
  const atacanteTok = p ? tokens.find((x) => x.id === p.atacanteId) : null;
  if (!diag.pronta || !p || !alvoTok?.ficha || !atacanteTok?.ficha) {
    // Enquanto relê o fresco, nunca afirma que não há reação.
    if (carregandoReacao) {
      return `<section class="cartao menu-token"><p class="vazio">◎ Carregando a reação…</p>
        <button data-acao="reacao-fechar">Fechar</button></section>`;
    }
    return `<section class="cartao menu-token"><p class="vazio">${esc(diag.motivo ?? "Nenhuma reação pendente.")}</p>
      ${aviso ? `<p class="aviso">${esc(aviso)}</p>` : ""}
      <div class="linha">
        <button data-acao="reacao-recarregar">Tentar de novo</button>
        <button data-acao="reacao-fechar">Fechar</button>
      </div></section>`;
  }
  const f = alvoTok.ficha;
  if (p.aguardando === "critico") {
    return `<section class="cartao menu-token">
      <div class="secao-topo"><h3>Sucesso Crítico!</h3><span class="nota">${esc(atacanteTok.ficha.nome)}</span></div>
      <p>${esc(p.rotulo)} contra ${esc(f.nome)}: escolha o efeito do crítico.</p>
      <div class="menu-opcoes">
        <button data-acao="critico-escolher" data-valor="impacto">Impacto <span class="nota">maximiza o dado de dano</span></button>
        <button data-acao="critico-escolher" data-valor="abertura">Abertura <span class="nota">dano normal + Exposto no alvo</span></button>
      </div></section>`;
  }
  const gratis = bloqueiosGratuitos(f) - (f.bloqueiosGratisUsados ?? 0);
  const arm = f.equipamentos.find((e) => e.kind === "defesa" && e.equipado && e.tipoDefesa?.startsWith("armadura"));
  const esquivaCusto = !arm || arm.tipoDefesa === "armadura-leve" ? "livre" : "1 PAr/PA ou Dívida";
  return `<section class="cartao menu-token">
    <div class="secao-topo"><h3>◎ ${esc(f.nome)} é alvo!</h3><span class="nota">PA ${f.pa} · PAr ${f.par} · PM ${f.pm.atual}</span></div>
    <p>${esc(atacanteTok.ficha.nome)} · ${esc(p.rotulo)}${p.alvoIds.length > 1 ? ` <span class="nota">(área: ${p.resolvidos.length + 1} de ${p.alvoIds.length})</span>` : ""}</p>
    <div class="menu-opcoes">
      <button data-acao="reacao-escolher" data-defesa="esquiva">Esquivar <span class="nota">CD DES ${f.atributos.DES} · ${esquivaCusto}</span></button>
      <button data-acao="reacao-escolher" data-defesa="bloqueio">Bloquear <span class="nota">acerto automático · dano − d${dadoBloqueio(f) ?? "—"} (mín. 1)${gratis > 0 ? ` · ${gratis} grátis do escudo` : ""}</span></button>
      ${talentosReacao(f).map((tal) => `<button data-acao="reacao-escolher" data-defesa="talento" data-id="${tal.id}">${esc(tal.nome)} <span class="nota">${esc(rotuloCustoTalento(tal))}${tal.teste ? ` · CD ${tal.teste} ${f.atributos[tal.teste]}` : ""}</span></button>`).join("")}
      <button data-acao="reacao-escolher" data-defesa="nenhuma">Não reagir <span class="nota">CD DES ${f.atributos.DES}</span></button>
    </div>
    <div class="linha menu-rodape"><button data-acao="reacao-cancelar">Cancelar ação</button></div>
  </section>`;
}

function viewReferencia(): string {
  return `<div class="overlay" data-acao-fundo="fechar-referencia">
    <div class="modal" role="dialog" aria-label="Referência rápida">
      <div class="secao-topo"><h3>Referência rápida — Beta v1.6</h3>
        <button class="mini" data-acao="fechar-referencia" title="Fechar">✕</button></div>
      <div class="referencia">
        <p><b>Teste:</b> 2d8 + modificador (atributo − 10) vs CD (atributo do alvo ou 10 contra o mundo). Vantagem sobe degrau, Desvantagem desce; anulam-se.</p>
        <p><b>Escada:</b> 2d4 → 1d4+1d6 → 2d6 → 1d6+1d8 → <b>2d8</b> → 1d8+1d10 → 2d10 → 1d10+1d12 → 2d12.</p>
        <p><b>Graus:</b> Crítico ≥ CD+4 · Sucesso ≥ CD · Falha &lt; CD · Falha Crítica ≤ CD−4 (complicação). Crítico em ataque: Impacto ou Abertura (Exposto).</p>
        <p><b>Turno:</b> 2 PA + 1 PAr. Repetir ação com teste: Desvantagem. Dívida Tática consome PAr → PA → PA do próximo turno. Fôlego: PA/PAr restauram no fim do turno ativo.</p>
        <p><b>Ações:</b> Atacar, Mover (6q), Interagir, Manobras, Ajudar, Avaliar Ameaça, Esconder-se, Focar (+2 PM, Vantagem na próxima reação). Complexas (2 PA): Ataque Concentrado, Carga, Correr, Preparar Ação.</p>
        <p><b>Defesa</b> (declarada antes da rolagem): Esquiva CD = DES (livre sem/leve; pesada 1 PAr/PA) ou Bloqueio (acerto automático, dano − dado de bloqueio, mínimo 1). Escudo leve/pesado: 1/2 bloqueios grátis por turno.</p>
        <p><b>Dano:</b> só o dado da fonte. Piso de Dano em alvo único (metade mínima); área sem piso, esquiva reduz à metade.</p>
        <p><b>Alcances:</b> Curto ≤6q · Médio 7–12q · Longo 13–18q · fora 19q+.</p>
        <p><b>Condições:</b> Atordoado (−1 PA), Caído, Exposto, Flanqueado, Fora de Combate, Sangrando (marcas), Terreno Difícil. Cobertura parcial: Vantagem vs área ou +2 CD vs disparo.</p>
        <p><b>Morte:</b> PV 0 = Fora de Combate + 1 Cicatriz (máx. 3). Início de cena: mínimo metade PV/PM. Descanso 8h: PM cheio.</p>
        <p><b>Talentos:</b> PM +* modular, teto 5 PM por ativação.</p>
      </div>
    </div>
  </div>`;
}

// ---------------- Bastidores (somente leitura; GM ajusta condições) ----------------
function viewBastidores(): string {
  const linhas = combate.combatentes.map((c) => {
    const f = fichaDe(c.tokenId);
    if (!f) return "";
    const numeros = c.grupo === "aliados" || ehGM
      ? `PV ${f.pv.atual}/${f.pv.max} · PM ${f.pm.atual}/${f.pm.max}`
      : `dano sofrido ${Math.max(0, f.pv.max - f.pv.atual)}`;
    return `<div class="combatente">
      <div class="combatente-info"><b>${esc(c.nome)}</b> <span class="nota">${c.grupo === "aliados" ? "Aliado" : "Ameaça"}${c.agiu ? " · já agiu" : ""}${combate.agindoId === c.tokenId ? " · agindo" : ""}</span>
        <span class="nota">${numeros} · PA ${f.pa} · PAr ${f.par} · Dívida ${f.divida} · Sangrando ${marcasSangrando(f)} · Cicatrizes ${f.cicatrizes}</span>
        <span class="nota">Condições: ${f.condicoes.length ? esc(f.condicoes.join(", ")) : "nenhuma"}</span></div>
      ${ehGM ? `<div class="linha compacta">${CONDICOES_CFG.map((cfg) =>
        `<button class="mini-texto ${f.condicoes.includes(cfg.nome) ? "primario" : ""}" data-acao="toggle-condicao" data-id="${esc(c.tokenId)}" data-condicao="${esc(cfg.nome)}" title="${esc(cfg.efeito)}">${esc(cfg.nome)}</button>`).join("")}</div>` : ""}
    </div>`;
  }).join("");
  const statusDice = !OBR.isAvailable
    ? "fora do Owlbear (demo): rolagem calculada"
    : dicePresente === null ? "verificando se o Dice+ está na sala…"
    : dicePresente ? "Dice+ detectado na sala: os dados rolam em 3D para todos"
    : "Dice+ não detectado: rolagem calculada (ative o Dice+ na sala para dados 3D)";
  return `<section class="cartao">
    <h3>Bastidores</h3>
    <div class="linha">
      <label class="check"><input type="checkbox" data-config-dados3d ${config.dados3d ? "checked" : ""} ${ehGM ? "" : "disabled"}>
        Dados 3D via Dice+ (suporte comandado, sem abrir o plugin dele)</label>
    </div>
    <p class="nota">${esc(statusDice)}. ${config.dados3d ? "" : "Desligado pelo mestre: toda rolagem é calculada. "}Sem Dice+ ou com erro, o sistema rola calculado e o resultado aparece no canto da tela do mesmo jeito.${ehGM ? "" : " Só o mestre altera."}</p>
    <p class="nota">O que roda por trás do combate: condições, Dívida Tática, Fôlego e PA/PAr são automáticos e aparecem nos tokens. ${ehGM ? "Como mestre, você pode ligar/desligar condições aqui." : "Somente leitura para jogadores."}</p>
    ${combate.ativo ? linhas || `<p class="vazio">Nenhum combatente.</p>` : `<p class="vazio">Combate não iniciado. Arcos, letras A/R e ícones só aparecem em combate.</p>`}
  </section>`;
}

// ---------------- Menu contextual do token (popover ancorado) ----------------
function combatenteDoMenu() { return combate.combatentes.find((c) => c.tokenId === menuTokenId) ?? null; }
function posicaoDoToken(t: TokenInfo | undefined): PosicaoToken | null {
  return t?.posicao ? { ...t.posicao, raioEspacos: t.raioEspacos } : null;
}
function oponentesDoMenu(grupo: Grupo): Array<{ combatente: Combatente; posicao: PosicaoToken | null }> {
  return combate.combatentes
    .filter((c) => c.grupo !== grupo)
    .map((c) => ({ combatente: c, posicao: posicaoDoToken(tokens.find((t) => t.id === c.tokenId)) }));
}
function posicoesOponentes(grupo: Grupo): PosicaoToken[] {
  return oponentesDoMenu(grupo)
    .map((o) => o.posicao)
    .filter((p): p is PosicaoToken => !!p);
}
function posicoesCombatentes(): Map<string, PosicaoToken> {
  const mapa = new Map<string, PosicaoToken>();
  for (const c of combate.combatentes) {
    const pos = posicaoDoToken(tokens.find((t) => t.id === c.tokenId));
    if (pos) mapa.set(c.tokenId, pos);
  }
  return mapa;
}

function viewMenuToken(): string {
  const tok = tokens.find((t) => t.id === menuTokenId);
  const c = combatenteDoMenu();
  if (!tok?.ficha || !c || !combate.ativo) {
    return `<section class="cartao menu-token"><p class="vazio">Sem combate ativo para este token.</p>
      <button data-acao="menu-cancelar">Fechar</button></section>`;
  }
  const f = tok.ficha;
  const origem: PosicaoToken = posicaoDoToken(tok) ?? { x: 0, y: 0 };
  const oponentes = posicoesOponentes(c.grupo);
  const diag = diagnosticarAtaque(f, origem, oponentes, grade);
  const armas = diag.armasNoAlcance;
  const talentosDaAcao = (acaoNome: string) => f.talentos.filter((t) => t.acao === acaoNome);
  const talentosSoltos = f.talentos.filter((t) => !t.acao);
  const cabecalho = `<div class="secao-topo"><h3>${esc(f.nome)}</h3>
      <span class="nota">PA ${f.pa} · PAr ${f.par} · PM ${f.pm.atual}</span></div>
    ${aviso ? `<p class="aviso">${esc(aviso)}</p>` : ""}`;
  // Arma guardada não some em silêncio: o menu oferece equipar na hora.
  const botoesEquipar = diag.armasDesequipadas.map((arma) =>
    `<button class="submenu" data-acao="equipar-arma-menu" data-id="${arma.id}">Equipar ${esc(arma.nome)} <span class="nota">d${arma.dadoDano} · ${esc(arma.alcance ?? "")}</span></button>`).join("");
  const notaSemAtaque = diag.motivoSemAtaque
    ? `<p class="nota">${esc(diag.motivoSemAtaque)}</p>${botoesEquipar ? `<div class="menu-opcoes">${botoesEquipar}</div>` : ""}`
    : "";
  const pend = combate.pendente;
  if (pend && pend.atacanteId === menuTokenId) {
    if (pend.aguardando !== "mira") {
      return `<section class="cartao menu-token">${cabecalho}
        <p>Aguardando reação do alvo de <b>${esc(pend.rotulo)}</b>…</p>
        <div class="linha menu-rodape"><button data-acao="mira-cancelar">Cancelar</button></div>
      </section>`;
    }
    // Primário: clicar no alvo no mapa com a ferramenta de combate.
    // Plano B: escolher o alvo aqui no menu (mesma transição mira→reação).
    const alvos = oponentesDoMenu(c.grupo)
      .map((o) => {
        const distancia = grade.temGrade && o.posicao
          ? distanciaEntreTokens(origem, o.posicao, grade.dpi, grade.tipo)
          : null;
        const fora = distancia !== null && pend.alcanceMaxQ !== undefined
          && !distanciaDentroDoAlcance(distancia, pend.alcanceMaxQ);
        return { ...o, distancia, fora };
      })
      .sort((a, b) => (a.distancia ?? 0) - (b.distancia ?? 0));
    return `<section class="cartao menu-token">${cabecalho}
      <p>◎ <b>${esc(pend.rotulo)}</b>: clique no token alvo no mapa${pend.areaRaioQ ? ` (área de ${pend.areaRaioQ}q a partir dele)` : ""} ou escolha abaixo. Nada é cobrado até a resolução.</p>
      <div class="menu-opcoes">
        ${alvos.map((o) => `<button data-acao="mira-escolher-alvo" data-id="${esc(o.combatente.tokenId)}" ${o.fora ? "disabled" : ""}>◎ ${esc(o.combatente.nome)}${o.distancia !== null ? ` <span class="nota">${formatarEspacos(o.distancia)} espaço(s)${o.fora ? " · fora do alcance" : ""}</span>` : ""}</button>`).join("")}
      </div>
      <div class="linha menu-rodape"><button data-acao="mira-cancelar">Cancelar</button></div>
    </section>`;
  }
  const rodape = `<div class="linha menu-rodape">
      ${menuCategoria ? `<button data-acao="menu-voltar">← Voltar</button>` : ""}
      <button data-acao="menu-cancelar">Cancelar</button>
      <button class="primario" data-acao="menu-encerrar-turno">Encerrar turno</button>
    </div>`;

  if (movendo) {
    return `<section class="cartao menu-token">${cabecalho}
      <p>Mova o token livremente dentro da aura de 6 espaços.</p>
      <p class="nota">Encerrar o movimento gasta ${f.par > 0 ? "1 PAr" : "1 PA"}.</p>
      <div class="linha"><button class="primario grande" data-acao="menu-encerrar-movimento">Encerrar movimento</button>
      <button data-acao="menu-cancelar-movimento">Cancelar</button></div></section>`;
  }

  if (!menuCategoria) {
    return `<section class="cartao menu-token">${cabecalho}
      <div class="menu-opcoes">
        <button data-acao="menu-cat" data-valor="acoes">Ações</button>
        <button data-acao="menu-cat" data-valor="complexas">Ações Complexas</button>
        <button data-acao="menu-cat" data-valor="reacoes">Reações</button>
        <button data-acao="menu-mover" ${f.pa + f.par > 0 ? "" : "disabled"}>Movimento (6q)</button>
        ${talentosSoltos.length ? `<button data-acao="menu-cat" data-valor="talentos">Talentos</button>` : ""}
      </div>
      ${notaSemAtaque}
      ${rodape}</section>`;
  }

  if (menuCategoria === "reacoes") {
    const reacoes = f.talentos.filter((t) => ACOES.some((a) => a.tipo === "reacao" && a.nome === t.acao));
    return `<section class="cartao menu-token">${cabecalho}
      <p class="nota">Reações surgem automaticamente quando você é alvo de um ataque ou talento.</p>
      <div class="menu-opcoes">
        ${ACOES.filter((a) => a.tipo === "reacao").map((a) =>
          `<button data-acao="menu-acao" data-nome="${esc(a.nome)}">${esc(a.nome)} <span class="nota">${esc(a.custo)}</span></button>`).join("")}
        ${reacoes.map((t) => `<button data-acao="menu-talento" data-id="${t.id}">${esc(t.nome)} <span class="nota">${esc(rotuloCustoTalento(t))}</span></button>`).join("")}
      </div>${rodape}</section>`;
  }

  if (menuCategoria === "talentos") {
    return `<section class="cartao menu-token">${cabecalho}
      <div class="menu-opcoes">${f.talentos.map((t) =>
        `<button data-acao="menu-talento" data-id="${t.id}">${esc(t.nome)} <span class="nota">${esc(rotuloCustoTalento(t))}${t.alcance ? ` · ${esc(t.alcance)}` : ""}</span></button>`).join("")}
      </div>${rodape}</section>`;
  }

  const tipo = menuCategoria === "complexas" ? "complexa" : "acao";
  const acoes = ACOES.filter((a) => a.tipo === tipo && a.nome !== "Mover").filter((a) => {
    if (a.nome === "Manobra de Combate") return opcaoDentroDoAlcance("Adjacente", origem, oponentes, grade.dpi, grade.temGrade, grade.tipo);
    return true;
  });
  return `<section class="cartao menu-token">${cabecalho}
    <label class="campo-inline">CD do teste <input id="cd-teste" type="number" value="${cdTeste}"></label>
    <div class="menu-opcoes">
      ${acoes.map((a) => {
        const tals = talentosDaAcao(a.nome).map((t) =>
          `<button class="submenu" data-acao="menu-talento" data-id="${t.id}">↳ ${esc(t.nome)} <span class="nota">${esc(rotuloCustoTalento(t))}</span></button>`).join("");
        if (a.nome === "Atacar") {
          // Atacar NUNCA é ação genérica: o botão é atalho para a arma e
          // abre a mira (sem cobrar PA). Sem arma no alcance, fica visível
          // desabilitado com o motivo e o botão de equipar — sem sumir.
          const sub = armas.map((arma) => `<button class="submenu" data-acao="menu-atacar" data-id="${arma.id}">↳ ${esc(arma.nome)} <span class="nota">d${arma.dadoDano} · ${esc(arma.alcance ?? "")}</span></button>`).join("");
          return `<button data-acao="menu-atacar-geral" ${armas.length ? "" : "disabled"}>Atacar <span class="nota">1 PA · mira no alvo</span></button>${sub}${armas.length ? "" : notaSemAtaque}${tals}`;
        }
        return `<button data-acao="menu-acao" data-nome="${esc(a.nome)}">${esc(a.nome)} <span class="nota">${esc(a.custo)}${a.teste ? ` · ${esc(a.teste)}` : ""}</span></button>${tals}`;
      }).join("")}
    </div>${rodape}</section>`;
}

/** Aplica Fôlego à ficha e encerra o turno no estado de combate. */
async function encerrarTurnoCompleto(tokenId: string) {
  const tok = tokens.find((t) => t.id === tokenId);
  if (tok?.ficha) {
    await estado.atualizarFicha(tokenId, "aplicar o Fôlego de Combate", (f) => {
      const max = paParMaximos(f.tipo, f.categoria);
      Object.assign(f, aplicarFolegoMax(max.pa, max.par, f.divida));
      f.bloqueiosGratisUsados = 0;
    });
  }
  const rodadaAntes = combate.rodada;
  const nomeQuem = tok?.ficha?.nome ?? "Combatente";
  const falhouNoTurno = combate.combatentes.find((x) => x.tokenId === tokenId)?.falhou ?? false;
  combate = await estado.atualizarCombate("encerrar o turno", (c) => {
    const novo = encerrarTurnoEstado(c, tokenId);
    novo.auraMovimentoId = null;
    novo.pendente = null; novo.alvosIds = [];
    Object.assign(c, novo);
  });
  movendo = false; menuCategoria = null;
  await anunciar(`${nomeQuem} encerra o turno ${falhouNoTurno ? "com falha" : "sem falha"} (Fôlego de Combate) — iniciativa com ${rotuloGrupo(combate.iniciativa)}${combate.rodada > rodadaAntes ? ` · Rodada ${combate.rodada} começou` : ""}`, "sistema");
  if ((menuTokenId === tokenId || reacaoTokenId) && OBR.isAvailable) {
    await OBR.player.deselect().catch(() => undefined);
    await fecharMenuToken();
  }
  await recarregar();
}

/** Depois de gastar PA: se esgotou, o turno encerra sozinho (com Fôlego). */
async function talvezEncerrarPorPa(tokenId: string) {
  const tok = tokens.find((t) => t.id === tokenId);
  if (tok?.ficha && tok.ficha.pa <= 0 && combate.agindoId === tokenId) {
    await anunciar(`${tok.ficha.nome} esgotou os PA — turno encerrado, Fôlego de Combate aplicado.`);
    await encerrarTurnoCompleto(tokenId);
    return true;
  }
  return false;
}

/** Abre a mira: grava o pendente aguardando alvo, sem cobrar custo algum. */
async function iniciarPendente(pendente: AcaoPendente) {
  pendente.donoId = OBR.isAvailable ? OBR.player.id : "demo";
  pendente.donoNome = OBR.isAvailable
    ? await OBR.player.getName().catch(() => undefined) : "demo";
  pendente.criadaEm = Date.now();
  aviso = "";
  await salvarCombate("iniciar a mira da ação", (c) => { c.pendente = pendente; c.alvosIds = []; });
  menuCategoria = null; render();
}

async function iniciarMira(p: Omit<AcaoPendente, "id" | "aguardando" | "alvoIds" | "resolvidos" | "donoId" | "donoNome" | "criadaEm">) {
  await iniciarPendente({
    ...p, id: novoId("pend"), aguardando: "mira", alvoIds: [], resolvidos: [],
  });
}

/** Atacar com a arma escolhida: abre a mira, sem cobrar PA (custo na resolução). */
async function atacarComArma(arma: Equipamento) {
  if (!menuTokenId) return;
  const tok = tokens.find((x) => x.id === menuTokenId);
  if (!tok?.ficha) return;
  if (tok.ficha.pa < 1) { aviso = "Sem PA para atacar."; render(); return; }
  const repetiu = (combatenteDoMenu()?.repetidas ?? []).includes("Atacar");
  await iniciarPendente(pendenteDeAtaque(menuTokenId, arma, repetiu));
}

async function cancelarPendente(voltarMenu: boolean) {
  const atacanteId = combate.pendente?.atacanteId;
  resolvendoReacao = true;
  render();
  combate = await estado.limparPendente("cancelar a ação pendente");
  if (voltarMenu && atacanteId && reacaoTokenId) {
    mostrarTela({ menu: atacanteId });
    return;
  }
  resolvendoReacao = false;
  render();
}

/** Resolve a ação pendente contra o alvo atual (defesa escolhida ou crítico). */
async function resolverPendente(defesa: Defesa, talentoReacaoId?: string, criticoEscolha?: "impacto" | "abertura") {
  if (resolvendoReacao) return; // clique duplo não resolve duas vezes
  resolvendoReacao = true;
  render();
  try {
    await resolverPendenteInterno(defesa, talentoReacaoId, criticoEscolha);
  } catch (e) {
    resolvendoReacao = false;
    throw e;
  }
}

async function resolverPendenteInterno(defesa: Defesa, talentoReacaoId?: string, criticoEscolha?: "impacto" | "abertura") {
  // Resolve sobre o estado fresco, nunca sobre a cópia local da tela.
  combate = await estado.getCombate();
  const p = combate.pendente;
  // Só resolve depois da mira: pendente aguardando alvo não rola nem cobra.
  if (!p || !reacaoTokenId || p.aguardando === "mira" || !p.alvoIds.includes(reacaoTokenId)) {
    resolvendoReacao = false;
    aviso = diagnosticarReacao(combate, reacaoTokenId, tokens).motivo ?? "Nenhuma reação pendente.";
    render();
    return;
  }
  tokens = await estado.listarTokens();
  const atacanteTok = tokens.find((x) => x.id === p.atacanteId);
  const alvoTok = tokens.find((x) => x.id === reacaoTokenId);
  if (!atacanteTok?.ficha || !alvoTok?.ficha) { await cancelarPendente(false); return; }
  const atacante = structuredClone(atacanteTok.ficha);
  const alvo = alvoTok.ficha;
  // Custos do atacante cobrados uma única vez, só na resolução
  // (área resolve vários alvos sem cobrar de novo).
  cobrarCustoPendente(atacante, p);
  const talentoReacao = talentoReacaoId ? alvo.talentos.find((x) => x.id === talentoReacaoId) : undefined;
  const area = p.areaRaioQ > 0;

  // Dados pelo caminho único (Dice+ 3D com fallback calculado), rolados
  // antes da resolução pura: teste, depois dano se acertar; no Bloquear,
  // dano e bloqueio vão juntos num pedido só.
  let testePronto: ResultadoTeste | undefined =
    p.teste ? { ...p.teste, grau: p.teste.grau as ResultadoTeste["grau"] } : undefined;
  let danoBrutoPronto: number | undefined;
  let bloqueioBrutoPronto: number | undefined;
  let viaDados: ResultadoDados["via"] = "calculada";
  if (defesa === "bloqueio") {
    const facesDano = p.dadoDano ?? 6;
    const facesBloqueio = dadoBloqueio(alvo);
    const faces = facesBloqueio ? [facesDano, facesBloqueio] : [facesDano];
    const r = await rolarDados(faces, 0, atacante.nome);
    viaDados = r.via;
    danoBrutoPronto = r.dados[0];
    if (facesBloqueio) bloqueioBrutoPronto = r.dados[1];
  } else {
    if (!testePronto) {
      const degrauFinal = p.degrauBase + degrauCondicoes(atacante, alvo).delta;
      const { dados: faces } = dadosDoDegrau(degrauFinal);
      const mod = modificador(atacante.atributos[p.atributo]);
      const r = await rolarDados(faces, mod, atacante.nome);
      viaDados = r.via;
      testePronto = resultadoTesteComDados(
        degrauFinal, atacante.atributos[p.atributo],
        cdDaDefesa(alvo, defesa, talentoReacao), r.dados,
      );
    }
    const falhouTeste = testePronto.grau === "falha" || testePronto.grau === "falha-critica";
    const pausaCritico = testePronto.grau === "critico" && !!p.dadoDano && !criticoEscolha;
    const impacto = testePronto.grau === "critico" && criticoEscolha === "impacto";
    if (p.dadoDano && !pausaCritico && !impacto && (!falhouTeste || area)) {
      const r = await rolarDados([p.dadoDano], 0, atacante.nome);
      viaDados = r.via === "dice-plus" ? "dice-plus" : viaDados;
      danoBrutoPronto = r.dados[0];
    }
  }

  const saida = resolverAtaque({
    atacante, alvo, atributo: p.atributo, degrauBase: p.degrauBase,
    defesa, talentoReacao, dadoDano: p.dadoDano, area,
    criticoEscolha, rotuloAcao: p.rotulo,
    testePronto, danoBrutoPronto, bloqueioBrutoPronto,
  });
  await estado.atualizarFicha(p.atacanteId, "aplicar o resultado da ação", (f) => Object.assign(f, saida.atacante));
  await estado.atualizarFicha(reacaoTokenId, "aplicar o resultado da ação", (f) => Object.assign(f, saida.alvo));

  const tituloResumo = `${atacante.nome} · ${p.rotulo} → ${alvo.nome}`;
  const resumo: ResumoRolagem = saida.teste
    ? resumoDeTeste(
        tituloResumo, saida.teste, viaDados,
        saida.danoFinal > 0 ? ` · dano ${saida.danoFinal}` : "",
      )
    : {
        titulo: tituloResumo,
        total: saida.danoFinal,
        detalhe: `Bloquear · dano ${saida.danoBruto} − bloqueio ${saida.bloqueio ?? 0} = ${saida.danoFinal}`,
        grau: "dano",
        via: viaDados,
      };

  if (saida.precisaEscolhaCritico && saida.teste) {
    await salvarCombate("aguardar a escolha do crítico", (c) => {
      if (!c.pendente) return;
      c.pendente.aguardando = "critico"; c.pendente.custosCobrados = true;
      c.pendente.defesa = defesa; c.pendente.talentoReacaoId = talentoReacaoId;
      c.pendente.teste = { ...saida.teste!, grau: saida.teste!.grau };
    });
    resolvendoReacao = false;
    await anunciar(saida.eventos.join(" · "), "rolagem", resumo);
    await recarregar(); return;
  }
  await anunciar(saida.eventos.join(" · "), saida.danoFinal > 0 ? "dano" : "rolagem", resumo);
  await marcarResultadoTeste(p.atacanteId, p.tipo === "ataque" ? "Atacar" : p.rotulo, saida.falhou);
  const resolvidos = [...p.resolvidos, reacaoTokenId];
  const restantes = p.alvoIds.filter((id) => !resolvidos.includes(id));
  if (restantes.length) {
    await salvarCombate("avançar para o próximo alvo da área", (c) => {
      if (!c.pendente) return;
      c.pendente.resolvidos = resolvidos; c.pendente.custosCobrados = true;
      c.pendente.aguardando = "reacao"; c.pendente.teste = undefined;
      c.alvosIds = restantes;
    });
    mostrarTela({ reacao: restantes[0] });
    return;
  }
  combate = await estado.limparPendente("concluir a ação pendente");
  await recarregar();
  const encerrou = await talvezEncerrarPorPa(p.atacanteId);
  if (!encerrou) {
    mostrarTela({ menu: p.atacanteId });
  } else {
    // Turno acabou dentro do popover de reação: fecha os popovers em vez
    // de deixar a tela de reação órfã dizendo "Nenhuma reação pendente."
    resolvendoReacao = false;
    if (OBR.isAvailable) await fecharMenuToken();
    else { reacaoTokenId = null; render(); }
  }
}

async function marcarResultadoTeste(tokenId: string, acaoNome: string, falhou: boolean) {
  await salvarCombate("registrar o resultado do teste", (c) => {
    const quem = c.combatentes.find((x) => x.tokenId === tokenId);
    if (!quem) return;
    if (falhou) quem.falhou = true;
    quem.repetidas = [...(quem.repetidas ?? []), acaoNome];
  });
}

// ---------------- Ações ----------------
function setPath(obj: Record<string, unknown>, path: string, value: unknown) {
  const parts = path.split(".");
  let cur: Record<string, unknown> = obj;
  for (const p of parts.slice(0, -1)) cur = cur[p] as Record<string, unknown>;
  cur[parts[parts.length - 1]] = value;
}
async function salvarCombate(rotulo: string, mut: (c: EstadoCombate) => void) {
  combate = await estado.atualizarCombate(rotulo, mut);
  render();
}

function bind() {
  const sel = app.querySelector<HTMLSelectElement>("#sel-token");
  sel?.addEventListener("change", () => {
    selecionadoId = sel.value; atrAberto = null; talentoAberto = null; equipAberto = null;
    ultimoResultado = null; aviso = ""; rascunho = null; render();
  });
  app.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("[data-campo]").forEach((el) => {
    el.addEventListener("change", async () => {
      const campo = el.dataset.campo!;
      const valor = el.type === "number" ? Number(el.value) : el.value;
      await salvarFichaAtual((f) => setPath(f as unknown as Record<string, unknown>, campo, valor));
    });
    el.addEventListener("click", (e) => e.stopPropagation());
  });
  // criação guiada
  app.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-criacao]").forEach((el) => {
    el.addEventListener("change", () => {
      if (!rascunho) return;
      const campo = el.dataset.criacao as keyof RascunhoCriacao;
      (rascunho as any)[campo] = el.type === "number" ? Number(el.value) : el.value;
      render();
    });
  });
  app.querySelectorAll<HTMLInputElement>("[data-criacao-atr]").forEach((el) => {
    el.addEventListener("change", () => { if (rascunho) { rascunho.atributos[el.dataset.criacaoAtr as Atributo] = Number(el.value); render(); } });
  });
  app.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-criacao-talento]").forEach((el) => {
    el.addEventListener("change", () => {
      if (!rascunho) return;
      const tal = rascunho.talentos[Number(el.dataset.criacaoTalento)];
      (tal as any)[el.dataset.sub!] = el.type === "number" ? Number(el.value) : el.value;
      render();
    });
  });
  // talentos estruturados
  app.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("[data-talento]").forEach((el) => {
    el.addEventListener("change", async () => {
      const id = el.dataset.talento!; const sub = el.dataset.sub!;
      const valor = el.type === "checkbox" ? (el as HTMLInputElement).checked : el.type === "number" ? Number(el.value) : el.value;
      await salvarFichaAtual((f) => { const tal = f.talentos.find((x) => x.id === id); if (tal) (tal as any)[sub] = valor; });
    });
  });
  // equipamentos estruturados
  app.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-equip]").forEach((el) => {
    el.addEventListener("change", async () => {
      const id = el.dataset.equip!; const sub = el.dataset.sub!;
      let valor: unknown = el.type === "number" ? Number(el.value) : el.value;
      if (sub === "dadoBloqueio" && valor === 0) valor = null;
      await salvarFichaAtual((f) => { const eq = f.equipamentos.find((x) => x.id === id); if (eq) (eq as any)[sub] = valor; });
    });
  });
  app.querySelectorAll<HTMLSelectElement>("[data-modulo-catalogo]").forEach((el) => {
    el.addEventListener("change", async () => {
      if (!el.value) return;
      const id = el.dataset.moduloCatalogo!;
      await salvarFichaAtual((f) => {
        const eq = f.equipamentos.find((x) => x.id === id); if (!eq) return;
        const mod = catalogoModulos(eq).find((m) => m.nome === el.value);
        if (mod && !eq.modulos.some((x) => x.nome === mod.nome)) eq.modulos.push({ ...mod });
      });
    });
  });
  const cd = app.querySelector<HTMLInputElement>("#cd-teste");
  cd?.addEventListener("change", () => (cdTeste = Number(cd.value) || 10));
  const overlay = app.querySelector<HTMLElement>("[data-acao-fundo]");
  overlay?.addEventListener("click", (e) => { if (e.target === overlay) { referenciaAberta = false; render(); } });
  const toggleDados3d = app.querySelector<HTMLInputElement>("[data-config-dados3d]");
  toggleDados3d?.addEventListener("change", () => {
    void (async () => {
      config = await estado.definirDados3d(toggleDados3d.checked);
      if (config.dados3d && OBR.isAvailable) {
        dicePresente = await rolador.verificarPresenca(true);
      }
      render();
    })().catch((e) => { aviso = descreverErro(e); render(); });
  });
  app.querySelectorAll<HTMLButtonElement>("[data-acao]").forEach((b) => b.addEventListener("click", () => {
    void acao(b).catch((e) => {
      console.error("[Degraus] ação falhou", e);
      aviso = descreverErro(e);
      render();
    });
  }));
}

async function acao(b: HTMLButtonElement) {
  const tipo = b.dataset.acao!;
  const t = selecionado();
  switch (tipo) {
    case "abrir-referencia": referenciaAberta = true; render(); return;
    case "fechar-referencia": referenciaAberta = false; render(); return;
    case "criacao-tipo":
      if (rascunho) { rascunho.tipo = b.dataset.valor as RascunhoCriacao["tipo"]; render(); } return;
    case "criar-ficha-guiada": {
      if (!t || !rascunho) return;
      // Sincroniza o DOM para o rascunho antes de validar (change pode não ter disparado).
      app.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-criacao]").forEach((el) => {
        (rascunho as any)[el.dataset.criacao!] = el.type === "number" ? Number(el.value) : el.value;
      });
      app.querySelectorAll<HTMLInputElement>("[data-criacao-atr]").forEach((el) => {
        rascunho!.atributos[el.dataset.criacaoAtr as Atributo] = Number(el.value);
      });
      app.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-criacao-talento]").forEach((el) => {
        const tal = rascunho!.talentos[Number(el.dataset.criacaoTalento)];
        if (tal) (tal as any)[el.dataset.sub!] = el.type === "number" ? Number(el.value) : el.value;
      });
      errosCriacao = validarCriacao(rascunho);
      if (Object.keys(errosCriacao).length) {
        render();
        // Feedback imediato: rola até o resumo/primeiro erro e destaca.
        requestAnimationFrame(() => {
          const alvo = app.querySelector<HTMLElement>(".erro-resumo") ?? app.querySelector<HTMLElement>(".erro");
          alvo?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
        return;
      }
      await estado.substituirFicha(t.id, construirFicha(rascunho));
      rascunho = null; await recarregar(); return;
    }
    case "criar-invocado":
      if (!t) return;
      await estado.substituirFicha(t.id, fichaInvocado());
      rascunho = null; await recarregar(); return;
    case "res": {
      const campo = b.dataset.campo!; const delta = Number(b.dataset.delta);
      await salvarFichaAtual((f) => {
        const atual = campo.split(".").reduce<unknown>((o, p) => (o as Record<string, unknown>)[p], f) as number;
        setPath(f as unknown as Record<string, unknown>, campo, Math.max(0, atual + delta));
      }); return;
    }
    case "cicatriz":
      if (!ehGM) return;
      await salvarFichaAtual((f) => { f.cicatrizes = Math.max(0, Math.min(REGRAS.cicatrizesMax, f.cicatrizes + Number(b.dataset.delta))); });
      return;
    case "abrir-atributo": {
      const atr = b.dataset.atr as Atributo;
      atrAberto = atrAberto === atr ? null : atr; render(); return;
    }
    case "fechar-atributo": atrAberto = null; render(); return;
    case "degrau": {
      const atr = b.dataset.atr as Atributo;
      degraus[atr] = Math.max(-4, Math.min(4, degraus[atr] + Number(b.dataset.delta))); render(); return;
    }
    case "degrau-exato": {
      const atr = b.dataset.atr as Atributo;
      degraus[atr] = Math.max(-4, Math.min(4, Number(b.dataset.valor))); render(); return;
    }
    case "rolar-teste": {
      if (!t?.ficha) return;
      const atr = b.dataset.atr as Atributo;
      const { dados: faces } = dadosDoDegrau(degraus[atr]);
      const rolagem = await rolarDados(faces, modificador(t.ficha.atributos[atr]), t.ficha.nome);
      const r = resultadoTesteComDados(degraus[atr], t.ficha.atributos[atr], cdTeste, rolagem.dados);
      const deg = r.degrau === 0 ? "base" : r.degrau > 0 ? `+${r.degrau} vantagem` : `${r.degrau} desvantagem`;
      const texto = `${t.ficha.nome} · ${atr} (${deg}, ${r.rotuloDados}): [${r.dados.join(", ")}] ${fmtMod(r.modificador)} = ${r.total} vs CD ${r.cd} — ${ROTULO_GRAU[r.grau]}`;
      ultimoResultado = { atr, texto, grau: r.grau };
      await anunciar(texto, "rolagem", resumoDeTeste(`${t.ficha.nome} · ${atr}`, r, rolagem.via));
      return;
    }
    case "abrir-talento": talentoAberto = talentoAberto === b.dataset.id ? null : b.dataset.id!; aviso = ""; render(); return;
    case "add-talento": {
      const tal = talentoVazio("Novo talento");
      await salvarFichaAtual((f) => f.talentos.push(tal));
      talentoAberto = tal.id; render(); return;
    }
    case "remover-talento":
      await salvarFichaAtual((f) => { f.talentos = f.talentos.filter((x) => x.id !== b.dataset.id); }); return;
    case "usar-talento": {
      if (!t?.ficha) return;
      const tal = t.ficha.talentos.find((x) => x.id === b.dataset.id); if (!tal) return;
      let extra = 0;
      if (tal.escalavel) {
        const teto = Math.max(0, REGRAS.tetoPmTalento - tal.custoPm);
        const resp = window.prompt(`Talento escalável (+*): quantos PM extras? (0 a ${teto}, teto ${REGRAS.tetoPmTalento} PM)`, "0");
        if (resp === null) return;
        extra = Math.max(0, Math.min(teto, Math.trunc(Number(resp) || 0)));
      }
      const custoPm = tal.custoPm + extra;
      const f = t.ficha;
      if (f.pm.atual < custoPm || f.pa < tal.custoPa || f.par < tal.custoPar) {
        aviso = `Saldo insuficiente para ${tal.nome} (custa ${custoPm} PM${tal.custoPa ? ` · ${tal.custoPa} PA` : ""}${tal.custoPar ? ` · ${tal.custoPar} PAr` : ""}; PM ${f.pm.atual} · PA ${f.pa} · PAr ${f.par}).`;
        render(); return;
      }
      aviso = "";
      await salvarFichaAtual((x) => { x.pm.atual -= custoPm; x.pa -= tal.custoPa; x.par -= tal.custoPar; });
      await anunciar(`${f.nome} usa ${tal.nome} (${custoPm} PM${extra ? `, +${extra} escalado` : ""}${tal.custoPa ? ` · ${tal.custoPa} PA` : ""}${tal.custoPar ? ` · ${tal.custoPar} PAr` : ""})${tal.teste ? ` — alvo testa ${tal.teste}` : ""}`, "talento");
      return;
    }
    case "abrir-equip": equipAberto = equipAberto === b.dataset.id ? null : b.dataset.id!; render(); return;
    case "add-equip": {
      const kind = b.dataset.kind as Equipamento["kind"];
      const eq: Equipamento = kind === "arma" ? equipamentoDoKit("arma-leve")
        : kind === "defesa" ? equipamentoDoKit("armadura-leve")
        : { id: novoId("eq"), kind: "item", nome: "Novo item", equipado: false, modulos: [], quantidade: 1, descricao: "" };
      if (kind !== "item") eq.nome = kind === "arma" ? "Nova arma" : "Nova defesa";
      await salvarFichaAtual((f) => f.equipamentos.push(eq));
      equipAberto = eq.id; render(); return;
    }
    case "remover-equip":
      await salvarFichaAtual((f) => { f.equipamentos = f.equipamentos.filter((x) => x.id !== b.dataset.id); }); return;
    case "equipar":
      await salvarFichaAtual((f) => { const eq = f.equipamentos.find((x) => x.id === b.dataset.id); if (eq) eq.equipado = !eq.equipado; }); return;
    case "remover-modulo":
      await salvarFichaAtual((f) => { const eq = f.equipamentos.find((x) => x.id === b.dataset.id); eq?.modulos.splice(Number(b.dataset.idx), 1); }); return;
    case "add-modulo-custom": {
      const input = app.querySelector<HTMLInputElement>(`#modulo-custom-${b.dataset.id}`);
      const nome = input?.value.trim(); if (!nome) return;
      await salvarFichaAtual((f) => {
        const eq = f.equipamentos.find((x) => x.id === b.dataset.id);
        if (eq && !eq.modulos.some((x) => x.nome === nome)) eq.modulos.push({ nome, efeito: "Módulo personalizado", personalizado: true });
      }); return;
    }
    case "rolar-dano-equip": {
      if (!t?.ficha) return;
      const eq = t.ficha.equipamentos.find((x) => x.id === b.dataset.id);
      if (!eq?.dadoDano) return;
      const rolagem = await rolarDados([eq.dadoDano], 0, t.ficha.nome);
      const r = resultadoDanoComBruto(eq.dadoDano, false, rolagem.dados[0]);
      await anunciar(
        `${t.ficha.nome} · dano de ${eq.nome} d${r.faces}: ${r.bruto}${r.pisoAplicado ? ` → ${r.final} (Piso de Dano)` : ` = ${r.final}`}`,
        "dano",
        {
          titulo: `${t.ficha.nome} · dano de ${eq.nome}`, total: r.final,
          detalhe: `d${r.faces}: ${r.bruto}${r.pisoAplicado ? ` → ${r.final} (Piso de Dano)` : ""}`,
          grau: "dano", via: rolagem.via,
        },
      );
      return;
    }
    case "rolar-bloqueio-equip": {
      if (!t?.ficha) return;
      const eq = t.ficha.equipamentos.find((x) => x.id === b.dataset.id);
      if (!eq?.dadoBloqueio) return;
      const rolagem = await rolarDados([eq.dadoBloqueio], 0, t.ficha.nome);
      await anunciar(
        `${t.ficha.nome} · bloqueio de ${eq.nome} d${eq.dadoBloqueio}: ${rolagem.dados[0]} (dano sofrido = máx(1, dano − bloqueio))`,
        "rolagem",
        {
          titulo: `${t.ficha.nome} · bloqueio de ${eq.nome}`, total: rolagem.dados[0],
          detalhe: `d${eq.dadoBloqueio} · dano sofrido = máx(1, dano − bloqueio)`,
          grau: "neutro", via: rolagem.via,
        },
      );
      return;
    }
    case "rolar-riqueza": {
      if (!t?.ficha) return;
      const f = t.ficha;
      const rolagem = await rolarDados([f.dadoRiqueza], 0, f.nome);
      const r = rolagem.dados[0];
      const det = deteriorarRiqueza(f.dadoRiqueza, r);
      let texto = `${f.nome} · Dado de Riqueza d${f.dadoRiqueza}: ${r}`;
      if (r === 1) {
        texto += det.esgotou ? (f.riqueza <= 1 ? " — recursos esgotados!" : " — perde 1 Nível de Riqueza!") : ` — dado deteriora para d${det.dado}`;
        await salvarFichaAtual((x) => { x.dadoRiqueza = det.dado; if (det.esgotou && x.riqueza > 1) x.riqueza -= 1; });
      }
      await anunciar(texto, "rolagem", {
        titulo: `${f.nome} · Dado de Riqueza`, total: r,
        detalhe: `d${f.dadoRiqueza}${r === 1 ? " — deteriora!" : ""}`,
        grau: r === 1 ? "falha" : "neutro", via: rolagem.via,
      });
      return;
    }
    case "iniciar-combate":
      await salvarCombate("iniciar o combate", (c) => { c.ativo = true; c.rodada = 1; c.combatentes.forEach((x) => (x.agiu = false)); });
      await anunciar(`Combate iniciado — Rodada 1, iniciativa: ${combate.iniciativa === "aliados" ? "Aliados" : "Ameaças"}`, "sistema"); return;
    case "encerrar-combate":
      await salvarCombate("encerrar o combate", (c) => { c.ativo = false; c.agindoId = null; c.alvosIds = []; c.pendente = null; c.auraMovimentoId = null; });
      await anunciar("Combate encerrado pelo mestre.", "sistema");
      return;
    case "aba": abaAtual = b.dataset.valor as typeof abaAtual; render(); return;
    case "toggle-condicao": {
      if (!ehGM) return;
      const tok = tokens.find((x) => x.id === b.dataset.id); if (!tok?.ficha) return;
      const cond = b.dataset.condicao!;
      await estado.atualizarFicha(tok.id, "alterar condição", (f) => {
        // Sangrando repetido = marcas: ligar põe 1 marca, desligar tira todas.
        f.condicoes = f.condicoes.includes(cond)
          ? f.condicoes.filter((x) => x !== cond)
          : [...f.condicoes, cond];
      });
      await recarregar(); return;
    }
    // ----- menu contextual do token -----
    case "menu-cat": menuCategoria = b.dataset.valor!; render(); return;
    case "menu-voltar": menuCategoria = null; render(); return;
    case "menu-cancelar": {
      menuCategoria = null; movendo = false;
      combate = await estado.devolverVez();
      if (OBR.isAvailable) {
        await OBR.player.deselect().catch(() => undefined);
        await fecharMenuToken();
      }
      render(); return;
    }
    case "menu-mover": {
      if (!menuTokenId) return;
      movendo = true;
      await salvarCombate("mostrar a aura de movimento", (c) => (c.auraMovimentoId = menuTokenId));
      render(); return;
    }
    case "menu-cancelar-movimento":
      movendo = false;
      await salvarCombate("esconder a aura de movimento", (c) => (c.auraMovimentoId = null));
      render(); return;
    case "menu-encerrar-movimento": {
      if (!menuTokenId) return;
      const tok = tokens.find((x) => x.id === menuTokenId); if (!tok?.ficha) return;
      movendo = false;
      await salvarCombate("encerrar o movimento", (c) => (c.auraMovimentoId = null));
      let gasto: ReturnType<typeof gastarMovimento> = null;
      const f = await estado.atualizarFicha(menuTokenId, "cobrar o movimento", (ficha) => {
        gasto = gastarMovimento(ficha.pa, ficha.par);
        if (gasto) { ficha.pa = gasto.pa; ficha.par = gasto.par; }
      });
      if (!gasto) { aviso = "Sem PA/PAr para mover."; render(); return; }
      await anunciar(`${f.nome} se move (gasta 1 ${(gasto as { gasto: string }).gasto}).`);
      await recarregar();
      await talvezEncerrarPorPa(menuTokenId);
      return;
    }
    case "menu-encerrar-turno":
      if (menuTokenId) await encerrarTurnoCompleto(menuTokenId);
      return;
    case "menu-atacar": {
      if (!menuTokenId) return;
      const tok = tokens.find((x) => x.id === menuTokenId); if (!tok?.ficha) return;
      const arma = tok.ficha.equipamentos.find((e) => e.id === b.dataset.id && e.kind === "arma");
      if (!arma) { aviso = "Arma não encontrada na ficha."; render(); return; }
      await atacarComArma(arma);
      return;
    }
    case "menu-atacar-geral": {
      // Botão "Atacar": atalho para a arma no alcance. Nunca cai na ação
      // genérica que gastava PA sem mira (causa raiz v0.4.1).
      if (!menuTokenId) return;
      const tok = tokens.find((x) => x.id === menuTokenId); if (!tok?.ficha) return;
      const c = combatenteDoMenu(); if (!c) return;
      const diag = diagnosticarAtaque(
        tok.ficha, posicaoDoToken(tok) ?? { x: 0, y: 0 }, posicoesOponentes(c.grupo), grade,
      );
      const escolha = armaDoBotaoGenerico(diag);
      if ("erro" in escolha) { aviso = escolha.erro; render(); return; }
      await atacarComArma(escolha.arma);
      return;
    }
    case "equipar-arma-menu": {
      if (!menuTokenId) return;
      await estado.atualizarFicha(menuTokenId, "equipar a arma", (f) => {
        const arma = f.equipamentos.find((e) => e.id === b.dataset.id);
        if (arma) arma.equipado = true;
      });
      aviso = "";
      await recarregar();
      return;
    }
    case "mira-escolher-alvo": {
      // Plano B da mira: alvo escolhido no menu, mesma transição do clique
      // no mapa — pendente vira reação, ◎ aparece, menu de reação abre.
      const alvoId = b.dataset.id!;
      let erro: string | null = null;
      await salvarCombate("escolher o alvo da ação", (c) => {
        const r = escolherAlvoPendente(c, alvoId, posicoesCombatentes(), grade);
        erro = r.erro;
        if (!r.erro) Object.assign(c, r.estado);
      });
      if (erro) { aviso = erro; render(); return; }
      aviso = "";
      // Mesma página viva: combate já veio fresco do salvarCombate e a
      // tela de reação renderiza dele — sem recarregar o iframe.
      tokens = await estado.listarTokens().catch(() => tokens);
      mostrarTela({ reacao: alvoId });
      return;
    }
    case "mira-cancelar":
      await cancelarPendente(false); return;
    case "reacao-cancelar":
      await cancelarPendente(true); return;
    case "reacao-recarregar":
      aviso = "";
      await sincronizarReacao();
      return;
    case "reacao-fechar":
      // Fecha os dois popovers (menu e reação); fora do Owlbear, volta ao painel.
      if (OBR.isAvailable) await fecharMenuToken();
      else { reacaoTokenId = null; carregandoReacao = false; render(); }
      return;
    case "reacao-escolher":
      await resolverPendente(b.dataset.defesa as Defesa, b.dataset.id); return;
    case "critico-escolher": {
      const p = combate.pendente;
      if (p) await resolverPendente(p.defesa ?? "esquiva", p.talentoReacaoId, b.dataset.valor as "impacto" | "abertura");
      return;
    }
    case "menu-acao": {
      if (!menuTokenId) return;
      const tok = tokens.find((x) => x.id === menuTokenId); if (!tok?.ficha) return;
      const nomeAcao = b.dataset.nome!;
      // Defesa em profundidade: Atacar jamais é ação genérica, mesmo se um
      // botão antigo/cacheado mandar menu-acao — vira mira com a arma.
      if (nomeAcao === "Atacar") {
        const c = combatenteDoMenu(); if (!c) return;
        const diag = diagnosticarAtaque(
          tok.ficha, posicaoDoToken(tok) ?? { x: 0, y: 0 }, posicoesOponentes(c.grupo), grade,
        );
        const escolha = armaDoBotaoGenerico(diag);
        if ("erro" in escolha) { aviso = escolha.erro; render(); return; }
        await atacarComArma(escolha.arma);
        return;
      }
      const cfg = ACOES.find((a) => a.nome === nomeAcao); if (!cfg) return;
      const f = structuredClone(tok.ficha);
      // custo: complexa 2 PA (ou 1 PA + 1 PAr); ação 1 PA; reação 1 PAr ou 1 PA
      let custoPa = 0, custoPar = 0;
      if (cfg.tipo === "complexa") { if (f.pa >= 2) custoPa = 2; else { custoPa = 1; custoPar = 1; } }
      else if (cfg.tipo === "reacao") { if (f.par >= 1) custoPar = 1; else custoPa = 1; }
      else custoPa = 1;
      if (f.pa < custoPa || f.par < custoPar) { aviso = `Sem PA/PAr para ${nomeAcao}.`; render(); return; }
      await estado.atualizarFicha(menuTokenId, `cobrar ${nomeAcao}`, (ficha) => {
        ficha.pa = Math.max(0, ficha.pa - custoPa);
        ficha.par = Math.max(0, ficha.par - custoPar);
      });
      let texto = `${f.nome} usa ${nomeAcao} (${[custoPa ? `${custoPa} PA` : "", custoPar ? `${custoPar} PAr` : ""].filter(Boolean).join(" + ")})`;
      let resumo: ResumoRolagem | undefined;
      if (cfg.teste) {
        const atr = (cfg.teste.split(" ")[0] as Atributo);
        if (ATRIBUTOS.includes(atr)) {
          const c = combatenteDoMenu();
          const repetiu = (c?.repetidas ?? []).includes(nomeAcao);
          const degrau = repetiu ? -1 : 0;
          const { dados: faces } = dadosDoDegrau(degrau);
          const rolagem = await rolarDados(faces, modificador(f.atributos[atr]), f.nome);
          const r = resultadoTesteComDados(degrau, f.atributos[atr], cdTeste, rolagem.dados);
          const falhou = r.grau === "falha" || r.grau === "falha-critica";
          await marcarResultadoTeste(menuTokenId, nomeAcao, falhou);
          texto += `: ${atr} [${r.dados.join(", ")}] ${fmtMod(r.modificador)} = ${r.total} vs CD ${r.cd} — ${ROTULO_GRAU[r.grau]}`;
          resumo = resumoDeTeste(`${f.nome} · ${nomeAcao} (${atr})`, r, rolagem.via);
        }
      }
      await anunciar(texto, "rolagem", resumo);
      menuCategoria = null;
      await recarregar();
      if (cfg.tipo !== "reacao") await talvezEncerrarPorPa(menuTokenId);
      return;
    }
    case "menu-talento": {
      if (!menuTokenId) return;
      const tok = tokens.find((x) => x.id === menuTokenId); if (!tok?.ficha) return;
      const tal = tok.ficha.talentos.find((x) => x.id === b.dataset.id); if (!tal) return;
      let extra = 0;
      if (tal.escalavel) {
        const teto = Math.max(0, REGRAS.tetoPmTalento - tal.custoPm);
        const resp = window.prompt(`Talento escalável (+*): quantos PM extras? (0 a ${teto})`, "0");
        if (resp === null) return;
        extra = Math.max(0, Math.min(teto, Math.trunc(Number(resp) || 0)));
      }
      const custoPm = tal.custoPm + extra;
      const f = tok.ficha;
      if (f.pm.atual < custoPm || f.pa < tal.custoPa || f.par < tal.custoPar) {
        aviso = `Saldo insuficiente para ${tal.nome}.`; render(); return;
      }
      const areaRaioQ = raioAreaQuadrados(tal.alcance);
      if (tal.teste || areaRaioQ > 0) {
        await iniciarMira({
          tipo: "talento", atacanteId: menuTokenId, rotulo: tal.nome,
          atributo: tal.teste || "INT", dadoDano: dadoDanoDoTalento(tal),
          areaRaioQ, degrauBase: 0, custoPm, talentoId: tal.id,
        });
        return;
      }
      await estado.atualizarFicha(menuTokenId, `cobrar ${tal.nome}`, (ficha) => {
        ficha.pm.atual = Math.max(0, ficha.pm.atual - custoPm);
        ficha.pa = Math.max(0, ficha.pa - tal.custoPa);
        ficha.par = Math.max(0, ficha.par - tal.custoPar);
      });
      await anunciar(`${f.nome} usa ${tal.nome} (${custoPm} PM${extra ? `, +${extra} escalado` : ""}${tal.custoPa ? ` · ${tal.custoPa} PA` : ""}${tal.custoPar ? ` · ${tal.custoPar} PAr` : ""})`, "talento");
      menuCategoria = null;
      await recarregar();
      await talvezEncerrarPorPa(menuTokenId);
      return;
    }
    case "nova-rodada":
      await salvarCombate("virar a rodada", (c) => { c.rodada += 1; c.combatentes.forEach((x) => (x.agiu = false)); });
      await anunciar(`Rodada ${combate.rodada} — iniciativa: ${combate.iniciativa === "aliados" ? "Aliados" : "Ameaças"}`, "sistema"); return;
    case "passar-iniciativa":
      await salvarCombate("passar a iniciativa", (c) => (c.iniciativa = c.iniciativa === "aliados" ? "ameacas" : "aliados"));
      await anunciar(`Iniciativa passada para ${rotuloGrupo(combate.iniciativa)} (Rodada ${combate.rodada}).`, "sistema"); return;
    case "add-combatente": {
      const tok = tokens.find((x) => x.id === b.dataset.id); if (!tok?.ficha) return;
      const novo: Combatente = { tokenId: tok.id, nome: tok.ficha.nome, grupo: b.dataset.grupo as Grupo, agiu: false, chefe: b.dataset.chefe === "1" || tok.ficha.categoria === "chefe" || undefined };
      await salvarCombate("adicionar combatente", (c) => c.combatentes.push(novo)); return;
    }
    case "remover-combatente":
      await salvarCombate("remover combatente", (c) => (c.combatentes = c.combatentes.filter((x) => x.tokenId !== b.dataset.id))); return;
    case "abrir-menu-token": {
      const id = b.dataset.id!;
      combate = await estado.marcarAgindo(id);
      render();
      if (OBR.isAvailable && !(await abrirMenuToken(id, { menu: id }))) {
        aviso = "O menu do token não abriu; tente Agir no botão direito.";
        render();
      }
      return;
    }
    case "abrir-reacao": {
      const id = b.dataset.id!;
      if (OBR.isAvailable && !(await abrirMenuToken(id, { reacao: id }))) {
        aviso = "O menu de reação não abriu; tente Agir no botão direito do alvo.";
        render();
      }
      return;
    }
    case "destravar-pendente": {
      if (!ehGM || !combate.pendente) return;
      const rotulo = combate.pendente.rotulo;
      combate = await estado.limparPendente("destravar a ação pendente");
      await anunciar(`O mestre destravou a ação pendente (${rotulo}).`, "sistema");
      render(); return;
    }
    case "turno": {
      const falhou = b.dataset.falha === "1"; const id = b.dataset.id!;
      const quemAntes = combate.combatentes.find((x) => x.tokenId === id);
      const rodadaAntes = combate.rodada;
      await salvarCombate("concluir o turno pelo painel", (c) => {
        const quem = c.combatentes.find((x) => x.tokenId === id); if (!quem) return;
        quem.agiu = true;
        c.iniciativa = falhou ? (quem.grupo === "aliados" ? "ameacas" : "aliados") : quem.grupo;
        if (c.agindoId === id) c.agindoId = null;
        if (c.combatentes.length && c.combatentes.every((x) => x.agiu)) { c.rodada += 1; c.combatentes.forEach((x) => (x.agiu = false)); }
      });
      if (quemAntes) {
        await anunciar(textoFimTurno(quemAntes.nome, falhou, combate.iniciativa, rodadaAntes, combate.rodada), "sistema");
      }
      return;
    }
    case "folego-combatente": {
      const tok = tokens.find((x) => x.id === b.dataset.id); if (!tok?.ficha) return;
      await estado.atualizarFicha(tok.id, "aplicar o Fôlego de Combate", (f) => {
        const max = paParMaximos(f.tipo, f.categoria);
        Object.assign(f, aplicarFolegoMax(max.pa, max.par, f.divida));
        f.bloqueiosGratisUsados = 0;
      });
      await recarregar(); return;
    }
  }
}

function editandoCampo(): boolean {
  const el = document.activeElement;
  return !!el && ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
}

async function boot() {
  render(); // esqueleto imediato: popover nunca abre cinza em branco
  // Ouvintes primeiro: se a cena ainda não estiver pronta na carga inicial,
  // o onReadyChange (dentro de onTokensChange) recarrega os tokens depois.
  // Na v0.4.0 os ouvintes só registravam após leituras sequenciais que
  // podiam rejeitar — painel vazio e sem retry, mesmo recarregando.
  estado.onCombateChange((c) => {
    combate = c;
    if (reacaoTokenId && diagnosticarReacao(c, reacaoTokenId, tokens).pronta) {
      carregandoReacao = false;
    }
    if (!editandoCampo()) render();
  });
  estado.onChatChange((c) => { chat = c; if (!editandoCampo()) render(); });
  estado.onConfigChange((c) => { config = c; if (!editandoCampo()) render(); });
  estado.onTokensChange(() => void recarregar().catch((e) => console.warn("[Degraus] recarregar tokens falhou", e)));
  // Seleção só sincroniza o painel com o token selecionado no mapa.
  if (OBR.isAvailable && !menuTokenId && !reacaoTokenId) {
    OBR.player.onChange((player) => {
      const sel = player.selection;
      if (sel?.length === 1 && tokens.some((t) => t.id === sel[0]) && selecionadoId !== sel[0]) {
        selecionadoId = sel[0];
        if (!editandoCampo()) render();
      }
    });
  }
  // Carga inicial tolerante a falha parcial: tokens aparecem mesmo se a
  // grade/combate/chat falharem (e vice-versa); falha vira aviso legível.
  const carga = await carregarInicial(estado);
  ehGM = carga.ehGM;
  grade = carga.grade;
  combate = carga.combate;
  chat = carga.chat;
  config = carga.config;
  tokens = carga.tokens;
  if (!selecionadoId && tokens.length) selecionadoId = tokens[0].id;
  if (carga.erros.length) {
    console.warn("[Degraus] carga inicial parcial:", carga.erros);
    aviso = `Parte do painel não carregou (${carga.erros.join("; ")}). Se a cena acabou de abrir, aguarde um instante.`;
  }
  render();
  // Aquece o ready-check do Dice+ (cache) para a primeira rolagem não
  // esperar; presença aparece nos Bastidores. Tela de resultado não checa.
  if (OBR.isAvailable && !ehTelaResultado && !menuTokenId && !reacaoTokenId) {
    void rolador.verificarPresenca().then((presente) => {
      dicePresente = presente;
      if (abaAtual === "bastidores" && !editandoCampo()) render();
    }).catch(() => undefined);
  }
  // Reação aberta de fora: relê o fresco com retry antes de concluir
  // que não há reação (a carga inicial pode ter vindo velha).
  if (reacaoTokenId && !diagnosticarReacao(combate, reacaoTokenId, tokens).pronta) {
    void sincronizarReacao();
  } else {
    carregandoReacao = false;
    if (reacaoTokenId) render();
  }
  // Sangrando cobra PV no início do turno de quem vai agir (uma vez por rodada).
  if (menuTokenId && combate.ativo && combate.agindoId === menuTokenId) {
    const quem = combate.combatentes.find((c) => c.tokenId === menuTokenId);
    const tok = tokens.find((x) => x.id === menuTokenId);
    if (quem && tok?.ficha && marcasSangrando(tok.ficha) > 0 && quem.sangramentoRodada !== combate.rodada) {
      const { ficha, eventos } = aplicarSangramento(tok.ficha);
      await estado.atualizarFicha(menuTokenId, "cobrar o Sangrando", (f) => Object.assign(f, ficha));
      await salvarCombate("marcar o Sangrando cobrado na rodada", (c) => {
        const q = c.combatentes.find((x) => x.tokenId === menuTokenId);
        if (q) q.sangramentoRodada = c.rodada;
      });
      for (const ev of eventos) await anunciar(ev, "condicao");
      await recarregar();
    }
  }
}
async function bootSeguro() {
  try {
    await boot();
  } catch (e) {
    console.error("[Degraus] falha ao abrir o painel", e);
    aviso = `Falha ao abrir o painel: ${descreverErro(e)}`;
    render();
  }
}
if (OBR.isAvailable) OBR.onReady(() => void bootSeguro());
else void bootSeguro();

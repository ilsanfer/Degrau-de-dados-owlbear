import OBR from "@owlbear-rodeo/sdk";
import "./style.css";
import {
  ROTULO_GRAU,
  aplicarFolego,
  dadosDoDegrau,
  deteriorarRiqueza,
  modificador,
  rolarDado,
  rolarDano,
  rolarTeste,
} from "./logic";
import {
  ATRIBUTOS,
  CONDICOES,
  DADO_BLOQUEIO,
  Atributo,
  Combatente,
  EstadoCombate,
  Ficha,
  Grupo,
  combatePadrao,
  fichaInvocado,
  fichaPadrao,
} from "./model";
import { MensagemRolagem, Store, TokenInfo, criarStore } from "./store";

// v0.2 — ficha única estilo VTT: clicável + editável no mesmo lugar.
// Modelo de dados, metadata keys, broadcast e regras inalterados.

const params = new URLSearchParams(location.search);
const store: Store = criarStore();

let tokens: TokenInfo[] = [];
let selecionadoId: string | null = params.get("token");
let combate: EstadoCombate = combatePadrao();
let log: MensagemRolagem[] = [];

// estado de UI
let atrAberto: Atributo | null = null;
const degraus: Record<Atributo, number> = { FOR: 0, DES: 0, INT: 0, VON: 0 };
let cdTeste = 10;
let ultimoResultado: { atr: Atributo; texto: string; grau: string } | null = null;
let talentoAberto: number | null = null;
let editandoTalentos = false;
let referenciaAberta = false;
let aviso = "";
let danoFaces = 6;
let danoArea = false;

const app = document.getElementById("app")!;

const ICO_DADO = `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/></svg>`;
const ICO_LIVRO = `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 4.5v15z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>`;
const ICO_ESPADAS = `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4l11 11M20 4L9 15M4 4v4M4 4h4M20 4v4M20 4h-4M14 14l4 4M10 14l-4 4"/></svg>`;

function esc(s: unknown): string {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function selecionado(): TokenInfo | null {
  return tokens.find((t) => t.id === selecionadoId) ?? tokens[0] ?? null;
}

function fmtMod(m: number): string {
  return m >= 0 ? `+${m}` : `${m}`;
}

async function recarregar() {
  tokens = await store.listarTokens().catch(() => []);
  if (!selecionadoId && tokens.length) selecionadoId = tokens[0].id;
  render();
}

async function salvarFichaAtual(mut: (f: Ficha) => void) {
  const t = selecionado();
  if (!t?.ficha) return;
  const f = structuredClone(t.ficha);
  mut(f);
  t.ficha = f;
  await store.salvarFicha(t.id, f);
  render();
}

function registrarLog(texto: string, autor?: string) {
  log.unshift({ id: `${Date.now()}-${Math.random()}`, texto, autor, quando: Date.now() });
  log = log.slice(0, 30);
}

async function anunciar(texto: string) {
  registrarLog(texto, store.demo ? "demo" : undefined);
  await store.anunciarRolagem(texto).catch(() => undefined);
  render();
}

// ---------------- Talentos: custo embutido no texto ----------------

function custoTalento(texto: string): { pm: number; pa: number; par: number } {
  const pm = texto.match(/(\d+)\s*PM\b/i);
  const par = texto.match(/(\d+)\s*PAr\b/);
  const pa = texto.match(/(\d+)\s*PA(?!r)\b/);
  return {
    pm: pm ? Number(pm[1]) : 0,
    pa: pa ? Number(pa[1]) : 0,
    par: par ? Number(par[1]) : 0,
  };
}

function nomeTalento(texto: string): string {
  const corte = texto.split(/\s+[—–-]\s+/)[0];
  return corte.replace(/\s*\([^)]*\)\s*$/, "").trim() || texto;
}

function rotuloCusto(texto: string): string {
  const c = custoTalento(texto);
  const partes: string[] = [];
  if (c.pm) partes.push(`${c.pm} PM`);
  if (c.pa) partes.push(`${c.pa} PA`);
  if (c.par) partes.push(`${c.par} PAr`);
  return partes.length ? partes.join(" · ") : /passiv/i.test(texto) ? "passivo" : "sem custo";
}

// ---------------- Render ----------------

function render() {
  const t = selecionado();
  app.innerHTML = `
    <header>
      <div class="topo-linha">
        <div>
          <div class="titulo">Degraus de Dados</div>
          <div class="sub">Beta v1.6 ${store.demo ? "· <b>modo demo</b> (fora do Owlbear, dados locais)" : "· Owlbear Rodeo"}</div>
        </div>
        <button class="botao-icone" data-acao="abrir-referencia" title="Referência rápida v1.6">${ICO_LIVRO}<span>Referência</span></button>
      </div>
      <label class="campo">Personagem
        <select id="sel-token">
          ${tokens.map((x) => `<option value="${esc(x.id)}" ${t?.id === x.id ? "selected" : ""}>${esc(x.ficha?.nome ?? x.nome)}${x.ficha ? "" : " (sem ficha)"}</option>`).join("")}
        </select>
      </label>
    </header>
    <main>
      ${t?.ficha ? viewFicha(t) : semFicha(t)}
      ${viewCombate(t)}
    </main>
    ${referenciaAberta ? viewReferencia() : ""}`;
  bind();
}

function semFicha(t: TokenInfo | null): string {
  if (!t)
    return `<p class="vazio">Nenhum token na camada <b>CHARACTER</b> da cena. Arraste um token para o mapa e ele aparece aqui.</p>`;
  return `<section class="cartao">
    <p><b>${esc(t.nome)}</b> ainda não tem ficha Degraus de Dados.</p>
    <div class="linha">
      <button class="primario" data-acao="criar-ficha">Criar ficha (N1 padrão)</button>
      <button data-acao="criar-invocado">Preset: O Invocado</button>
    </div>
  </section>`;
}

function barra(rotulo: string, campo: string, atual: number, max: number, classe: string, maxEditavel?: string): string {
  const pct = max > 0 ? Math.max(0, Math.min(100, (atual / max) * 100)) : 0;
  return `<div class="recurso">
    <span class="recurso-rotulo">${rotulo}</span>
    <button class="mini" data-acao="res" data-campo="${campo}" data-delta="-1" title="−1">−</button>
    <div class="barra ${classe}"><div class="barra-fill" style="width:${pct}%"></div>
      <span class="barra-texto">${atual}/${max}</span></div>
    <button class="mini" data-acao="res" data-campo="${campo}" data-delta="1" title="+1">+</button>
    ${maxEditavel ? `<input class="max-input" type="number" data-campo="${maxEditavel}" value="${max}" min="0" max="999" title="Máximo">` : ""}
  </div>`;
}

function viewFicha(t: TokenInfo): string {
  const f = t.ficha!;
  const num = (campo: string, valor: number, min: number, max: number) =>
    `<input type="number" data-campo="${campo}" value="${valor}" min="${min}" max="${max}">`;
  const txt = (campo: string, valor: string, ph = "") =>
    `<input type="text" data-campo="${campo}" value="${esc(valor)}" placeholder="${ph}">`;
  return `
  <section class="cartao identidade">
    <input class="nome-personagem" type="text" data-campo="nome" value="${esc(f.nome)}" placeholder="Nome do personagem">
    <div class="grade3">
      <label class="campo">Ancestralidade ${txt("ancestralidade", f.ancestralidade)}</label>
      <label class="campo">Origem ${txt("origem", f.origem)}</label>
      <label class="campo">Profissão ${txt("profissao", f.profissao)}</label>
    </div>
    <div class="grade3">
      <label class="campo">Nível ${num("nivel", f.nivel, 1, 12)}</label>
      <label class="campo">XP ${num("xp", f.xp, 0, 10)}</label>
      <label class="campo">Riqueza ${num("riqueza", f.riqueza, 1, 5)}</label>
    </div>
  </section>

  <section class="cartao">
    ${barra("PV", "pv.atual", f.pv.atual, f.pv.max, "pv", "pv.max")}
    ${barra("PM", "pm.atual", f.pm.atual, f.pm.max, "pm", "pm.max")}
    ${barra("PA", "pa", f.pa, 2, "pa")}
    ${barra("PAr", "par", f.par, 1, "par")}
    ${barra("Dívida", "divida", f.divida, 3, "divida")}
    ${barra("Cicatrizes", "cicatrizes", f.cicatrizes, 3, "cicatriz")}
    ${barra("Sangrando", "sangrando", f.sangrando, 10, "sangue")}
    <button class="largo" data-acao="folego">Fôlego de Combate (restaurar PA/PAr − Dívida)</button>
  </section>

  <section class="cartao">
    <h3>Atributos <span class="nota">— clique para rolar</span></h3>
    <div class="atributos-grade">
      ${ATRIBUTOS.map((a) => cartaoAtributo(f, a)).join("")}
    </div>
    ${atrAberto ? painelRolagem(f, atrAberto) : ""}
  </section>

  <section class="cartao">
    <div class="secao-topo"><h3>Talentos</h3>
      <button class="mini-texto" data-acao="editar-talentos">${editandoTalentos ? "Concluir edição" : "Editar"}</button></div>
    ${aviso ? `<p class="aviso">${esc(aviso)}</p>` : ""}
    ${editandoTalentos ? listaEditavel("talentos", f.talentos, "Novo talento (custo PM/PA/PAr, gatilho, efeito…)") : listaTalentos(f)}
  </section>

  <section class="cartao">
    <h3>Defesa &amp; condições</h3>
    <div class="grade2">
      <label class="campo">Armadura
        <select data-campo="armadura">
          <option value="nenhuma" ${f.armadura === "nenhuma" ? "selected" : ""}>Nenhuma (esquiva livre)</option>
          <option value="leve" ${f.armadura === "leve" ? "selected" : ""}>Leve (bloqueio d6, esquiva livre)</option>
          <option value="pesada" ${f.armadura === "pesada" ? "selected" : ""}>Pesada (bloqueio d10, FOR 12+)</option>
        </select></label>
      <label class="campo">Escudo
        <select data-campo="escudo">
          <option value="nenhum" ${f.escudo === "nenhum" ? "selected" : ""}>Nenhum</option>
          <option value="leve" ${f.escudo === "leve" ? "selected" : ""}>Leve (1 bloqueio grátis/turno)</option>
          <option value="pesado" ${f.escudo === "pesado" ? "selected" : ""}>Pesado (2 bloqueios grátis/turno)</option>
        </select></label>
    </div>
    <p class="nota">CD de Esquiva = DES (${f.atributos.DES})${f.armadura === "pesada" ? " · esquiva ativa custa 1 PAr/PA" : " · esquiva livre"}.</p>
    <div class="selos">
      ${CONDICOES.map(
        (c) => `<button class="selo ${f.condicoes.includes(c) ? "ligado" : ""}" data-acao="condicao" data-condicao="${esc(c)}">${esc(c)}</button>`,
      ).join("")}
    </div>
  </section>

  <section class="cartao">
    <h3>Rolagens rápidas</h3>
    <div class="linha">
      <span class="rotulo-rapido">Dano</span>
      <select id="dano-faces" class="curto">${[4, 6, 8, 10, 12].map((d) => `<option value="${d}" ${danoFaces === d ? "selected" : ""}>d${d}</option>`).join("")}</select>
      <label class="check"><input type="checkbox" id="dano-area" ${danoArea ? "checked" : ""}> área (sem Piso)</label>
      <button class="primario" data-acao="rolar-dano">Rolar dano</button>
    </div>
    <div class="linha">
      <button data-acao="rolar-bloqueio" ${DADO_BLOQUEIO[f.armadura] ? "" : "disabled"}>Bloqueio ${DADO_BLOQUEIO[f.armadura] ? `(d${DADO_BLOQUEIO[f.armadura]})` : "(sem armadura)"}</button>
      <span class="rotulo-rapido">Riqueza</span>
      <select data-campo="dadoRiqueza" class="curto">${[8, 6, 4].map((d) => `<option value="${d}" ${f.dadoRiqueza === d ? "selected" : ""}>d${d}</option>`).join("")}</select>
      <button data-acao="rolar-riqueza">Rolar dado de Riqueza</button>
    </div>
    <p class="nota">Piso de Dano (alvo único): resultado abaixo da metade do dado vira a metade. Crítico em ataque: Impacto (maximiza o maior dado) ou Abertura (Exposto).</p>
    ${log.length ? `<h4>Log de rolagens</h4><ul class="log">${log.map((m) => `<li>${m.autor ? `<b>${esc(m.autor)}:</b> ` : ""}${esc(m.texto)}</li>`).join("")}</ul>` : ""}
  </section>

  <section class="cartao">
    <h3>Inventário</h3>
    ${listaEditavel("inventario", f.inventario, "Novo item")}
    <label class="campo">Notas <textarea data-campo="notas" rows="3">${esc(f.notas)}</textarea></label>
  </section>`;
}

function cartaoAtributo(f: Ficha, a: Atributo): string {
  const valor = f.atributos[a];
  const aberto = atrAberto === a;
  return `<div class="atributo ${aberto ? "aberto" : ""}">
    <button class="atributo-rolar" data-acao="abrir-atributo" data-atr="${a}" title="Rolar teste de ${a}">
      <span class="atributo-nome">${a}</span>
      <span class="atributo-mod">${fmtMod(modificador(valor))}</span>
      ${ICO_DADO}
    </button>
    <div class="atributo-rodape">
      <input class="atributo-valor" type="number" data-campo="atributos.${a}" value="${valor}" min="9" max="14" title="Valor do atributo">
      <span class="nota">CD ${valor}</span>
    </div>
  </div>`;
}

function painelRolagem(f: Ficha, a: Atributo): string {
  const d = degraus[a];
  const { rotulo } = dadosDoDegrau(d);
  const rotuloDegrau = d === 0 ? "Base" : d > 0 ? `+${d} Vantagem` : `${d} Desvantagem`;
  const r = ultimoResultado?.atr === a ? ultimoResultado : null;
  return `<div class="painel-rolagem">
    <div class="linha painel-topo">
      <b>Teste de ${a}</b>
      <span class="nota">${f.atributos[a]} (${fmtMod(modificador(f.atributos[a]))}) · CD passiva ${f.atributos[a]}</span>
      <button class="mini" data-acao="fechar-atributo" title="Fechar">✕</button>
    </div>
    <div class="linha">
      <button data-acao="degrau" data-atr="${a}" data-delta="-1" title="Desvantagem">−</button>
      <span class="degrau">${rotuloDegrau} · <b>${rotulo}</b></span>
      <button data-acao="degrau" data-atr="${a}" data-delta="1" title="Vantagem">+</button>
    </div>
    <div class="escada-mini">${[-4, -3, -2, -1, 0, 1, 2, 3, 4]
      .map((x) => `<button class="degrau-ponto ${x === d ? "ativo" : ""}" data-acao="degrau-exato" data-atr="${a}" data-valor="${x}" title="${x === 0 ? "Base" : x > 0 ? `+${x}` : x} · ${dadosDoDegrau(x).rotulo}">${x > 0 ? `+${x}` : x}</button>`)
      .join("")}</div>
    <div class="linha">
      <label class="campo-inline">CD <input type="number" id="cd-teste" value="${cdTeste}" min="1" max="30"></label>
      <button class="primario grande" data-acao="rolar-teste" data-atr="${a}">${ICO_DADO} Rolar ${a} (${rotulo}${fmtMod(modificador(f.atributos[a]))})</button>
    </div>
    ${r ? `<div class="resultado grau-${esc(r.grau)}">${esc(r.texto)}</div>` : ""}
    <p class="nota">Repetir ação com teste no mesmo turno: −1 degrau. Vantagens e desvantagens se anulam (piso 2d4, teto 2d12).</p>
  </div>`;
}

function listaTalentos(f: Ficha): string {
  if (!f.talentos.length) return `<p class="vazio">Nenhum talento. Use “Editar” para adicionar.</p>`;
  return `<div class="talentos">${f.talentos
    .map((texto, idx) => {
      const aberto = talentoAberto === idx;
      const custo = custoTalento(texto);
      const semSaldo = f.pm.atual < custo.pm || f.pa < custo.pa || f.par < custo.par;
      const temCusto = custo.pm + custo.pa + custo.par > 0;
      return `<div class="talento ${aberto ? "aberto" : ""}">
        <button class="talento-topo" data-acao="abrir-talento" data-idx="${idx}">
          <span class="talento-nome">${esc(nomeTalento(texto))}</span>
          <span class="talento-custo">${esc(rotuloCusto(texto))}</span>
        </button>
        ${aberto ? `<div class="talento-detalhe">
          <p>${esc(texto)}</p>
          ${temCusto
            ? `<button class="primario" data-acao="usar-talento" data-idx="${idx}" ${semSaldo ? "disabled" : ""}>Usar (${esc(rotuloCusto(texto))})</button>
               ${semSaldo ? `<span class="nota"> saldo insuficiente (PM ${f.pm.atual} · PA ${f.pa} · PAr ${f.par})</span>` : ""}`
            : `<span class="nota">Talento passivo/sem custo — sempre ativo.</span>`}
        </div>` : ""}
      </div>`;
    })
    .join("")}</div>`;
}

function listaEditavel(campo: string, itens: string[], ph: string): string {
  return `<ul class="lista">
    ${itens.map((i, idx) => `<li><span>${esc(i)}</span><button data-acao="remover-item" data-campo="${campo}" data-idx="${idx}" title="Remover">✕</button></li>`).join("")}
  </ul>
  <div class="linha">
    <input type="text" id="novo-${campo}" placeholder="${ph}">
    <button data-acao="add-item" data-campo="${campo}">Adicionar</button>
  </div>`;
}

// ---------------- Combate (rodapé da ficha única) ----------------

function fichaDe(tokenId: string): Ficha | null {
  return tokens.find((x) => x.id === tokenId)?.ficha ?? null;
}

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
                  <div class="combatente-info"><b>${esc(c.nome)}</b>${c.chefe ? ` <span class="selo-chefe">Chefe</span>` : ""}${c.agiu ? " · já agiu" : ""}
                    ${f ? `<span class="nota">PV ${f.pv.atual}/${f.pv.max} · PM ${f.pm.atual}/${f.pm.max} · PA ${f.pa} · PAr ${f.par} · Dívida ${f.divida}</span>` : ""}</div>
                  <div class="linha compacta">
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
      <span class="nota">${combate.ativo ? `iniciativa: ${combate.iniciativa === "aliados" ? "Aliados" : "Inimigos"}` : "não iniciado"}</span></div>
    <div class="linha">
      ${combate.ativo ? `<button data-acao="encerrar-combate">Encerrar</button>` : `<button class="primario" data-acao="iniciar-combate">Iniciar combate</button>`}
      <button data-acao="nova-rodada" ${combate.ativo ? "" : "disabled"}>Nova rodada</button>
      <button data-acao="passar-iniciativa" ${combate.ativo ? "" : "disabled"}>Passar iniciativa</button>
    </div>
    ${
      atualFora
        ? `<div class="linha"><span>Adicionar <b>${esc(atualFora.ficha!.nome)}</b>:</span>
            <button data-acao="add-combatente" data-id="${esc(atualFora.id)}" data-grupo="aliados">+ Aliados</button>
            <button data-acao="add-combatente" data-id="${esc(atualFora.id)}" data-grupo="inimigos">+ Inimigos</button>
            <button data-acao="add-combatente" data-id="${esc(atualFora.id)}" data-grupo="inimigos" data-chefe="1">+ Chefe</button></div>`
        : ""
    }
    ${
      fora.length
        ? fora
            .map(
              (x) => `<div class="linha compacta"><span>${esc(x.ficha!.nome)}</span>
                <button data-acao="add-combatente" data-id="${esc(x.id)}" data-grupo="aliados">+ Aliados</button>
                <button data-acao="add-combatente" data-id="${esc(x.id)}" data-grupo="inimigos">+ Inimigos</button>
                <button data-acao="add-combatente" data-id="${esc(x.id)}" data-grupo="inimigos" data-chefe="1">+ Chefe</button></div>`,
            )
            .join("")
        : ""
    }
    ${grupoView("aliados", "Aliados")}
    ${grupoView("inimigos", "Inimigos")}
    <p class="nota">Turno sem falhas (ou sem testes): o grupo mantém a iniciativa. Qualquer falha passa ao adversário. Reações não alteram. Chefe age após cada PJ, sem PAr próprio.</p>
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

// ---------------- Ações ----------------

function setPath(obj: Record<string, unknown>, path: string, value: unknown) {
  const parts = path.split(".");
  let cur: Record<string, unknown> = obj;
  for (const p of parts.slice(0, -1)) cur = cur[p] as Record<string, unknown>;
  cur[parts[parts.length - 1]] = value;
}

async function salvarCombate(mut: (c: EstadoCombate) => void) {
  const c = structuredClone(combate);
  mut(c);
  combate = c;
  await store.salvarCombate(c);
  render();
}

function bind() {
  const sel = app.querySelector<HTMLSelectElement>("#sel-token");
  sel?.addEventListener("change", () => {
    selecionadoId = sel.value;
    atrAberto = null;
    talentoAberto = null;
    ultimoResultado = null;
    aviso = "";
    render();
  });

  app.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("[data-campo]").forEach((el) => {
    el.addEventListener("change", async () => {
      const campo = el.dataset.campo!;
      const valor = el.type === "number" || campo === "dadoRiqueza" ? Number(el.value) : el.value;
      await salvarFichaAtual((f) => setPath(f as unknown as Record<string, unknown>, campo, valor));
    });
    // editar valor do atributo não pode disparar a rolagem do cartão
    el.addEventListener("click", (e) => e.stopPropagation());
  });

  const cd = app.querySelector<HTMLInputElement>("#cd-teste");
  cd?.addEventListener("change", () => (cdTeste = Number(cd.value) || 10));
  const df = app.querySelector<HTMLSelectElement>("#dano-faces");
  df?.addEventListener("change", () => (danoFaces = Number(df.value)));
  const da = app.querySelector<HTMLInputElement>("#dano-area");
  da?.addEventListener("change", () => (danoArea = da.checked));

  const overlay = app.querySelector<HTMLElement>("[data-acao-fundo]");
  overlay?.addEventListener("click", (e) => {
    if (e.target === overlay) {
      referenciaAberta = false;
      render();
    }
  });

  app.querySelectorAll<HTMLButtonElement>("[data-acao]").forEach((b) =>
    b.addEventListener("click", () => void acao(b)),
  );
}

async function acao(b: HTMLButtonElement) {
  const tipo = b.dataset.acao!;
  const t = selecionado();

  switch (tipo) {
    case "abrir-referencia":
      referenciaAberta = true;
      render();
      return;
    case "fechar-referencia":
      referenciaAberta = false;
      render();
      return;
    case "criar-ficha":
    case "criar-invocado": {
      if (!t) return;
      const f = tipo === "criar-invocado" ? fichaInvocado() : fichaPadrao(t.nome);
      await store.salvarFicha(t.id, f);
      await recarregar();
      return;
    }
    case "res": {
      const campo = b.dataset.campo!;
      const delta = Number(b.dataset.delta);
      await salvarFichaAtual((f) => {
        const atual = campo.split(".").reduce<unknown>((o, p) => (o as Record<string, unknown>)[p], f) as number;
        setPath(f as unknown as Record<string, unknown>, campo, Math.max(0, atual + delta));
      });
      return;
    }
    case "folego":
      await salvarFichaAtual((f) => Object.assign(f, aplicarFolego(f.divida)));
      return;
    case "condicao": {
      const c = b.dataset.condicao!;
      await salvarFichaAtual((f) => {
        f.condicoes = f.condicoes.includes(c) ? f.condicoes.filter((x) => x !== c) : [...f.condicoes, c];
      });
      return;
    }
    case "abrir-atributo": {
      const atr = b.dataset.atr as Atributo;
      atrAberto = atrAberto === atr ? null : atr;
      render();
      return;
    }
    case "fechar-atributo":
      atrAberto = null;
      render();
      return;
    case "degrau": {
      const atr = b.dataset.atr as Atributo;
      degraus[atr] = Math.max(-4, Math.min(4, degraus[atr] + Number(b.dataset.delta)));
      render();
      return;
    }
    case "degrau-exato": {
      const atr = b.dataset.atr as Atributo;
      degraus[atr] = Math.max(-4, Math.min(4, Number(b.dataset.valor)));
      render();
      return;
    }
    case "rolar-teste": {
      if (!t?.ficha) return;
      const atr = b.dataset.atr as Atributo;
      const r = rolarTeste(degraus[atr], t.ficha.atributos[atr], cdTeste);
      const deg = r.degrau === 0 ? "base" : r.degrau > 0 ? `+${r.degrau} vantagem` : `${r.degrau} desvantagem`;
      const texto = `${t.ficha.nome} · ${atr} (${deg}, ${r.rotuloDados}): [${r.dados.join(", ")}] ${fmtMod(r.modificador)} = ${r.total} vs CD ${r.cd} — ${ROTULO_GRAU[r.grau]}`;
      ultimoResultado = { atr, texto, grau: r.grau };
      await anunciar(texto);
      return;
    }
    case "abrir-talento": {
      const idx = Number(b.dataset.idx);
      talentoAberto = talentoAberto === idx ? null : idx;
      aviso = "";
      render();
      return;
    }
    case "editar-talentos":
      editandoTalentos = !editandoTalentos;
      talentoAberto = null;
      render();
      return;
    case "usar-talento": {
      if (!t?.ficha) return;
      const idx = Number(b.dataset.idx);
      const texto = t.ficha.talentos[idx];
      if (!texto) return;
      const custo = custoTalento(texto);
      const f = t.ficha;
      if (f.pm.atual < custo.pm || f.pa < custo.pa || f.par < custo.par) {
        aviso = `Saldo insuficiente para ${nomeTalento(texto)} (custa ${rotuloCusto(texto)}; PM ${f.pm.atual} · PA ${f.pa} · PAr ${f.par}).`;
        render();
        return;
      }
      aviso = "";
      await salvarFichaAtual((x) => {
        x.pm.atual -= custo.pm;
        x.pa -= custo.pa;
        x.par -= custo.par;
      });
      await anunciar(`${f.nome} usa ${nomeTalento(texto)} (${rotuloCusto(texto)})`);
      return;
    }
    case "add-item": {
      const campo = b.dataset.campo as "talentos" | "inventario";
      const input = app.querySelector<HTMLInputElement>(`#novo-${campo}`);
      const valor = input?.value.trim();
      if (!valor) return;
      await salvarFichaAtual((f) => f[campo].push(valor));
      return;
    }
    case "remover-item": {
      const campo = b.dataset.campo as "talentos" | "inventario";
      const idx = Number(b.dataset.idx);
      await salvarFichaAtual((f) => f[campo].splice(idx, 1));
      return;
    }
    case "rolar-dano": {
      if (!t?.ficha) return;
      const r = rolarDano(danoFaces, danoArea);
      await anunciar(
        `${t.ficha.nome} · dano d${r.faces}${r.area ? " (área)" : ""}: ${r.bruto}${r.pisoAplicado ? ` → ${r.final} (Piso de Dano)` : ` = ${r.final}`}`,
      );
      return;
    }
    case "rolar-bloqueio": {
      if (!t?.ficha) return;
      const faces = DADO_BLOQUEIO[t.ficha.armadura];
      if (!faces) return;
      await anunciar(`${t.ficha.nome} · bloqueio d${faces}: ${rolarDado(faces)} (dano sofrido = máx(1, dano − bloqueio))`);
      return;
    }
    case "rolar-riqueza": {
      if (!t?.ficha) return;
      const f = t.ficha;
      const r = rolarDado(f.dadoRiqueza);
      const det = deteriorarRiqueza(f.dadoRiqueza, r);
      let texto = `${f.nome} · Dado de Riqueza d${f.dadoRiqueza}: ${r}`;
      if (r === 1) {
        texto += det.esgotou
          ? f.riqueza <= 1
            ? " — recursos esgotados!"
            : " — perde 1 Nível de Riqueza!"
          : ` — dado deteriora para d${det.dado}`;
        await salvarFichaAtual((x) => {
          x.dadoRiqueza = det.dado;
          if (det.esgotou && x.riqueza > 1) x.riqueza -= 1;
        });
      }
      await anunciar(texto);
      return;
    }
    case "iniciar-combate":
      await salvarCombate((c) => {
        c.ativo = true;
        c.rodada = 1;
        c.combatentes.forEach((x) => (x.agiu = false));
      });
      return;
    case "encerrar-combate":
      await salvarCombate((c) => (c.ativo = false));
      return;
    case "nova-rodada":
      await salvarCombate((c) => {
        c.rodada += 1;
        c.combatentes.forEach((x) => (x.agiu = false));
      });
      return;
    case "passar-iniciativa":
      await salvarCombate((c) => (c.iniciativa = c.iniciativa === "aliados" ? "inimigos" : "aliados"));
      return;
    case "add-combatente": {
      const tok = tokens.find((x) => x.id === b.dataset.id);
      if (!tok?.ficha) return;
      const novo: Combatente = {
        tokenId: tok.id,
        nome: tok.ficha.nome,
        grupo: b.dataset.grupo as Grupo,
        agiu: false,
        chefe: b.dataset.chefe === "1" || undefined,
      };
      await salvarCombate((c) => c.combatentes.push(novo));
      return;
    }
    case "remover-combatente":
      await salvarCombate((c) => (c.combatentes = c.combatentes.filter((x) => x.tokenId !== b.dataset.id)));
      return;
    case "turno": {
      const falhou = b.dataset.falha === "1";
      const id = b.dataset.id!;
      await salvarCombate((c) => {
        const quem = c.combatentes.find((x) => x.tokenId === id);
        if (!quem) return;
        quem.agiu = true;
        if (falhou) c.iniciativa = quem.grupo === "aliados" ? "inimigos" : "aliados";
        else c.iniciativa = quem.grupo;
        if (c.combatentes.length && c.combatentes.every((x) => x.agiu)) {
          c.rodada += 1;
          c.combatentes.forEach((x) => (x.agiu = false));
        }
      });
      return;
    }
    case "folego-combatente": {
      const tok = tokens.find((x) => x.id === b.dataset.id);
      if (!tok?.ficha) return;
      const f = structuredClone(tok.ficha);
      Object.assign(f, aplicarFolego(f.divida));
      await store.salvarFicha(tok.id, f);
      await recarregar();
      return;
    }
  }
}

function editandoCampo(): boolean {
  const el = document.activeElement;
  return !!el && ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
}

// ---------------- Boot ----------------

async function boot() {
  combate = await store.getCombate().catch(() => combatePadrao());
  store.onCombateChange((c) => {
    combate = c;
    if (!editandoCampo()) render();
  });
  store.onTokensChange(() => void recarregar());
  store.onRolagemRemota((m) => {
    registrarLog(m.texto, m.autor);
    if (!editandoCampo()) render();
  });
  await recarregar();
}

if (OBR.isAvailable) {
  OBR.onReady(() => void boot());
} else {
  void boot();
}

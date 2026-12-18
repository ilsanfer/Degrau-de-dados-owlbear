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

type Aba = "ficha" | "escada" | "combate" | "referencia";

const params = new URLSearchParams(location.search);
const store: Store = criarStore();

let aba: Aba = (params.get("aba") as Aba) || "ficha";
let tokens: TokenInfo[] = [];
let selecionadoId: string | null = params.get("token");
let combate: EstadoCombate = combatePadrao();
let log: MensagemRolagem[] = [];
// estado da aba Escada
const degraus: Record<Atributo, number> = { FOR: 0, DES: 0, INT: 0, VON: 0 };
let cdTeste = 10;
let danoFaces = 6;
let danoArea = false;

const app = document.getElementById("app")!;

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

// ---------------- Render ----------------

function render() {
  const t = selecionado();
  app.innerHTML = `
    <header>
      <div class="titulo">🎲 Degraus de Dados</div>
      <div class="sub">Beta v1.6 ${store.demo ? "· <b>modo demo</b> (fora do Owlbear, dados locais)" : "· Owlbear Rodeo"}</div>
      <nav class="abas">
        ${(["ficha", "escada", "combate", "referencia"] as Aba[])
          .map(
            (a) =>
              `<button data-aba="${a}" class="${aba === a ? "ativa" : ""}">${
                { ficha: "Ficha", escada: "Escada", combate: "Combate", referencia: "Referência" }[a]
              }</button>`,
          )
          .join("")}
      </nav>
      ${
        aba !== "referencia"
          ? `<label class="campo">Personagem
              <select id="sel-token">
                ${tokens.map((x) => `<option value="${esc(x.id)}" ${t?.id === x.id ? "selected" : ""}>${esc(x.ficha?.nome ?? x.nome)}${x.ficha ? "" : " (sem ficha)"}</option>`).join("")}
              </select>
            </label>`
          : ""
      }
    </header>
    <main>
      ${aba === "ficha" ? viewFicha(t) : ""}
      ${aba === "escada" ? viewEscada(t) : ""}
      ${aba === "combate" ? viewCombate() : ""}
      ${aba === "referencia" ? viewReferencia() : ""}
    </main>`;
  bind();
}

function semFicha(t: TokenInfo | null): string {
  if (!t)
    return `<p class="vazio">Nenhum token na camada <b>CHARACTER</b> da cena. Arraste um token para o mapa e ele aparece aqui.</p>`;
  return `<div class="cartao">
    <p><b>${esc(t.nome)}</b> ainda não tem ficha Degraus de Dados.</p>
    <div class="linha">
      <button data-acao="criar-ficha">Criar ficha (N1 padrão)</button>
      <button data-acao="criar-invocado">Preset: O Invocado</button>
    </div>
  </div>`;
}

function recurso(rotulo: string, campo: string, atual: number, max?: number): string {
  return `<div class="recurso">
    <span>${rotulo}</span>
    <button data-acao="res" data-campo="${campo}" data-delta="-1">−</button>
    <b>${atual}${max !== undefined ? `/${max}` : ""}</b>
    <button data-acao="res" data-campo="${campo}" data-delta="1">+</button>
  </div>`;
}

function viewFicha(t: TokenInfo | null): string {
  if (!t?.ficha) return semFicha(t);
  const f = t.ficha;
  const num = (campo: string, valor: number, min: number, max: number) =>
    `<input type="number" data-campo="${campo}" value="${valor}" min="${min}" max="${max}">`;
  const txt = (campo: string, valor: string, ph = "") =>
    `<input type="text" data-campo="${campo}" value="${esc(valor)}" placeholder="${ph}">`;
  return `
  <section class="cartao">
    <label class="campo">Nome ${txt("nome", f.nome)}</label>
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
    <label class="campo">Dado de Riqueza
      <select data-campo="dadoRiqueza">${[8, 6, 4].map((d) => `<option value="${d}" ${f.dadoRiqueza === d ? "selected" : ""}>d${d}</option>`).join("")}</select>
    </label>
  </section>

  <section class="cartao">
    <h3>Atributos</h3>
    <table class="atributos">
      <tr><th></th><th>Valor</th><th>Mod</th><th>CD passiva</th></tr>
      ${ATRIBUTOS.map(
        (a) => `<tr><td><b>${a}</b></td>
          <td>${num(`atributos.${a}`, f.atributos[a], 9, 14)}</td>
          <td>${fmtMod(modificador(f.atributos[a]))}</td>
          <td>${f.atributos[a]}</td></tr>`,
      ).join("")}
    </table>
  </section>

  <section class="cartao">
    <h3>Recursos</h3>
    ${recurso("PV", "pv.atual", f.pv.atual, f.pv.max)}
    ${recurso("PM", "pm.atual", f.pm.atual, f.pm.max)}
    ${recurso("PA", "pa", f.pa, 2)}
    ${recurso("PAr", "par", f.par, 1)}
    ${recurso("Dívida Tática", "divida", f.divida, 3)}
    ${recurso("Cicatrizes", "cicatrizes", f.cicatrizes, 3)}
    ${recurso("Sangrando (marcas)", "sangrando", f.sangrando)}
    <div class="grade2">
      <label class="campo">PV máx ${num("pv.max", f.pv.max, 1, 999)}</label>
      <label class="campo">PM máx ${num("pm.max", f.pm.max, 0, 999)}</label>
    </div>
    <button data-acao="folego">Fôlego de Combate (restaurar PA/PAr − Dívida)</button>
  </section>

  <section class="cartao">
    <h3>Defesa</h3>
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
    <h3>Condições</h3>
    <div class="condicoes">
      ${CONDICOES.map(
        (c) => `<label><input type="checkbox" data-condicao="${esc(c)}" ${f.condicoes.includes(c) ? "checked" : ""}> ${esc(c)}</label>`,
      ).join("")}
    </div>
  </section>

  <section class="cartao">
    <h3>Talentos</h3>
    ${listaEditavel("talentos", f.talentos, "Novo talento (custo PM/PA/PAr, gatilho, efeito…)")}
    <h3>Inventário</h3>
    ${listaEditavel("inventario", f.inventario, "Novo item")}
    <label class="campo">Notas <textarea data-campo="notas" rows="3">${esc(f.notas)}</textarea></label>
  </section>`;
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

function viewEscada(t: TokenInfo | null): string {
  if (!t?.ficha) return semFicha(t);
  const f = t.ficha;
  return `
  <section class="cartao">
    <h3>Teste de atributo — ${esc(f.nome)}</h3>
    <label class="campo">CD do teste <input type="number" id="cd-teste" value="${cdTeste}" min="1" max="30"></label>
    ${ATRIBUTOS.map((a) => {
      const d = degraus[a];
      const { rotulo } = dadosDoDegrau(d);
      return `<div class="teste">
        <b>${a}</b> <span class="nota">${f.atributos[a]} (${fmtMod(modificador(f.atributos[a]))}) · CD passiva ${f.atributos[a]}</span>
        <div class="linha">
          <button data-acao="degrau" data-atr="${a}" data-delta="-1" title="Desvantagem">−</button>
          <span class="degrau">${d === 0 ? "Base" : d > 0 ? `+${d} Vantagem` : `${d} Desvantagem`} · <b>${rotulo}</b></span>
          <button data-acao="degrau" data-atr="${a}" data-delta="1" title="Vantagem">+</button>
          <button class="primario" data-acao="rolar-teste" data-atr="${a}">Rolar ${a}</button>
        </div>
      </div>`;
    }).join("")}
    <p class="nota">Repetir ação com teste no mesmo turno: −1 degrau. Vantagens e desvantagens se anulam (piso 2d4, teto 2d12).</p>
  </section>

  <section class="cartao">
    <h3>Dano / Bloqueio / Riqueza</h3>
    <div class="linha">
      <select id="dano-faces">${[4, 6, 8, 10, 12].map((d) => `<option value="${d}" ${danoFaces === d ? "selected" : ""}>d${d}</option>`).join("")}</select>
      <label><input type="checkbox" id="dano-area" ${danoArea ? "checked" : ""}> em área (sem Piso)</label>
      <button class="primario" data-acao="rolar-dano">Rolar dano</button>
    </div>
    <div class="linha">
      <button data-acao="rolar-bloqueio" ${DADO_BLOQUEIO[f.armadura] ? "" : "disabled"}>Bloqueio ${DADO_BLOQUEIO[f.armadura] ? `(d${DADO_BLOQUEIO[f.armadura]})` : "(sem armadura)"}</button>
      <button data-acao="rolar-riqueza">Dado de Riqueza (d${f.dadoRiqueza})</button>
    </div>
    <p class="nota">Piso de Dano (alvo único): resultado abaixo da metade do dado vira a metade. Crítico em ataque: Impacto (maximiza o maior dado) ou Abertura (Exposto).</p>
  </section>

  <section class="cartao">
    <h3>Log de rolagens</h3>
    ${log.length ? `<ul class="log">${log.map((m) => `<li>${m.autor ? `<b>${esc(m.autor)}:</b> ` : ""}${esc(m.texto)}</li>`).join("")}</ul>` : `<p class="vazio">Nenhuma rolagem ainda nesta sessão.</p>`}
  </section>`;
}

function fichaDe(tokenId: string): Ficha | null {
  return tokens.find((x) => x.id === tokenId)?.ficha ?? null;
}

function viewCombate(): string {
  const comFicha = tokens.filter((t) => t.ficha);
  const grupoView = (g: Grupo, titulo: string) => {
    const membros = combate.combatentes.filter((c) => c.grupo === g);
    return `<section class="cartao ${combate.ativo && combate.iniciativa === g ? "iniciativa" : ""}">
      <h3>${titulo} ${combate.ativo && combate.iniciativa === g ? "⚔ tem a iniciativa" : ""}</h3>
      ${
        membros.length
          ? membros
              .map((c) => {
                const f = fichaDe(c.tokenId);
                return `<div class="combatente ${c.agiu ? "agiu" : ""}">
                  <div><b>${esc(c.nome)}</b>${c.chefe ? " 👑 Chefe" : ""} ${c.agiu ? "· já agiu" : ""}
                    ${f ? `<span class="nota">PV ${f.pv.atual}/${f.pv.max} · PM ${f.pm.atual}/${f.pm.max} · PA ${f.pa} · PAr ${f.par} · Dívida ${f.divida}</span>` : ""}</div>
                  <div class="linha">
                    <button data-acao="turno" data-id="${esc(c.tokenId)}" data-falha="0">Concluir sem falha</button>
                    <button data-acao="turno" data-id="${esc(c.tokenId)}" data-falha="1">Concluir com falha</button>
                    <button data-acao="folego-combatente" data-id="${esc(c.tokenId)}">Fôlego</button>
                    <button data-acao="remover-combatente" data-id="${esc(c.tokenId)}" title="Remover">✕</button>
                  </div>
                </div>`;
              })
              .join("")
          : `<p class="vazio">Nenhum combatente.</p>`
      }
    </section>`;
  };

  const fora = comFicha.filter((t) => !combate.combatentes.some((c) => c.tokenId === t.id));
  return `
  <section class="cartao">
    <h3>Iniciativa dinâmica ${combate.ativo ? `· Rodada ${combate.rodada}` : "(combate não iniciado)"}</h3>
    <div class="linha">
      ${combate.ativo ? `<button data-acao="encerrar-combate">Encerrar combate</button>` : `<button class="primario" data-acao="iniciar-combate">Iniciar combate</button>`}
      <button data-acao="nova-rodada" ${combate.ativo ? "" : "disabled"}>Nova rodada</button>
      <button data-acao="passar-iniciativa" ${combate.ativo ? "" : "disabled"}>Passar iniciativa</button>
    </div>
    <p class="nota">Turno sem falhas (ou sem testes): o grupo mantém a iniciativa e escolhe o próximo aliado que ainda não agiu. Qualquer falha passa a iniciativa ao grupo adversário. Reações não alteram. Chefe: age após cada PJ, 2 PA na 1ª vez da rodada, +1 PA ao fim de cada turno seguinte dele, sem PAr próprio.</p>
    ${
      fora.length
        ? `<h4>Adicionar token com ficha</h4>${fora
            .map(
              (t) => `<div class="linha"><span>${esc(t.ficha!.nome)}</span>
                <button data-acao="add-combatente" data-id="${esc(t.id)}" data-grupo="aliados">+ Aliados</button>
                <button data-acao="add-combatente" data-id="${esc(t.id)}" data-grupo="inimigos">+ Inimigos</button>
                <button data-acao="add-combatente" data-id="${esc(t.id)}" data-grupo="inimigos" data-chefe="1">+ Chefe</button></div>`,
            )
            .join("")}`
        : `<p class="nota">Todos os tokens com ficha já estão no combate${comFicha.length ? "" : " (nenhum token com ficha na cena)"}.</p>`
    }
  </section>
  ${grupoView("aliados", "Aliados")}
  ${grupoView("inimigos", "Inimigos")}`;
}

function viewReferencia(): string {
  return `<section class="cartao referencia">
    <h3>Referência rápida — Beta v1.6</h3>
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
  </section>`;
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
  app.querySelectorAll<HTMLButtonElement>("[data-aba]").forEach((b) =>
    b.addEventListener("click", () => {
      aba = b.dataset.aba as Aba;
      render();
    }),
  );
  const sel = app.querySelector<HTMLSelectElement>("#sel-token");
  sel?.addEventListener("change", () => {
    selecionadoId = sel.value;
    render();
  });

  app.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("[data-campo]").forEach((el) => {
    el.addEventListener("change", async () => {
      const campo = el.dataset.campo!;
      const valor = el.type === "number" || campo === "dadoRiqueza" ? Number(el.value) : el.value;
      await salvarFichaAtual((f) => setPath(f as unknown as Record<string, unknown>, campo, valor));
    });
  });

  app.querySelectorAll<HTMLInputElement>("[data-condicao]").forEach((el) =>
    el.addEventListener("change", async () => {
      const c = el.dataset.condicao!;
      await salvarFichaAtual((f) => {
        f.condicoes = el.checked ? [...new Set([...f.condicoes, c])] : f.condicoes.filter((x) => x !== c);
      });
    }),
  );

  const cd = app.querySelector<HTMLInputElement>("#cd-teste");
  cd?.addEventListener("change", () => (cdTeste = Number(cd.value) || 10));
  const df = app.querySelector<HTMLSelectElement>("#dano-faces");
  df?.addEventListener("change", () => (danoFaces = Number(df.value)));
  const da = app.querySelector<HTMLInputElement>("#dano-area");
  da?.addEventListener("change", () => (danoArea = da.checked));

  app.querySelectorAll<HTMLButtonElement>("[data-acao]").forEach((b) =>
    b.addEventListener("click", () => void acao(b)),
  );
}

async function acao(b: HTMLButtonElement) {
  const tipo = b.dataset.acao!;
  const t = selecionado();

  switch (tipo) {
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
    case "degrau": {
      const atr = b.dataset.atr as Atributo;
      degraus[atr] = Math.max(-4, Math.min(4, degraus[atr] + Number(b.dataset.delta)));
      render();
      return;
    }
    case "rolar-teste": {
      if (!t?.ficha) return;
      const atr = b.dataset.atr as Atributo;
      const r = rolarTeste(degraus[atr], t.ficha.atributos[atr], cdTeste);
      const deg = r.degrau === 0 ? "base" : r.degrau > 0 ? `+${r.degrau} vantagem` : `${r.degrau} desvantagem`;
      await anunciar(
        `${t.ficha.nome} · ${atr} (${deg}, ${r.rotuloDados}): [${r.dados.join(", ")}] ${fmtMod(r.modificador)} = ${r.total} vs CD ${r.cd} — ${ROTULO_GRAU[r.grau]}`,
      );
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

// ---------------- Boot ----------------

async function boot() {
  combate = await store.getCombate().catch(() => combatePadrao());
  store.onCombateChange((c) => {
    combate = c;
    if (aba === "combate") render();
  });
  store.onTokensChange(() => void recarregar());
  store.onRolagemRemota((m) => {
    registrarLog(m.texto, m.autor);
    if (aba === "escada") render();
  });
  await recarregar();
}

if (OBR.isAvailable) {
  OBR.onReady(() => void boot());
} else {
  void boot();
}

import{_ as e,a as t,b as n,c as r,d as i,f as a,g as o,h as ee,i as te,l as s,m as c,n as l,o as u,p as d,r as f,s as p,t as ne,u as m,v as re,y as h}from"./model-XGQ6CSIP.js";var g=class{demo=!1;async listarTokens(){return(await n.scene.items.getItems(e=>e.layer===`CHARACTER`||e.layer===`MOUNT`)).map(e=>({id:e.id,nome:e.name,ficha:i(e.metadata[u],e.name)}))}async salvarFicha(e,t){let r=await n.scene.items.getItems(t=>t.id===e);await n.scene.items.updateItems(r,e=>{for(let n of e)n.metadata[u]=t})}onTokensChange(e){n.scene.items.onChange(()=>e()),n.scene.onReadyChange(()=>e())}async getCombate(){let e=await n.room.getMetadata();return m(e[f])}async salvarCombate(e){await n.room.setMetadata({[f]:e})}onCombateChange(e){n.room.onMetadataChange(t=>e(m(t[f])))}async anunciarRolagem(e){let t=await n.player.getName().catch(()=>void 0),r={id:`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,texto:e,autor:t,quando:Date.now()};await n.broadcast.sendMessage(l,r,{destination:`REMOTE`}),await n.notification.show(e,`INFO`).catch(()=>void 0)}onRolagemRemota(e){n.broadcast.onMessage(l,t=>{let n=t.data;n&&typeof n.texto==`string`&&e(n)})}},_=`degraus-demo-v1`;function v(){let e=s(`Melpomene`);return e.ancestralidade=`Familiar`,e.atributos={FOR:12,DES:11,INT:10,VON:12},e.pv={atual:17,max:17},e.pm={atual:10,max:10},{tokens:[{id:`demo-invocado`,nome:`O Invocado`,ficha:r()},{id:`demo-melpomene`,nome:`Melpomene`,ficha:e},{id:`demo-bandido`,nome:`Bandido (sem ficha)`,ficha:null}],combate:p()}}var ie=class{demo=!0;data;tokenCbs=[];combateCbs=[];constructor(){try{let e=localStorage.getItem(_);this.data=e?JSON.parse(e):v()}catch{this.data=v()}}persist(){try{localStorage.setItem(_,JSON.stringify(this.data))}catch{}}async listarTokens(){return structuredClone(this.data.tokens)}async salvarFicha(e,t){let n=this.data.tokens.find(t=>t.id===e);n&&(n.ficha=structuredClone(t),n.nome=t.nome||n.nome),this.persist(),this.tokenCbs.forEach(e=>e())}onTokensChange(e){this.tokenCbs.push(e)}async getCombate(){return structuredClone(this.data.combate)}async salvarCombate(e){this.data.combate=structuredClone(e),this.persist(),this.combateCbs.forEach(t=>t(structuredClone(e)))}onCombateChange(e){this.combateCbs.push(e)}async anunciarRolagem(e){}onRolagemRemota(e){}},ae=new URLSearchParams(location.search),y=n.isAvailable?new g:new ie,b=[],x=ae.get(`token`),S=p(),C=[],w=null,T={FOR:0,DES:0,INT:0,VON:0},E=10,D=null,O=null,k=!1,A=!1,j=``,M=6,N=!1,P=document.getElementById(`app`),F=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/></svg>`,I=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 4.5v15z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>`,oe=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4l11 11M20 4L9 15M4 4v4M4 4h4M20 4v4M20 4h-4M14 14l4 4M10 14l-4 4"/></svg>`;function L(e){return String(e??``).replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`).replaceAll(`"`,`&quot;`)}function R(){return b.find(e=>e.id===x)??b[0]??null}function z(e){return e>=0?`+${e}`:`${e}`}async function B(){b=await y.listarTokens().catch(()=>[]),!x&&b.length&&(x=b[0].id),q()}async function V(e){let t=R();if(!t?.ficha)return;let n=structuredClone(t.ficha);e(n),t.ficha=n,await y.salvarFicha(t.id,n),q()}function H(e,t){C.unshift({id:`${Date.now()}-${Math.random()}`,texto:e,autor:t,quando:Date.now()}),C=C.slice(0,30)}async function U(e){H(e,y.demo?`demo`:void 0),await y.anunciarRolagem(e).catch(()=>void 0),q()}function W(e){let t=e.match(/(\d+)\s*PM\b/i),n=e.match(/(\d+)\s*PAr\b/),r=e.match(/(\d+)\s*PA(?!r)\b/);return{pm:t?Number(t[1]):0,pa:r?Number(r[1]):0,par:n?Number(n[1]):0}}function G(e){return e.split(/\s+[—–-]\s+/)[0].replace(/\s*\([^)]*\)\s*$/,``).trim()||e}function K(e){let t=W(e),n=[];return t.pm&&n.push(`${t.pm} PM`),t.pa&&n.push(`${t.pa} PA`),t.par&&n.push(`${t.par} PAr`),n.length?n.join(` · `):/passiv/i.test(e)?`passivo`:`sem custo`}function q(){let e=R();P.innerHTML=`
    <header>
      <div class="topo-linha">
        <div>
          <div class="titulo">Degraus de Dados</div>
          <div class="sub">Beta v1.6 ${y.demo?`· <b>modo demo</b> (fora do Owlbear, dados locais)`:`· Owlbear Rodeo`}</div>
        </div>
        <button class="botao-icone" data-acao="abrir-referencia" title="Referência rápida v1.6">${I}<span>Referência</span></button>
      </div>
      <label class="campo">Personagem
        <select id="sel-token">
          ${b.map(t=>`<option value="${L(t.id)}" ${e?.id===t.id?`selected`:``}>${L(t.ficha?.nome??t.nome)}${t.ficha?``:` (sem ficha)`}</option>`).join(``)}
        </select>
      </label>
    </header>
    <main>
      ${e?.ficha?se(e):e?`<section class="cartao">
    <p><b>${L(e.nome)}</b> ainda não tem ficha Degraus de Dados.</p>
    <div class="linha">
      <button class="primario" data-acao="criar-ficha">Criar ficha (N1 padrão)</button>
      <button data-acao="criar-invocado">Preset: O Invocado</button>
    </div>
  </section>`:`<p class="vazio">Nenhum token na camada <b>CHARACTER</b> da cena. Arraste um token para o mapa e ele aparece aqui.</p>`}
      ${ue(e)}
    </main>
    ${A?`<div class="overlay" data-acao-fundo="fechar-referencia">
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
  </div>`:``}`,de()}function J(e,t,n,r,i,a){return`<div class="recurso">
    <span class="recurso-rotulo">${e}</span>
    <button class="mini" data-acao="res" data-campo="${t}" data-delta="-1" title="−1">−</button>
    <div class="barra ${i}"><div class="barra-fill" style="width:${r>0?Math.max(0,Math.min(100,n/r*100)):0}%"></div>
      <span class="barra-texto">${n}/${r}</span></div>
    <button class="mini" data-acao="res" data-campo="${t}" data-delta="1" title="+1">+</button>
    ${a?`<input class="max-input" type="number" data-campo="${a}" value="${r}" min="0" max="999" title="Máximo">`:``}
  </div>`}function se(e){let n=e.ficha,r=(e,t,n,r)=>`<input type="number" data-campo="${e}" value="${t}" min="${n}" max="${r}">`,i=(e,t,n=``)=>`<input type="text" data-campo="${e}" value="${L(t)}" placeholder="${n}">`;return`
  <section class="cartao identidade">
    <input class="nome-personagem" type="text" data-campo="nome" value="${L(n.nome)}" placeholder="Nome do personagem">
    <div class="grade3">
      <label class="campo">Ancestralidade ${i(`ancestralidade`,n.ancestralidade)}</label>
      <label class="campo">Origem ${i(`origem`,n.origem)}</label>
      <label class="campo">Profissão ${i(`profissao`,n.profissao)}</label>
    </div>
    <div class="grade3">
      <label class="campo">Nível ${r(`nivel`,n.nivel,1,12)}</label>
      <label class="campo">XP ${r(`xp`,n.xp,0,10)}</label>
      <label class="campo">Riqueza ${r(`riqueza`,n.riqueza,1,5)}</label>
    </div>
  </section>

  <section class="cartao">
    ${J(`PV`,`pv.atual`,n.pv.atual,n.pv.max,`pv`,`pv.max`)}
    ${J(`PM`,`pm.atual`,n.pm.atual,n.pm.max,`pm`,`pm.max`)}
    ${J(`PA`,`pa`,n.pa,2,`pa`)}
    ${J(`PAr`,`par`,n.par,1,`par`)}
    ${J(`Dívida`,`divida`,n.divida,3,`divida`)}
    ${J(`Cicatrizes`,`cicatrizes`,n.cicatrizes,3,`cicatriz`)}
    ${J(`Sangrando`,`sangrando`,n.sangrando,10,`sangue`)}
    <button class="largo" data-acao="folego">Fôlego de Combate (restaurar PA/PAr − Dívida)</button>
  </section>

  <section class="cartao">
    <h3>Atributos <span class="nota">— clique para rolar</span></h3>
    <div class="atributos-grade">
      ${ne.map(e=>function(e,t){let n=e.atributos[t];return`<div class="atributo ${w===t?`aberto`:``}">
    <button class="atributo-rolar" data-acao="abrir-atributo" data-atr="${t}" title="Rolar teste de ${t}">
      <span class="atributo-nome">${t}</span>
      <span class="atributo-mod">${z(o(n))}</span>
      ${F}
    </button>
    <div class="atributo-rodape">
      <input class="atributo-valor" type="number" data-campo="atributos.${t}" value="${n}" min="9" max="14" title="Valor do atributo">
      <span class="nota">CD ${n}</span>
    </div>
  </div>`}(n,e)).join(``)}
    </div>
    ${w?ce(n,w):``}
  </section>

  <section class="cartao">
    <div class="secao-topo"><h3>Talentos</h3>
      <button class="mini-texto" data-acao="editar-talentos">${k?`Concluir edição`:`Editar`}</button></div>
    ${j?`<p class="aviso">${L(j)}</p>`:``}
    ${k?Y(`talentos`,n.talentos,`Novo talento (custo PM/PA/PAr, gatilho, efeito…)`):le(n)}
  </section>

  <section class="cartao">
    <h3>Defesa &amp; condições</h3>
    <div class="grade2">
      <label class="campo">Armadura
        <select data-campo="armadura">
          <option value="nenhuma" ${n.armadura===`nenhuma`?`selected`:``}>Nenhuma (esquiva livre)</option>
          <option value="leve" ${n.armadura===`leve`?`selected`:``}>Leve (bloqueio d6, esquiva livre)</option>
          <option value="pesada" ${n.armadura===`pesada`?`selected`:``}>Pesada (bloqueio d10, FOR 12+)</option>
        </select></label>
      <label class="campo">Escudo
        <select data-campo="escudo">
          <option value="nenhum" ${n.escudo===`nenhum`?`selected`:``}>Nenhum</option>
          <option value="leve" ${n.escudo===`leve`?`selected`:``}>Leve (1 bloqueio grátis/turno)</option>
          <option value="pesado" ${n.escudo===`pesado`?`selected`:``}>Pesado (2 bloqueios grátis/turno)</option>
        </select></label>
    </div>
    <p class="nota">CD de Esquiva = DES (${n.atributos.DES})${n.armadura===`pesada`?` · esquiva ativa custa 1 PAr/PA`:` · esquiva livre`}.</p>
    <div class="selos">
      ${te.map(e=>`<button class="selo ${n.condicoes.includes(e)?`ligado`:``}" data-acao="condicao" data-condicao="${L(e)}">${L(e)}</button>`).join(``)}
    </div>
  </section>

  <section class="cartao">
    <h3>Rolagens rápidas</h3>
    <div class="linha">
      <span class="rotulo-rapido">Dano</span>
      <select id="dano-faces" class="curto">${[4,6,8,10,12].map(e=>`<option value="${e}" ${M===e?`selected`:``}>d${e}</option>`).join(``)}</select>
      <label class="check"><input type="checkbox" id="dano-area" ${N?`checked`:``}> área (sem Piso)</label>
      <button class="primario" data-acao="rolar-dano">Rolar dano</button>
    </div>
    <div class="linha">
      <button data-acao="rolar-bloqueio" ${t[n.armadura]?``:`disabled`}>Bloqueio ${t[n.armadura]?`(d${t[n.armadura]})`:`(sem armadura)`}</button>
      <span class="rotulo-rapido">Riqueza</span>
      <select data-campo="dadoRiqueza" class="curto">${[8,6,4].map(e=>`<option value="${e}" ${n.dadoRiqueza===e?`selected`:``}>d${e}</option>`).join(``)}</select>
      <button data-acao="rolar-riqueza">Rolar dado de Riqueza</button>
    </div>
    <p class="nota">Piso de Dano (alvo único): resultado abaixo da metade do dado vira a metade. Crítico em ataque: Impacto (maximiza o maior dado) ou Abertura (Exposto).</p>
    ${C.length?`<h4>Log de rolagens</h4><ul class="log">${C.map(e=>`<li>${e.autor?`<b>${L(e.autor)}:</b> `:``}${L(e.texto)}</li>`).join(``)}</ul>`:``}
  </section>

  <section class="cartao">
    <h3>Inventário</h3>
    ${Y(`inventario`,n.inventario,`Novo item`)}
    <label class="campo">Notas <textarea data-campo="notas" rows="3">${L(n.notas)}</textarea></label>
  </section>`}function ce(e,t){let n=T[t],{rotulo:r}=c(n),i=n===0?`Base`:n>0?`+${n} Vantagem`:`${n} Desvantagem`,a=D?.atr===t?D:null;return`<div class="painel-rolagem">
    <div class="linha painel-topo">
      <b>Teste de ${t}</b>
      <span class="nota">${e.atributos[t]} (${z(o(e.atributos[t]))}) · CD passiva ${e.atributos[t]}</span>
      <button class="mini" data-acao="fechar-atributo" title="Fechar">✕</button>
    </div>
    <div class="linha">
      <button data-acao="degrau" data-atr="${t}" data-delta="-1" title="Desvantagem">−</button>
      <span class="degrau">${i} · <b>${r}</b></span>
      <button data-acao="degrau" data-atr="${t}" data-delta="1" title="Vantagem">+</button>
    </div>
    <div class="escada-mini">${[-4,-3,-2,-1,0,1,2,3,4].map(e=>`<button class="degrau-ponto ${e===n?`ativo`:``}" data-acao="degrau-exato" data-atr="${t}" data-valor="${e}" title="${e===0?`Base`:e>0?`+${e}`:e} · ${c(e).rotulo}">${e>0?`+${e}`:e}</button>`).join(``)}</div>
    <div class="linha">
      <label class="campo-inline">CD <input type="number" id="cd-teste" value="${E}" min="1" max="30"></label>
      <button class="primario grande" data-acao="rolar-teste" data-atr="${t}">${F} Rolar ${t} (${r}${z(o(e.atributos[t]))})</button>
    </div>
    ${a?`<div class="resultado grau-${L(a.grau)}">${L(a.texto)}</div>`:``}
    <p class="nota">Repetir ação com teste no mesmo turno: −1 degrau. Vantagens e desvantagens se anulam (piso 2d4, teto 2d12).</p>
  </div>`}function le(e){return e.talentos.length?`<div class="talentos">${e.talentos.map((t,n)=>{let r=O===n,i=W(t),a=e.pm.atual<i.pm||e.pa<i.pa||e.par<i.par,o=i.pm+i.pa+i.par>0;return`<div class="talento ${r?`aberto`:``}">
        <button class="talento-topo" data-acao="abrir-talento" data-idx="${n}">
          <span class="talento-nome">${L(G(t))}</span>
          <span class="talento-custo">${L(K(t))}</span>
        </button>
        ${r?`<div class="talento-detalhe">
          <p>${L(t)}</p>
          ${o?`<button class="primario" data-acao="usar-talento" data-idx="${n}" ${a?`disabled`:``}>Usar (${L(K(t))})</button>
               ${a?`<span class="nota"> saldo insuficiente (PM ${e.pm.atual} · PA ${e.pa} · PAr ${e.par})</span>`:``}`:`<span class="nota">Talento passivo/sem custo — sempre ativo.</span>`}
        </div>`:``}
      </div>`}).join(``)}</div>`:`<p class="vazio">Nenhum talento. Use “Editar” para adicionar.</p>`}function Y(e,t,n){return`<ul class="lista">
    ${t.map((t,n)=>`<li><span>${L(t)}</span><button data-acao="remover-item" data-campo="${e}" data-idx="${n}" title="Remover">✕</button></li>`).join(``)}
  </ul>
  <div class="linha">
    <input type="text" id="novo-${e}" placeholder="${n}">
    <button data-acao="add-item" data-campo="${e}">Adicionar</button>
  </div>`}function ue(e){let t=b.filter(e=>e.ficha),n=(e,t)=>{let n=S.combatentes.filter(t=>t.grupo===e);return`<div class="grupo ${S.ativo&&S.iniciativa===e?`iniciativa`:``}">
      <h4>${t}${S.ativo&&S.iniciativa===e?` · tem a iniciativa`:``}</h4>
      ${n.length?n.map(e=>{let t=function(e){return b.find(t=>t.id===e)?.ficha??null}(e.tokenId);return`<div class="combatente ${e.agiu?`agiu`:``}">
                  <div class="combatente-info"><b>${L(e.nome)}</b>${e.chefe?` <span class="selo-chefe">Chefe</span>`:``}${e.agiu?` · já agiu`:``}
                    ${t?`<span class="nota">PV ${t.pv.atual}/${t.pv.max} · PM ${t.pm.atual}/${t.pm.max} · PA ${t.pa} · PAr ${t.par} · Dívida ${t.divida}</span>`:``}</div>
                  <div class="linha compacta">
                    <button data-acao="turno" data-id="${L(e.tokenId)}" data-falha="0" title="Concluir turno sem falha: grupo mantém a iniciativa">Sem falha</button>
                    <button data-acao="turno" data-id="${L(e.tokenId)}" data-falha="1" title="Concluir turno com falha: iniciativa passa ao adversário">Com falha</button>
                    <button data-acao="folego-combatente" data-id="${L(e.tokenId)}">Fôlego</button>
                    <button class="mini" data-acao="remover-combatente" data-id="${L(e.tokenId)}" title="Remover do combate">✕</button>
                  </div>
                </div>`}).join(``):`<p class="vazio">Nenhum combatente.</p>`}
    </div>`},r=e?.ficha&&!S.combatentes.some(t=>t.tokenId===e.id)?e:null,i=t.filter(e=>e.id!==r?.id&&!S.combatentes.some(t=>t.tokenId===e.id));return`
  <section class="cartao combate">
    <div class="secao-topo"><h3>${oe} Combate ${S.ativo?`· Rodada ${S.rodada}`:``}</h3>
      <span class="nota">${S.ativo?`iniciativa: ${S.iniciativa===`aliados`?`Aliados`:`Inimigos`}`:`não iniciado`}</span></div>
    <div class="linha">
      ${S.ativo?`<button data-acao="encerrar-combate">Encerrar</button>`:`<button class="primario" data-acao="iniciar-combate">Iniciar combate</button>`}
      <button data-acao="nova-rodada" ${S.ativo?``:`disabled`}>Nova rodada</button>
      <button data-acao="passar-iniciativa" ${S.ativo?``:`disabled`}>Passar iniciativa</button>
    </div>
    ${r?`<div class="linha"><span>Adicionar <b>${L(r.ficha.nome)}</b>:</span>
            <button data-acao="add-combatente" data-id="${L(r.id)}" data-grupo="aliados">+ Aliados</button>
            <button data-acao="add-combatente" data-id="${L(r.id)}" data-grupo="inimigos">+ Inimigos</button>
            <button data-acao="add-combatente" data-id="${L(r.id)}" data-grupo="inimigos" data-chefe="1">+ Chefe</button></div>`:``}
    ${i.length?i.map(e=>`<div class="linha compacta"><span>${L(e.ficha.nome)}</span>
                <button data-acao="add-combatente" data-id="${L(e.id)}" data-grupo="aliados">+ Aliados</button>
                <button data-acao="add-combatente" data-id="${L(e.id)}" data-grupo="inimigos">+ Inimigos</button>
                <button data-acao="add-combatente" data-id="${L(e.id)}" data-grupo="inimigos" data-chefe="1">+ Chefe</button></div>`).join(``):``}
    ${n(`aliados`,`Aliados`)}
    ${n(`inimigos`,`Inimigos`)}
    <p class="nota">Turno sem falhas (ou sem testes): o grupo mantém a iniciativa. Qualquer falha passa ao adversário. Reações não alteram. Chefe age após cada PJ, sem PAr próprio.</p>
  </section>`}function X(e,t,n){let r=t.split(`.`),i=e;for(let e of r.slice(0,-1))i=i[e];i[r[r.length-1]]=n}async function Z(e){let t=structuredClone(S);e(t),S=t,await y.salvarCombate(t),q()}function de(){let e=P.querySelector(`#sel-token`);e?.addEventListener(`change`,()=>{x=e.value,D=O=w=null,j=``,q()}),P.querySelectorAll(`[data-campo]`).forEach(e=>{e.addEventListener(`change`,async()=>{let t=e.dataset.campo,n=e.type===`number`||t===`dadoRiqueza`?Number(e.value):e.value;await V(e=>X(e,t,n))}),e.addEventListener(`click`,e=>e.stopPropagation())});let t=P.querySelector(`#cd-teste`);t?.addEventListener(`change`,()=>E=Number(t.value)||10);let n=P.querySelector(`#dano-faces`);n?.addEventListener(`change`,()=>M=Number(n.value));let r=P.querySelector(`#dano-area`);r?.addEventListener(`change`,()=>N=r.checked);let i=P.querySelector(`[data-acao-fundo]`);i?.addEventListener(`click`,e=>{e.target===i&&(A=!1,q())}),P.querySelectorAll(`[data-acao]`).forEach(e=>e.addEventListener(`click`,()=>void et(e)))}async function et(n){let i=n.dataset.acao,o=R();switch(i){case`abrir-referencia`:A=!0,q();return;case`fechar-referencia`:A=!1,q();return;case`criar-ficha`:case`criar-invocado`:{if(!o)return;let e=i===`criar-invocado`?r():s(o.nome);await y.salvarFicha(o.id,e),await B();return}case`res`:{let e=n.dataset.campo,t=Number(n.dataset.delta);await V(n=>{let r=e.split(`.`).reduce((e,t)=>e[t],n);X(n,e,Math.max(0,r+t))});return}case`folego`:await V(e=>Object.assign(e,d(e.divida)));return;case`condicao`:{let e=n.dataset.condicao;await V(t=>{t.condicoes=t.condicoes.includes(e)?t.condicoes.filter(t=>t!==e):[...t.condicoes,e]});return}case`abrir-atributo`:{let e=n.dataset.atr;w=w===e?null:e,q();return}case`fechar-atributo`:w=null,q();return;case`degrau`:{let e=n.dataset.atr;T[e]=Math.max(-4,Math.min(4,T[e]+Number(n.dataset.delta))),q();return}case`degrau-exato`:{let e=n.dataset.atr;T[e]=Math.max(-4,Math.min(4,Number(n.dataset.valor))),q();return}case`rolar-teste`:{if(!o?.ficha)return;let e=n.dataset.atr,t=h(T[e],o.ficha.atributos[e],E),r=t.degrau===0?`base`:t.degrau>0?`+${t.degrau} vantagem`:`${t.degrau} desvantagem`,i=`${o.ficha.nome} · ${e} (${r}, ${t.rotuloDados}): [${t.dados.join(`, `)}] ${z(t.modificador)} = ${t.total} vs CD ${t.cd} — ${a[t.grau]}`;D={atr:e,texto:i,grau:t.grau},await U(i);return}case`abrir-talento`:{let e=Number(n.dataset.idx);O=O===e?null:e,j=``,q();return}case`editar-talentos`:k=!k,O=null,q();return;case`usar-talento`:{if(!o?.ficha)return;let e=Number(n.dataset.idx),t=o.ficha.talentos[e];if(!t)return;let r=W(t),i=o.ficha;if(i.pm.atual<r.pm||i.pa<r.pa||i.par<r.par){j=`Saldo insuficiente para ${G(t)} (custa ${K(t)}; PM ${i.pm.atual} · PA ${i.pa} · PAr ${i.par}).`,q();return}j=``,await V(e=>{e.pm.atual-=r.pm,e.pa-=r.pa,e.par-=r.par}),await U(`${i.nome} usa ${G(t)} (${K(t)})`);return}case`add-item`:{let e=n.dataset.campo,t=P.querySelector(`#novo-${e}`)?.value.trim();if(!t)return;await V(n=>n[e].push(t));return}case`remover-item`:{let e=n.dataset.campo,t=Number(n.dataset.idx);await V(n=>n[e].splice(t,1));return}case`rolar-dano`:{if(!o?.ficha)return;let e=re(M,N);await U(`${o.ficha.nome} · dano d${e.faces}${e.area?` (área)`:``}: ${e.bruto}${e.pisoAplicado?` → ${e.final} (Piso de Dano)`:` = ${e.final}`}`);return}case`rolar-bloqueio`:{if(!o?.ficha)return;let n=t[o.ficha.armadura];if(!n)return;await U(`${o.ficha.nome} · bloqueio d${n}: ${e(n)} (dano sofrido = máx(1, dano − bloqueio))`);return}case`rolar-riqueza`:{if(!o?.ficha)return;let t=o.ficha,n=e(t.dadoRiqueza),r=ee(t.dadoRiqueza,n),i=`${t.nome} · Dado de Riqueza d${t.dadoRiqueza}: ${n}`;n===1&&(i+=r.esgotou?t.riqueza<=1?` — recursos esgotados!`:` — perde 1 Nível de Riqueza!`:` — dado deteriora para d${r.dado}`,await V(e=>{e.dadoRiqueza=r.dado,r.esgotou&&e.riqueza>1&&--e.riqueza})),await U(i);return}case`iniciar-combate`:await Z(e=>{e.ativo=!0,e.rodada=1,e.combatentes.forEach(e=>e.agiu=!1)});return;case`encerrar-combate`:await Z(e=>e.ativo=!1);return;case`nova-rodada`:await Z(e=>{e.rodada+=1,e.combatentes.forEach(e=>e.agiu=!1)});return;case`passar-iniciativa`:await Z(e=>e.iniciativa=e.iniciativa===`aliados`?`inimigos`:`aliados`);return;case`add-combatente`:{let e=b.find(e=>e.id===n.dataset.id);if(!e?.ficha)return;let t={tokenId:e.id,nome:e.ficha.nome,grupo:n.dataset.grupo,agiu:!1,chefe:n.dataset.chefe===`1`||void 0};await Z(e=>e.combatentes.push(t));return}case`remover-combatente`:await Z(e=>e.combatentes=e.combatentes.filter(e=>e.tokenId!==n.dataset.id));return;case`turno`:{let e=n.dataset.falha===`1`,t=n.dataset.id;await Z(n=>{let r=n.combatentes.find(e=>e.tokenId===t);r&&(r.agiu=!0,n.iniciativa=e?r.grupo===`aliados`?`inimigos`:`aliados`:r.grupo,n.combatentes.length&&n.combatentes.every(e=>e.agiu)&&(n.rodada+=1,n.combatentes.forEach(e=>e.agiu=!1)))});return}case`folego-combatente`:{let e=b.find(e=>e.id===n.dataset.id);if(!e?.ficha)return;let t=structuredClone(e.ficha);Object.assign(t,d(t.divida)),await y.salvarFicha(e.id,t),await B()}}}function Q(){let e=document.activeElement;return!!e&&[`INPUT`,`TEXTAREA`,`SELECT`].includes(e.tagName)}async function $(){S=await y.getCombate().catch(()=>p()),y.onCombateChange(e=>{S=e,Q()||q()}),y.onTokensChange(()=>void B()),y.onRolagemRemota(e=>{H(e.texto,e.autor),Q()||q()}),await B()}n.isAvailable?n.onReady(()=>void $()):$();
import{_ as e,a as t,b as n,c as r,d as i,f as ee,g as a,h as o,i as s,l as c,m as l,n as u,o as d,p as f,r as p,s as m,t as h,u as g,v as _,y as v}from"./model-XGQ6CSIP.js";var y=class{demo=!1;async listarTokens(){return(await n.scene.items.getItems(e=>e.layer===`CHARACTER`||e.layer===`MOUNT`)).map(e=>({id:e.id,nome:e.name,ficha:i(e.metadata[d],e.name)}))}async salvarFicha(e,t){let r=await n.scene.items.getItems(t=>t.id===e);await n.scene.items.updateItems(r,e=>{for(let n of e)n.metadata[d]=t})}onTokensChange(e){n.scene.items.onChange(()=>e()),n.scene.onReadyChange(()=>e())}async getCombate(){let e=await n.room.getMetadata();return g(e[p])}async salvarCombate(e){await n.room.setMetadata({[p]:e})}onCombateChange(e){n.room.onMetadataChange(t=>e(g(t[p])))}async anunciarRolagem(e){let t=await n.player.getName().catch(()=>void 0),r={id:`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,texto:e,autor:t,quando:Date.now()};await n.broadcast.sendMessage(u,r,{destination:`REMOTE`}),await n.notification.show(e,`INFO`).catch(()=>void 0)}onRolagemRemota(e){n.broadcast.onMessage(u,t=>{let n=t.data;n&&typeof n.texto==`string`&&e(n)})}},b=`degraus-demo-v1`;function x(){let e=c(`Melpomene`);return e.ancestralidade=`Familiar`,e.atributos={FOR:12,DES:11,INT:10,VON:12},e.pv={atual:17,max:17},e.pm={atual:10,max:10},{tokens:[{id:`demo-invocado`,nome:`O Invocado`,ficha:r()},{id:`demo-melpomene`,nome:`Melpomene`,ficha:e},{id:`demo-bandido`,nome:`Bandido (sem ficha)`,ficha:null}],combate:m()}}var S=class{demo=!0;data;tokenCbs=[];combateCbs=[];constructor(){try{let e=localStorage.getItem(b);this.data=e?JSON.parse(e):x()}catch{this.data=x()}}persist(){try{localStorage.setItem(b,JSON.stringify(this.data))}catch{}}async listarTokens(){return structuredClone(this.data.tokens)}async salvarFicha(e,t){let n=this.data.tokens.find(t=>t.id===e);n&&(n.ficha=structuredClone(t),n.nome=t.nome||n.nome),this.persist(),this.tokenCbs.forEach(e=>e())}onTokensChange(e){this.tokenCbs.push(e)}async getCombate(){return structuredClone(this.data.combate)}async salvarCombate(e){this.data.combate=structuredClone(e),this.persist(),this.combateCbs.forEach(t=>t(structuredClone(e)))}onCombateChange(e){this.combateCbs.push(e)}async anunciarRolagem(e){}onRolagemRemota(e){}},C=new URLSearchParams(location.search),w=n.isAvailable?new y:new S,T=C.get(`aba`)||`ficha`,E=[],D=C.get(`token`),O=m(),k=[],A={FOR:0,DES:0,INT:0,VON:0},j=10,M=6,N=!1,P=document.getElementById(`app`);function F(e){return String(e??``).replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`).replaceAll(`"`,`&quot;`)}function I(){return E.find(e=>e.id===D)??E[0]??null}function L(e){return e>=0?`+${e}`:`${e}`}async function R(){E=await w.listarTokens().catch(()=>[]),!D&&E.length&&(D=E[0].id),H()}async function z(e){let t=I();if(!t?.ficha)return;let n=structuredClone(t.ficha);e(n),t.ficha=n,await w.salvarFicha(t.id,n),H()}function B(e,t){k.unshift({id:`${Date.now()}-${Math.random()}`,texto:e,autor:t,quando:Date.now()}),k=k.slice(0,30)}async function V(e){B(e,w.demo?`demo`:void 0),await w.anunciarRolagem(e).catch(()=>void 0),H()}function H(){let e=I();P.innerHTML=`
    <header>
      <div class="titulo">🎲 Degraus de Dados</div>
      <div class="sub">Beta v1.6 ${w.demo?`· <b>modo demo</b> (fora do Owlbear, dados locais)`:`· Owlbear Rodeo`}</div>
      <nav class="abas">
        ${[`ficha`,`escada`,`combate`,`referencia`].map(e=>`<button data-aba="${e}" class="${T===e?`ativa`:``}">${{ficha:`Ficha`,escada:`Escada`,combate:`Combate`,referencia:`Referência`}[e]}</button>`).join(``)}
      </nav>
      ${T===`referencia`?``:`<label class="campo">Personagem
              <select id="sel-token">
                ${E.map(t=>`<option value="${F(t.id)}" ${e?.id===t.id?`selected`:``}>${F(t.ficha?.nome??t.nome)}${t.ficha?``:` (sem ficha)`}</option>`).join(``)}
              </select>
            </label>`}
    </header>
    <main>
      ${T===`ficha`?G(e):``}
      ${T===`escada`?q(e):``}
      ${T===`combate`?J():``}
      ${T===`referencia`?`<section class="cartao referencia">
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
  </section>`:``}
    </main>`,Z()}function U(e){return e?`<div class="cartao">
    <p><b>${F(e.nome)}</b> ainda não tem ficha Degraus de Dados.</p>
    <div class="linha">
      <button data-acao="criar-ficha">Criar ficha (N1 padrão)</button>
      <button data-acao="criar-invocado">Preset: O Invocado</button>
    </div>
  </div>`:`<p class="vazio">Nenhum token na camada <b>CHARACTER</b> da cena. Arraste um token para o mapa e ele aparece aqui.</p>`}function W(e,t,n,r){return`<div class="recurso">
    <span>${e}</span>
    <button data-acao="res" data-campo="${t}" data-delta="-1">−</button>
    <b>${n}${r===void 0?``:`/${r}`}</b>
    <button data-acao="res" data-campo="${t}" data-delta="1">+</button>
  </div>`}function G(e){if(!e?.ficha)return U(e);let t=e.ficha,n=(e,t,n,r)=>`<input type="number" data-campo="${e}" value="${t}" min="${n}" max="${r}">`,r=(e,t,n=``)=>`<input type="text" data-campo="${e}" value="${F(t)}" placeholder="${n}">`;return`
  <section class="cartao">
    <label class="campo">Nome ${r(`nome`,t.nome)}</label>
    <div class="grade3">
      <label class="campo">Ancestralidade ${r(`ancestralidade`,t.ancestralidade)}</label>
      <label class="campo">Origem ${r(`origem`,t.origem)}</label>
      <label class="campo">Profissão ${r(`profissao`,t.profissao)}</label>
    </div>
    <div class="grade3">
      <label class="campo">Nível ${n(`nivel`,t.nivel,1,12)}</label>
      <label class="campo">XP ${n(`xp`,t.xp,0,10)}</label>
      <label class="campo">Riqueza ${n(`riqueza`,t.riqueza,1,5)}</label>
    </div>
    <label class="campo">Dado de Riqueza
      <select data-campo="dadoRiqueza">${[8,6,4].map(e=>`<option value="${e}" ${t.dadoRiqueza===e?`selected`:``}>d${e}</option>`).join(``)}</select>
    </label>
  </section>

  <section class="cartao">
    <h3>Atributos</h3>
    <table class="atributos">
      <tr><th></th><th>Valor</th><th>Mod</th><th>CD passiva</th></tr>
      ${h.map(e=>`<tr><td><b>${e}</b></td>
          <td>${n(`atributos.${e}`,t.atributos[e],9,14)}</td>
          <td>${L(a(t.atributos[e]))}</td>
          <td>${t.atributos[e]}</td></tr>`).join(``)}
    </table>
  </section>

  <section class="cartao">
    <h3>Recursos</h3>
    ${W(`PV`,`pv.atual`,t.pv.atual,t.pv.max)}
    ${W(`PM`,`pm.atual`,t.pm.atual,t.pm.max)}
    ${W(`PA`,`pa`,t.pa,2)}
    ${W(`PAr`,`par`,t.par,1)}
    ${W(`Dívida Tática`,`divida`,t.divida,3)}
    ${W(`Cicatrizes`,`cicatrizes`,t.cicatrizes,3)}
    ${W(`Sangrando (marcas)`,`sangrando`,t.sangrando)}
    <div class="grade2">
      <label class="campo">PV máx ${n(`pv.max`,t.pv.max,1,999)}</label>
      <label class="campo">PM máx ${n(`pm.max`,t.pm.max,0,999)}</label>
    </div>
    <button data-acao="folego">Fôlego de Combate (restaurar PA/PAr − Dívida)</button>
  </section>

  <section class="cartao">
    <h3>Defesa</h3>
    <div class="grade2">
      <label class="campo">Armadura
        <select data-campo="armadura">
          <option value="nenhuma" ${t.armadura===`nenhuma`?`selected`:``}>Nenhuma (esquiva livre)</option>
          <option value="leve" ${t.armadura===`leve`?`selected`:``}>Leve (bloqueio d6, esquiva livre)</option>
          <option value="pesada" ${t.armadura===`pesada`?`selected`:``}>Pesada (bloqueio d10, FOR 12+)</option>
        </select></label>
      <label class="campo">Escudo
        <select data-campo="escudo">
          <option value="nenhum" ${t.escudo===`nenhum`?`selected`:``}>Nenhum</option>
          <option value="leve" ${t.escudo===`leve`?`selected`:``}>Leve (1 bloqueio grátis/turno)</option>
          <option value="pesado" ${t.escudo===`pesado`?`selected`:``}>Pesado (2 bloqueios grátis/turno)</option>
        </select></label>
    </div>
    <p class="nota">CD de Esquiva = DES (${t.atributos.DES})${t.armadura===`pesada`?` · esquiva ativa custa 1 PAr/PA`:` · esquiva livre`}.</p>
    <h3>Condições</h3>
    <div class="condicoes">
      ${s.map(e=>`<label><input type="checkbox" data-condicao="${F(e)}" ${t.condicoes.includes(e)?`checked`:``}> ${F(e)}</label>`).join(``)}
    </div>
  </section>

  <section class="cartao">
    <h3>Talentos</h3>
    ${K(`talentos`,t.talentos,`Novo talento (custo PM/PA/PAr, gatilho, efeito…)`)}
    <h3>Inventário</h3>
    ${K(`inventario`,t.inventario,`Novo item`)}
    <label class="campo">Notas <textarea data-campo="notas" rows="3">${F(t.notas)}</textarea></label>
  </section>`}function K(e,t,n){return`<ul class="lista">
    ${t.map((t,n)=>`<li><span>${F(t)}</span><button data-acao="remover-item" data-campo="${e}" data-idx="${n}" title="Remover">✕</button></li>`).join(``)}
  </ul>
  <div class="linha">
    <input type="text" id="novo-${e}" placeholder="${n}">
    <button data-acao="add-item" data-campo="${e}">Adicionar</button>
  </div>`}function q(e){if(!e?.ficha)return U(e);let n=e.ficha;return`
  <section class="cartao">
    <h3>Teste de atributo — ${F(n.nome)}</h3>
    <label class="campo">CD do teste <input type="number" id="cd-teste" value="${j}" min="1" max="30"></label>
    ${h.map(e=>{let t=A[e],{rotulo:r}=l(t);return`<div class="teste">
        <b>${e}</b> <span class="nota">${n.atributos[e]} (${L(a(n.atributos[e]))}) · CD passiva ${n.atributos[e]}</span>
        <div class="linha">
          <button data-acao="degrau" data-atr="${e}" data-delta="-1" title="Desvantagem">−</button>
          <span class="degrau">${t===0?`Base`:t>0?`+${t} Vantagem`:`${t} Desvantagem`} · <b>${r}</b></span>
          <button data-acao="degrau" data-atr="${e}" data-delta="1" title="Vantagem">+</button>
          <button class="primario" data-acao="rolar-teste" data-atr="${e}">Rolar ${e}</button>
        </div>
      </div>`}).join(``)}
    <p class="nota">Repetir ação com teste no mesmo turno: −1 degrau. Vantagens e desvantagens se anulam (piso 2d4, teto 2d12).</p>
  </section>

  <section class="cartao">
    <h3>Dano / Bloqueio / Riqueza</h3>
    <div class="linha">
      <select id="dano-faces">${[4,6,8,10,12].map(e=>`<option value="${e}" ${M===e?`selected`:``}>d${e}</option>`).join(``)}</select>
      <label><input type="checkbox" id="dano-area" ${N?`checked`:``}> em área (sem Piso)</label>
      <button class="primario" data-acao="rolar-dano">Rolar dano</button>
    </div>
    <div class="linha">
      <button data-acao="rolar-bloqueio" ${t[n.armadura]?``:`disabled`}>Bloqueio ${t[n.armadura]?`(d${t[n.armadura]})`:`(sem armadura)`}</button>
      <button data-acao="rolar-riqueza">Dado de Riqueza (d${n.dadoRiqueza})</button>
    </div>
    <p class="nota">Piso de Dano (alvo único): resultado abaixo da metade do dado vira a metade. Crítico em ataque: Impacto (maximiza o maior dado) ou Abertura (Exposto).</p>
  </section>

  <section class="cartao">
    <h3>Log de rolagens</h3>
    ${k.length?`<ul class="log">${k.map(e=>`<li>${e.autor?`<b>${F(e.autor)}:</b> `:``}${F(e.texto)}</li>`).join(``)}</ul>`:`<p class="vazio">Nenhuma rolagem ainda nesta sessão.</p>`}
  </section>`}function J(){let e=E.filter(e=>e.ficha),t=(e,t)=>{let n=O.combatentes.filter(t=>t.grupo===e);return`<section class="cartao ${O.ativo&&O.iniciativa===e?`iniciativa`:``}">
      <h3>${t} ${O.ativo&&O.iniciativa===e?`⚔ tem a iniciativa`:``}</h3>
      ${n.length?n.map(e=>{let t=function(e){return E.find(t=>t.id===e)?.ficha??null}(e.tokenId);return`<div class="combatente ${e.agiu?`agiu`:``}">
                  <div><b>${F(e.nome)}</b>${e.chefe?` 👑 Chefe`:``} ${e.agiu?`· já agiu`:``}
                    ${t?`<span class="nota">PV ${t.pv.atual}/${t.pv.max} · PM ${t.pm.atual}/${t.pm.max} · PA ${t.pa} · PAr ${t.par} · Dívida ${t.divida}</span>`:``}</div>
                  <div class="linha">
                    <button data-acao="turno" data-id="${F(e.tokenId)}" data-falha="0">Concluir sem falha</button>
                    <button data-acao="turno" data-id="${F(e.tokenId)}" data-falha="1">Concluir com falha</button>
                    <button data-acao="folego-combatente" data-id="${F(e.tokenId)}">Fôlego</button>
                    <button data-acao="remover-combatente" data-id="${F(e.tokenId)}" title="Remover">✕</button>
                  </div>
                </div>`}).join(``):`<p class="vazio">Nenhum combatente.</p>`}
    </section>`},n=e.filter(e=>!O.combatentes.some(t=>t.tokenId===e.id));return`
  <section class="cartao">
    <h3>Iniciativa dinâmica ${O.ativo?`· Rodada ${O.rodada}`:`(combate não iniciado)`}</h3>
    <div class="linha">
      ${O.ativo?`<button data-acao="encerrar-combate">Encerrar combate</button>`:`<button class="primario" data-acao="iniciar-combate">Iniciar combate</button>`}
      <button data-acao="nova-rodada" ${O.ativo?``:`disabled`}>Nova rodada</button>
      <button data-acao="passar-iniciativa" ${O.ativo?``:`disabled`}>Passar iniciativa</button>
    </div>
    <p class="nota">Turno sem falhas (ou sem testes): o grupo mantém a iniciativa e escolhe o próximo aliado que ainda não agiu. Qualquer falha passa a iniciativa ao grupo adversário. Reações não alteram. Chefe: age após cada PJ, 2 PA na 1ª vez da rodada, +1 PA ao fim de cada turno seguinte dele, sem PAr próprio.</p>
    ${n.length?`<h4>Adicionar token com ficha</h4>${n.map(e=>`<div class="linha"><span>${F(e.ficha.nome)}</span>
                <button data-acao="add-combatente" data-id="${F(e.id)}" data-grupo="aliados">+ Aliados</button>
                <button data-acao="add-combatente" data-id="${F(e.id)}" data-grupo="inimigos">+ Inimigos</button>
                <button data-acao="add-combatente" data-id="${F(e.id)}" data-grupo="inimigos" data-chefe="1">+ Chefe</button></div>`).join(``)}`:`<p class="nota">Todos os tokens com ficha já estão no combate${e.length?``:` (nenhum token com ficha na cena)`}.</p>`}
  </section>
  ${t(`aliados`,`Aliados`)}
  ${t(`inimigos`,`Inimigos`)}`}function Y(e,t,n){let r=t.split(`.`),i=e;for(let e of r.slice(0,-1))i=i[e];i[r[r.length-1]]=n}async function X(e){let t=structuredClone(O);e(t),O=t,await w.salvarCombate(t),H()}function Z(){P.querySelectorAll(`[data-aba]`).forEach(e=>e.addEventListener(`click`,()=>{T=e.dataset.aba,H()}));let e=P.querySelector(`#sel-token`);e?.addEventListener(`change`,()=>{D=e.value,H()}),P.querySelectorAll(`[data-campo]`).forEach(e=>{e.addEventListener(`change`,async()=>{let t=e.dataset.campo,n=e.type===`number`||t===`dadoRiqueza`?Number(e.value):e.value;await z(e=>Y(e,t,n))})}),P.querySelectorAll(`[data-condicao]`).forEach(e=>e.addEventListener(`change`,async()=>{let t=e.dataset.condicao;await z(n=>{n.condicoes=e.checked?[...new Set([...n.condicoes,t])]:n.condicoes.filter(e=>e!==t)})}));let t=P.querySelector(`#cd-teste`);t?.addEventListener(`change`,()=>j=Number(t.value)||10);let n=P.querySelector(`#dano-faces`);n?.addEventListener(`change`,()=>M=Number(n.value));let r=P.querySelector(`#dano-area`);r?.addEventListener(`change`,()=>N=r.checked),P.querySelectorAll(`[data-acao]`).forEach(e=>e.addEventListener(`click`,()=>void Q(e)))}async function Q(n){let i=n.dataset.acao,a=I();switch(i){case`criar-ficha`:case`criar-invocado`:{if(!a)return;let e=i===`criar-invocado`?r():c(a.nome);await w.salvarFicha(a.id,e),await R();return}case`res`:{let e=n.dataset.campo,t=Number(n.dataset.delta);await z(n=>{let r=e.split(`.`).reduce((e,t)=>e[t],n);Y(n,e,Math.max(0,r+t))});return}case`folego`:await z(e=>Object.assign(e,f(e.divida)));return;case`add-item`:{let e=n.dataset.campo,t=P.querySelector(`#novo-${e}`)?.value.trim();if(!t)return;await z(n=>n[e].push(t));return}case`remover-item`:{let e=n.dataset.campo,t=Number(n.dataset.idx);await z(n=>n[e].splice(t,1));return}case`degrau`:{let e=n.dataset.atr;A[e]=Math.max(-4,Math.min(4,A[e]+Number(n.dataset.delta))),H();return}case`rolar-teste`:{if(!a?.ficha)return;let e=n.dataset.atr,t=v(A[e],a.ficha.atributos[e],j),r=t.degrau===0?`base`:t.degrau>0?`+${t.degrau} vantagem`:`${t.degrau} desvantagem`;await V(`${a.ficha.nome} · ${e} (${r}, ${t.rotuloDados}): [${t.dados.join(`, `)}] ${L(t.modificador)} = ${t.total} vs CD ${t.cd} — ${ee[t.grau]}`);return}case`rolar-dano`:{if(!a?.ficha)return;let e=_(M,N);await V(`${a.ficha.nome} · dano d${e.faces}${e.area?` (área)`:``}: ${e.bruto}${e.pisoAplicado?` → ${e.final} (Piso de Dano)`:` = ${e.final}`}`);return}case`rolar-bloqueio`:{if(!a?.ficha)return;let n=t[a.ficha.armadura];if(!n)return;await V(`${a.ficha.nome} · bloqueio d${n}: ${e(n)} (dano sofrido = máx(1, dano − bloqueio))`);return}case`rolar-riqueza`:{if(!a?.ficha)return;let t=a.ficha,n=e(t.dadoRiqueza),r=o(t.dadoRiqueza,n),i=`${t.nome} · Dado de Riqueza d${t.dadoRiqueza}: ${n}`;n===1&&(i+=r.esgotou?t.riqueza<=1?` — recursos esgotados!`:` — perde 1 Nível de Riqueza!`:` — dado deteriora para d${r.dado}`,await z(e=>{e.dadoRiqueza=r.dado,r.esgotou&&e.riqueza>1&&--e.riqueza})),await V(i);return}case`iniciar-combate`:await X(e=>{e.ativo=!0,e.rodada=1,e.combatentes.forEach(e=>e.agiu=!1)});return;case`encerrar-combate`:await X(e=>e.ativo=!1);return;case`nova-rodada`:await X(e=>{e.rodada+=1,e.combatentes.forEach(e=>e.agiu=!1)});return;case`passar-iniciativa`:await X(e=>e.iniciativa=e.iniciativa===`aliados`?`inimigos`:`aliados`);return;case`add-combatente`:{let e=E.find(e=>e.id===n.dataset.id);if(!e?.ficha)return;let t={tokenId:e.id,nome:e.ficha.nome,grupo:n.dataset.grupo,agiu:!1,chefe:n.dataset.chefe===`1`||void 0};await X(e=>e.combatentes.push(t));return}case`remover-combatente`:await X(e=>e.combatentes=e.combatentes.filter(e=>e.tokenId!==n.dataset.id));return;case`turno`:{let e=n.dataset.falha===`1`,t=n.dataset.id;await X(n=>{let r=n.combatentes.find(e=>e.tokenId===t);r&&(r.agiu=!0,n.iniciativa=e?r.grupo===`aliados`?`inimigos`:`aliados`:r.grupo,n.combatentes.length&&n.combatentes.every(e=>e.agiu)&&(n.rodada+=1,n.combatentes.forEach(e=>e.agiu=!1)))});return}case`folego-combatente`:{let e=E.find(e=>e.id===n.dataset.id);if(!e?.ficha)return;let t=structuredClone(e.ficha);Object.assign(t,f(t.divida)),await w.salvarFicha(e.id,t),await R()}}}async function $(){O=await w.getCombate().catch(()=>m()),w.onCombateChange(e=>{O=e,T===`combate`&&H()}),w.onTokensChange(()=>void R()),w.onRolagemRemota(e=>{B(e.texto,e.autor),T===`escada`&&H()}),await R()}n.isAvailable?n.onReady(()=>void $()):$();
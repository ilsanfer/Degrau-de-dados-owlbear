import{B as e,E as t,F as n,G as r,H as i,J as a,K as o,L as s,M as c,N as l,P as u,R as d,S as f,U as p,V as m,W as ee,X as te,Y as h,Z as g,_ as ne,a as re,d as ie,f as ae,g as oe,j as se,n as ce,q as le,r as ue,s as de,t as et,w as tt,z as _}from"./menu-token-D7sWrolD.js";var nt=[{degrau:-4,dados:[4,4],rotulo:`2d4`},{degrau:-3,dados:[4,6],rotulo:`1d4+1d6`},{degrau:-2,dados:[6,6],rotulo:`2d6`},{degrau:-1,dados:[6,8],rotulo:`1d6+1d8`},{degrau:0,dados:[8,8],rotulo:`2d8`},{degrau:1,dados:[8,10],rotulo:`1d8+1d10`},{degrau:2,dados:[10,10],rotulo:`2d10`},{degrau:3,dados:[10,12],rotulo:`1d10+1d12`},{degrau:4,dados:[12,12],rotulo:`2d12`}];function rt(e){return Math.max(-4,Math.min(4,Math.trunc(e)||0))}function it(e){let t=nt[rt(e)+4];return{dados:[...t.dados],rotulo:t.rotulo}}function v(e){return e-10}var at={critico:`Sucesso Crítico`,sucesso:`Sucesso`,falha:`Falha`,"falha-critica":`Falha Crítica`};function y(e,t=Math.random){return 1+Math.floor(t()*e)}function ot(e,t,n,r=Math.random){let i=rt(e),{dados:a,rotulo:o}=it(i),s=a.map(e=>y(e,r)),c=v(t),l=s.reduce((e,t)=>e+t,0)+c;return{degrau:i,rotuloDados:o,dados:s,modificador:c,total:l,cd:n,grau:function(e,t){return e>=t+4?`critico`:e>=t?`sucesso`:e<=t-4?`falha-critica`:`falha`}(l,n)}}function st(e,t){let n=Math.floor(t/2);return e<n?n:e}function ct(e,t,n=Math.random){let r=y(e,n),i=t?r:st(r,e);return{faces:e,bruto:r,final:i,pisoAplicado:i!==r,area:t}}function lt(e,t){return t===1?e>4?{dado:e-2,esgotou:!1}:{dado:4,esgotou:!0}:{dado:e,esgotou:!1}}function ut(n){let r={};n.nome.trim()||(r.nome=`Dê um nome.`);let i=e.find(e=>e.nome===n.ancestralidade);i||(r.ancestralidade=`Escolha a ancestralidade.`);let o=0;for(let e of t){let t=n.atributos[e];o+=t,(!Number.isInteger(t)||t<h.atributoMinCriacao||t>h.atributoMaxCriacao)&&(r[`atr-${e}`]=`${e} entre ${h.atributoMinCriacao} e ${h.atributoMaxCriacao} na criação.`),i?.restrito===e&&t>10&&(r[`atr-${e}`]=`${e} é o atributo restrito de ${i.nome}: não recebe bônus (máx. 10).`)}return o!==h.somaAtributosCriacao&&(r.atributos=`Distribua exatamente ${h.somaAtributosCriacao} pontos (base 10 + 1 livre; ajuste −1/+1 é neutro). Atual: ${o}.`),le.includes(n.origem)||(r.origem=`Escolha a origem.`),a.includes(n.profissao)||(r.profissao=`Escolha a profissão.`),(!Number.isInteger(n.nivel)||n.nivel<1||n.nivel>h.nivelMax)&&(r.nivel=`Nível entre 1 e ${h.nivelMax}.`),n.talentos.forEach((e,t)=>{e.nome.trim()||(r[`talento-${t}`]=t===0?`Nomeie o talento de ancestralidade.`:`Nomeie o talento geral.`),(e.custoPm<0||e.custoPm>h.tetoPmTalento)&&(r[`talento-${t}-pm`]=`Custo entre 0 e ${h.tetoPmTalento} PM.`)}),p.some(e=>e.id===n.kitId)||(r.kit=`Escolha um kit inicial.`),r}function dt(e){let t=u(e.nome.trim());t.tipo=e.tipo,t.categoria=e.tipo===`ameaca`?e.categoria:void 0,t.ancestralidade=e.ancestralidade,t.origem=e.origem,t.profissao=e.profissao,t.nivel=e.nivel,t.atributos={...e.atributos};let n=te(e.atributos,e.nivel,t.categoria);t.pv={atual:n.pv,max:n.pv},t.pm={atual:n.pm,max:n.pm};let r=t.categoria?m[t.categoria]:null;return t.pa=r?.pa??2,t.par=r?.par??1,t.riqueza=h.riquezaInicial,t.dadoRiqueza=h.dadoRiquezaInicial,t.talentos=e.talentos.map(e=>({...e})),t.equipamentos=(p.find(t=>t.id===e.kitId)??p[0]).itens.map(c),t}function en(e){return e.equipamentos.find(e=>e.kind===`defesa`&&e.equipado&&e.tipoDefesa?.startsWith(`armadura`))}function tn(e){return e.equipamentos.find(e=>e.kind===`defesa`&&e.equipado&&e.tipoDefesa?.startsWith(`escudo`))}function nn(e){let t=tn(e);return t?.tipoDefesa===`escudo-pesado`?2:+!!t}function b(e){return en(e)?.dadoBloqueio??tn(e)?.dadoBloqueio??null}function rn(e,t,n){if(t===`nenhuma`)return{pa:0,par:0,divida:0,gratuito:!0,rotulo:`sem reação`};if(t===`talento`&&n){let t={pa:0,par:0,divida:0,gratuito:!1,rotulo:`${n.custoPm} PM`};e.pm.atual=Math.max(0,e.pm.atual-n.custoPm);for(let r=0;r<n.custoPar;r++)an(e,t,!0);for(let r=0;r<n.custoPa;r++)an(e,t,!1);return n.custoPa&&(t.rotulo+=` · ${n.custoPa} PA`),n.custoPar&&(t.rotulo+=` · ${n.custoPar} PAr`),t}if(t===`esquiva`){let t=en(e);if(!t||t.tipoDefesa===`armadura-leve`)return{pa:0,par:0,divida:0,gratuito:!0,rotulo:`esquiva livre`}}if(t===`bloqueio`){let t=nn(e),n=e.bloqueiosGratisUsados??0;if(n<t)return e.bloqueiosGratisUsados=n+1,{pa:0,par:0,divida:0,gratuito:!0,rotulo:`bloqueio grátis do escudo`}}let r={pa:0,par:0,divida:0,gratuito:!1,rotulo:``};return an(e,r,!0),r.rotulo=r.par?`1 PAr`:r.pa?`1 PA`:`1 Dívida Tática`,r}function an(e,t,n){n&&e.par>0?(--e.par,t.par+=1):e.pa>0?(--e.pa,t.pa+=1):e.par>0?(--e.par,t.par+=1):(e.divida+=1,t.divida+=1)}function on(e,t){let n=0,r=[],i=t.condicoes.includes(`Exposto`);return i&&(n+=1,r.push(`vantagem: alvo Exposto`)),t.condicoes.includes(`Caído`)&&(n+=1,r.push(`vantagem: alvo Caído`)),t.condicoes.includes(`Flanqueado`)&&(n+=1,r.push(`vantagem: alvo Flanqueado`)),e.condicoes.includes(`Caído`)&&(--n,r.push(`desvantagem: atacante Caído`)),{delta:n,notas:r,consomeExposto:i}}function sn(e,t,n){if(t<=0)return;let r=e.pv.atual;e.pv.atual=Math.max(0,e.pv.atual-t),n.push(`${e.nome} sofre ${t} de dano`),r>0&&e.pv.atual===0&&(e.condicoes.includes(`Fora de Combate`)||e.condicoes.push(`Fora de Combate`),e.cicatrizes<3&&(e.cicatrizes+=1),n.push(`${e.nome} cai Fora de Combate e ganha 1 Cicatriz (${e.cicatrizes}/3)`))}function cn(e){let t=e.rng??Math.random,n=structuredClone(e.atacante),r=structuredClone(e.alvo),i=[],a=rn(r,e.defesa,e.talentoReacao),o=on(n,r);if(o.consomeExposto&&(r.condicoes=r.condicoes.filter(e=>e!==`Exposto`)),e.defesa===`bloqueio`){let o=e.dadoDano??6,s=y(o,t),c=e.area?s:st(s,o),l=b(r),u=l?y(l,t):0,d=Math.max(1,c-u);return i.push(`${n.nome} · ${e.rotuloAcao} contra ${r.nome}: bloqueio (${a.rotulo}) — dano d${o} ${s}${c===s?``:` → ${c} (Piso)`} − bloqueio ${u} = ${d}`),sn(r,d,i),{atacante:n,alvo:r,teste:null,grau:null,acertou:!0,falhou:!1,danoBruto:s,danoFinal:d,bloqueio:u,custoReacao:a,eventos:i,precisaEscolhaCritico:!1}}let s=function(e,t,n){return t===`talento`&&n?.teste?e.atributos[n.teste]:e.atributos.DES}(r,e.defesa,e.talentoReacao),c=e.testePronto??ot(e.degrauBase+o.delta,n.atributos[e.atributo],s,t),l=c.grau,u=l===`falha`||l===`falha-critica`,d=e.defesa===`esquiva`?`Esquiva CD ${s}`:e.defesa===`talento`?`${e.talentoReacao?.nome??`talento de reação`} CD ${s}`:`CD ${s}`;if(i.push(`${n.nome} · ${e.rotuloAcao} contra ${r.nome} (${d}${o.notas.length?`; ${o.notas.join(`, `)}`:``}): [${c.dados.join(`, `)}] ${c.modificador>=0?`+`:``}${c.modificador} = ${c.total} — ${at[l]}`),l===`falha-critica`&&e.defesa===`esquiva`&&(n.condicoes.includes(`Exposto`)||n.condicoes.push(`Exposto`),i.push(`Esquiva Crítica: ${n.nome} fica Exposto`)),l===`critico`&&e.dadoDano&&!e.criticoEscolha)return{atacante:n,alvo:r,teste:c,grau:l,acertou:!0,falhou:!1,danoBruto:0,danoFinal:0,bloqueio:null,custoReacao:a,eventos:i,precisaEscolhaCritico:!0};let f=0,p=0,m=!u||!!e.area;if(e.dadoDano&&m){let n=e.dadoDano;l===`critico`&&e.criticoEscolha===`impacto`?(p=f=n,i.push(`Impacto: dano maximizado d${n} = ${n}`)):(f=y(n,t),p=e.area?f:st(f,n),e.area&&u?(p=Math.floor(p/2),i.push(`Área: esquiva reduz o dano à metade (${f} → ${p})`)):i.push(`Dano d${n}: ${f}${p===f?` = ${p}`:` → ${p} (Piso)`}`)),l===`critico`&&e.criticoEscolha===`abertura`&&(r.condicoes.includes(`Exposto`)||r.condicoes.push(`Exposto`),i.push(`Abertura: ${r.nome} fica Exposto`)),sn(r,p,i)}else u&&i.push(`${r.nome} evita o golpe`);return{atacante:n,alvo:r,teste:c,grau:l,acertou:!u,falhou:u,danoBruto:f,danoFinal:p,bloqueio:null,custoReacao:a,eventos:i,precisaEscolhaCritico:!1}}function ln(e){let t=structuredClone(e),r=[],i=n(t);return i>0&&t.pv.atual>0&&(r.push(`${t.nome} sangra no início do turno (${i} marca${i>1?`s`:``})`),sn(t,i,r)),{ficha:t,eventos:r}}function un(e){let t=(e??``).toLowerCase(),n=t.match(/[áa]rea[^0-9]*(\d+)\s*q/)??t.match(/raio[^0-9]*(\d+)\s*q/);return n?Number(n[1]):0}function dn(e){let t=e.efeito.match(/1d(\d+)/i);return t?Number(t[1]):void 0}var x=new URLSearchParams(location.search),S=re(),C=[],w=x.get(`token`),T=se(),E=[],D=!1,O=null,k={FOR:0,DES:0,INT:0,VON:0},A=10,j=null,M=null,N=null,P=!1,F=``,I=null,er=null,L={},R=x.get(`menu`),z=x.get(`reacao`),B=x.get(`aba`)===`iniciativa`?`iniciativa`:`ficha`,V=null,H={dpi:150,temGrade:!0,tipo:`SQUARE`},U=!1,W=document.getElementById(`app`),tr=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/></svg>`,nr=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 4.5v15z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>`,rr=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4l11 11M20 4L9 15M4 4v4M4 4h4M20 4v4M20 4h-4M14 14l4 4M10 14l-4 4"/></svg>`;function G(e){return String(e??``).replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`).replaceAll(`"`,`&quot;`)}function ir(){return C.find(e=>e.id===w)??C[0]??null}function K(e){return e>=0?`+${e}`:`${e}`}async function q(){C=await S.listarTokens(),!w&&C.length&&(w=C[0].id),Q()}async function J(e){let t=ir();t?.ficha&&(t.ficha=await S.atualizarFicha(t.id,`salvar a ficha`,e),Q())}async function Y(e,t=`rolagem`){await S.registrarEvento(e,t),E=await S.getChat(),Q()}function X(e){let t=[];return e.custoPm&&t.push(`${e.custoPm} PM${e.escalavel?` +*`:``}`),e.custoPa&&t.push(`${e.custoPa} PA`),e.custoPar&&t.push(`${e.custoPar} PAr`),t.length?t.join(` · `):`passivo`}function ar(e,t,n=`— escolher —`){return`<option value="">${n}</option>`+e.map(e=>`<option ${e===t?`selected`:``}>${G(e)}</option>`).join(``)}function Z(e){return L[e]?`<p class="erro">${G(L[e])}</p>`:``}function Q(){let e=ir();z?(W.innerHTML=ii(),ra()):R?(W.innerHTML=si(),ra()):(W.innerHTML=`
    <header class="topo">
      <div class="topo-linha">
        <h1 class="titulo">Degraus de Dados</h1>
        <button class="botao-icone" data-acao="abrir-referencia" title="Referência rápida v1.6">${nr}<span>Referência</span></button>
      </div>
      ${S.demo?`<p class="nota demo">Modo demo (fora do Owlbear)${D?` · <span class="selo-chefe">GM</span>`:``}</p>`:D?`<p class="nota"><span class="selo-chefe">Mestre</span></p>`:``}
      <label class="campo"><span>Personagem</span>
        <select id="sel-token">
          ${C.length?C.map(t=>`<option value="${G(t.id)}" ${e?.id===t.id?`selected`:``}>${G(t.ficha?.nome??t.nome)}${t.ficha?``:` (sem ficha)`}</option>`).join(``):`<option>Nenhum token na cena</option>`}
        </select>
      </label>
    </header>
    <nav class="abas">
      <button data-acao="aba" data-valor="ficha" class="${B===`ficha`?`ativa`:``}">Ficha</button>
      <button data-acao="aba" data-valor="iniciativa" class="${B===`iniciativa`?`ativa`:``}">Iniciativa${T.ativo?` · R${T.rodada}`:``}</button>
      <button data-acao="aba" data-valor="chat" class="${B===`chat`?`ativa`:``}">Chat</button>
      <button data-acao="aba" data-valor="bastidores" class="${B===`bastidores`?`ativa`:``}">Bastidores</button>
    </nav>
    ${F?`<p class="aviso">${G(F)}</p>`:``}
    ${B===`iniciativa`?ni(e):B===`chat`?ri():B===`bastidores`?ai():e?e.ficha?cr(e):or(e):`<section class="cartao"><p class="vazio">Nenhum token de personagem na cena. Arraste um token para o mapa.</p></section>`}
    ${P?`<div class="overlay" data-acao-fundo="fechar-referencia">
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
  </div>`:``}`,ra())}function or(n){I&&er===n.id||(I=function(e){return{tipo:`personagem`,categoria:`comum`,nome:e,ancestralidade:`Humano`,atributos:{FOR:10,DES:10,INT:10,VON:11},origem:``,profissao:``,nivel:1,talentos:[d(),d()],kitId:p[0].id}}(n.nome),er=n.id,L={});let r=I,i=e.find(e=>e.nome===r.ancestralidade),o=te(r.atributos,r.nivel,r.tipo===`ameaca`?r.categoria:void 0),s=t.reduce((e,t)=>e+r.atributos[t],0);return`<section class="cartao criacao">
    <h3>Criar ficha — ${G(n.nome)}</h3>
    <div class="linha">
      <button data-acao="criacao-tipo" data-valor="personagem" class="${r.tipo===`personagem`?`primario`:``}">Personagem</button>
      <button data-acao="criacao-tipo" data-valor="ameaca" class="${r.tipo===`ameaca`?`primario`:``}">Ameaça</button>
      ${r.tipo===`ameaca`?`<select data-criacao="categoria">${Object.keys(m).map(e=>`<option value="${e}" ${r.categoria===e?`selected`:``}>${m[e].nome} (${m[e].custoP===`total`?`total P`:m[e].custoP+`P`})</option>`).join(``)}</select>`:``}
    </div>
    ${r.tipo===`ameaca`?`<p class="nota">${G(m[r.categoria].nota)} · ${m[r.categoria].pa} PA + ${m[r.categoria].par} PAr</p>`:``}
    <label class="campo"><span>Nome</span><input data-criacao="nome" value="${G(r.nome)}"></label>${Z(`nome`)}
    <div class="grade">
      <label class="campo"><span>Ancestralidade</span><select data-criacao="ancestralidade">${e.map(e=>`<option ${e.nome===r.ancestralidade?`selected`:``}>${e.nome}</option>`).join(``)}</select></label>
      <label class="campo"><span>Nível</span><input type="number" min="1" max="12" data-criacao="nivel" value="${r.nivel}"></label>
    </div>${Z(`ancestralidade`)}${Z(`nivel`)}
    ${i?.restrito?`<p class="nota">${i.nome}: ${i.restrito} restrito (sem bônus). +1 ponto livre nos outros.</p>`:`<p class="nota">Humano: sem restrição e sem talento de ancestralidade.</p>`}
    <h4>Atributos <span class="nota">(${s}/${h.somaAtributosCriacao} pontos)</span></h4>
    <div class="grade atributos-criacao">
      ${t.map(e=>`<label class="campo"><span>${e}${i?.restrito===e?` (restrito)`:``}</span>
        <input type="number" min="9" max="12" data-criacao-atr="${e}" value="${r.atributos[e]}"></label>${Z(`atr-${e}`)}`).join(``)}
    </div>${Z(`atributos`)}
    <p class="nota">PV ${o.pv} · PM ${o.pm} (calculados)</p>
    <div class="grade">
      <label class="campo"><span>Origem</span><select data-criacao="origem">${ar(le,r.origem)}</select></label>
      <label class="campo"><span>Profissão</span><select data-criacao="profissao">${ar(a,r.profissao)}</select></label>
    </div>${Z(`origem`)}${Z(`profissao`)}
    <h4>Talentos iniciais</h4>
    ${r.talentos.map((e,t)=>`<div class="talento-form">
      <label class="campo"><span>${t===0?`Talento de ancestralidade`:`Talento geral`}</span>
      <input data-criacao-talento="${t}" data-sub="nome" value="${G(e.nome)}" placeholder="Nome do talento"></label>${Z(`talento-${t}`)}
      <div class="grade">
        <label class="campo"><span>Custo PM</span><input type="number" min="0" max="5" data-criacao-talento="${t}" data-sub="custoPm" value="${e.custoPm}"></label>
        <label class="campo"><span>Ação</span><select data-criacao-talento="${t}" data-sub="acao"><option value="">— nenhuma/passivo —</option>${_.map(t=>`<option ${t.nome===e.acao?`selected`:``}>${t.nome}</option>`).join(``)}</select></label>
      </div>${Z(`talento-${t}-pm`)}
    </div>`).join(``)}
    <label class="campo"><span>Kit inicial</span><select data-criacao="kitId">${p.map(e=>`<option value="${e.id}" ${r.kitId===e.id?`selected`:``}>${G(e.nome)}</option>`).join(``)}</select></label>${Z(`kit`)}
    ${Object.keys(L).length?`<div class="erro-resumo" role="alert"><b>Confira ${Object.keys(L).length} ${Object.keys(L).length===1?`campo`:`campos`}:</b><ul>${Object.values(L).map(e=>`<li>${G(e)}</li>`).join(``)}</ul></div>`:``}
    <button class="primario grande" data-acao="criar-ficha-guiada">Criar ficha</button>
    <button data-acao="criar-invocado">Preset: O Invocado</button>
  </section>`}function sr(e,t,n,r,i){return`<div class="recurso">
    <span class="recurso-rotulo">${e}</span>
    <button class="mini" data-acao="res" data-campo="${t}.atual" data-delta="-1">−</button>
    <div class="barra ${i}"><div class="barra-fill" style="width:${r>0?Math.max(0,Math.min(100,n/r*100)):0}%"></div>
      <span class="barra-texto">${n}/${r}</span></div>
    <button class="mini" data-acao="res" data-campo="${t}.atual" data-delta="1">+</button>
    <input class="max-input" type="number" title="Máximo" data-campo="${t}.max" value="${r}">
  </div>`}function cr(e){let n=e.ficha;return`
  <section class="cartao">
    <input class="nome-personagem" data-campo="nome" value="${G(n.nome)}" aria-label="Nome">
    <p class="nota">${n.tipo===`ameaca`?`Ameaça · ${m[n.categoria??`comum`].nome}`:`Personagem`} · Nível ${n.nivel} · PA ${n.pa} · PAr ${n.par}</p>
    <div class="grade">
      <label class="campo"><span>Ancestralidade</span><input data-campo="ancestralidade" value="${G(n.ancestralidade)}"></label>
      <label class="campo"><span>Nível</span><input type="number" min="1" max="12" data-campo="nivel" value="${n.nivel}"></label>
      <label class="campo"><span>Origem</span><select data-campo="origem">${ar(le,n.origem)}</select></label>
      <label class="campo"><span>Profissão</span><select data-campo="profissao">${ar(a,n.profissao)}</select></label>
      <label class="campo"><span>XP</span><input type="number" min="0" data-campo="xp" value="${n.xp}"></label>
      <label class="campo"><span>Riqueza</span><input type="number" min="1" max="5" data-campo="riqueza" value="${n.riqueza}"></label>
    </div>
    ${sr(`PV`,`pv`,n.pv.atual,n.pv.max,`pv`)}
    ${sr(`PM`,`pm`,n.pm.atual,n.pm.max,`pm`)}
    <div class="linha">
      <span>Cicatrizes: <b>${n.cicatrizes}/${h.cicatrizesMax}</b>${D?` <span class="selo-chefe">GM</span>`:` <span class="nota">(só o mestre altera)</span>`}</span>
      ${D?`<button class="mini" data-acao="cicatriz" data-delta="-1">−</button><button class="mini" data-acao="cicatriz" data-delta="1">+</button>`:``}
      <button data-acao="rolar-riqueza">Riqueza d${n.dadoRiqueza}</button>
    </div>
  </section>
  <section class="cartao">
    <h3>Atributos</h3>
    <div class="atributos-grade">${t.map(e=>function(e,t){let n=e.atributos[t];return`<div class="atributo ${O===t?`aberto`:``}">
    <button class="atributo-rolar" data-acao="abrir-atributo" data-atr="${t}" title="Rolar teste de ${t}">
      <span class="atributo-nome">${t}</span><span class="atributo-mod">${K(v(n))}</span>${tr}
    </button>
    <div class="atributo-rodape">
      <input class="atributo-valor" type="number" min="1" max="14" data-campo="atributos.${t}" value="${n}" aria-label="Valor de ${t}">
      <span class="nota">CD ${n}</span>
    </div>
  </div>`}(n,e)).join(``)}</div>
    ${O?lr(n,O):`<p class="nota">Clique num atributo para rolar o teste na escada.</p>`}
  </section>
  <section class="cartao">
    <div class="secao-topo"><h3>Talentos</h3><button class="mini-texto" data-acao="add-talento">+ Talento</button></div>
    ${n.talentos.length?n.talentos.map(e=>ur(n,e)).join(``):`<p class="vazio">Nenhum talento.</p>`}
  </section>
  <section class="cartao">
    <div class="secao-topo"><h3>Equipamentos</h3>
      <span><button class="mini-texto" data-acao="add-equip" data-kind="arma">+ Arma</button>
      <button class="mini-texto" data-acao="add-equip" data-kind="defesa">+ Defesa</button>
      <button class="mini-texto" data-acao="add-equip" data-kind="item">+ Item</button></span></div>
    <p class="nota">Esquiva CD = DES ${n.atributos.DES} · Bloqueio ${b(n)?`d${b(n)}`:`—`}</p>
    ${n.equipamentos.length?n.equipamentos.map(e=>ei(n,e)).join(``):`<p class="vazio">Nenhum equipamento.</p>`}
  </section>
  <section class="cartao">
    <h3>Notas</h3>
    <textarea data-campo="notas" rows="3">${G(n.notas)}</textarea>
  </section>`}function lr(e,t){let n=k[t],{rotulo:r}=it(n),i=j?.atr===t?j:null;return`<div class="painel-rolagem">
    <div class="painel-topo"><b>Teste de ${t}</b><span class="nota">${e.atributos[t]} (${K(v(e.atributos[t]))}) · CD passiva ${e.atributos[t]}</span>
      <button class="mini" data-acao="fechar-atributo">✕</button></div>
    <div class="linha degrau">
      <button data-acao="degrau" data-atr="${t}" data-delta="-1" title="Desvantagem">−</button>
      <div class="escada-mini">${[-4,-3,-2,-1,0,1,2,3,4].map(e=>`<button class="degrau-ponto ${e===n?`ativo`:``}" data-acao="degrau-exato" data-atr="${t}" data-valor="${e}" title="${it(e).rotulo}">${e>0?`+${e}`:e}</button>`).join(``)}</div>
      <button data-acao="degrau" data-atr="${t}" data-delta="1" title="Vantagem">+</button>
    </div>
    <div class="linha">
      <label class="campo-inline">CD <input id="cd-teste" type="number" value="${A}"></label>
      <button class="primario grande" data-acao="rolar-teste" data-atr="${t}">${tr} Rolar ${t} (${r}${K(v(e.atributos[t]))})</button>
    </div>
    ${i?`<p class="resultado grau-${i.grau}">${G(i.texto)}</p>`:``}
  </div>`}function ur(e,n){let r=M===n.id,i=e.pm.atual<n.custoPm||e.pa<n.custoPa||e.par<n.custoPar;return`<div class="talento">
    <button class="talento-topo" data-acao="abrir-talento" data-id="${n.id}">
      <span class="talento-nome">${G(n.nome||`(sem nome)`)}</span>
      <span class="talento-custo">${G(X(n))}</span>
    </button>
    ${r?`<div class="talento-detalhe">
      ${n.gatilho?`<p><b>Gatilho:</b> ${G(n.gatilho)}</p>`:``}
      ${n.acao?`<p><b>Ação:</b> ${G(n.acao)}</p>`:``}
      ${n.teste?`<p><b>Teste do alvo:</b> ${n.teste}</p>`:``}
      ${n.alcance?`<p><b>Alcance/área:</b> ${G(n.alcance)}</p>`:``}
      ${n.efeito?`<p>${G(n.efeito)}</p>`:``}
      ${n.contrapartida?`<p class="nota"><b>Contrapartida:</b> ${G(n.contrapartida)}</p>`:``}
      <div class="linha">
        <button class="primario" data-acao="usar-talento" data-id="${n.id}" ${i?`disabled`:``}>Usar (${G(X(n))})</button>
        <button data-acao="remover-talento" data-id="${n.id}">Remover</button>
      </div>
      ${i?`<p class="nota">Saldo insuficiente (PM ${e.pm.atual} · PA ${e.pa} · PAr ${e.par}).</p>`:``}
      <details><summary>Editar talento</summary>
        <label class="campo"><span>Nome</span><input data-talento="${n.id}" data-sub="nome" value="${G(n.nome)}"></label>
        <label class="campo"><span>Gatilho / momento</span><input data-talento="${n.id}" data-sub="gatilho" value="${G(n.gatilho)}" placeholder="Quando atacar..."></label>
        <div class="grade">
          <label class="campo"><span>Ação</span><select data-talento="${n.id}" data-sub="acao"><option value="">— nenhuma/passivo —</option>${_.map(e=>`<option ${e.nome===n.acao?`selected`:``}>${e.nome}</option>`).join(``)}</select></label>
          <label class="campo"><span>Teste do alvo</span><select data-talento="${n.id}" data-sub="teste"><option value="">— sem teste —</option>${t.map(e=>`<option ${e===n.teste?`selected`:``}>${e}</option>`).join(``)}</select></label>
          <label class="campo"><span>Custo PM</span><input type="number" min="0" max="5" data-talento="${n.id}" data-sub="custoPm" value="${n.custoPm}"></label>
          <label class="campo"><span>Custo PA</span><input type="number" min="0" max="3" data-talento="${n.id}" data-sub="custoPa" value="${n.custoPa}"></label>
          <label class="campo"><span>Custo PAr</span><input type="number" min="0" max="1" data-talento="${n.id}" data-sub="custoPar" value="${n.custoPar}"></label>
          <label class="campo"><span>Alcance/área</span><input data-talento="${n.id}" data-sub="alcance" value="${G(n.alcance)}" placeholder="Curto (6q), Área 3q..."></label>
        </div>
        <label class="check"><input type="checkbox" data-talento="${n.id}" data-sub="escalavel" ${n.escalavel?`checked`:``}> Escalável (PM +*, teto ${h.tetoPmTalento})</label>
        <label class="campo"><span>Efeito</span><textarea data-talento="${n.id}" data-sub="efeito" rows="2">${G(n.efeito)}</textarea></label>
        <label class="campo"><span>Contrapartida</span><input data-talento="${n.id}" data-sub="contrapartida" value="${G(n.contrapartida)}"></label>
      </details>
    </div>`:``}
  </div>`}function dr(e){return e.kind===`arma`?ee:e.tipoDefesa?.startsWith(`escudo`)?o:r}function ei(e,n){let r=N===n.id,i=n.kind===`arma`?`${n.tipoArma} · dano 1d${n.dadoDano} · ${G(n.alcance??``)}`:n.kind===`defesa`?`${n.tipoDefesa}${n.dadoBloqueio?` · bloqueio d${n.dadoBloqueio}`:` · bloqueios grátis`}`:`×${n.quantidade??1}`;return`<div class="talento">
    <button class="talento-topo" data-acao="abrir-equip" data-id="${n.id}">
      <span class="talento-nome">${n.equipado?`◆ `:``}${G(n.nome)}</span>
      <span class="talento-custo">${G(i)}</span>
    </button>
    ${r?`<div class="talento-detalhe">
      <div class="linha">
        <button data-acao="equipar" data-id="${n.id}">${n.equipado?`Desequipar`:`Equipar`}</button>
        ${n.kind===`arma`?`<button class="primario" data-acao="rolar-dano-equip" data-id="${n.id}">Rolar dano 1d${n.dadoDano}</button>`:``}
        ${n.kind===`defesa`&&n.dadoBloqueio?`<button class="primario" data-acao="rolar-bloqueio-equip" data-id="${n.id}">Rolar bloqueio d${n.dadoBloqueio}</button>`:``}
        <button data-acao="remover-equip" data-id="${n.id}">Remover</button>
      </div>
      ${n.modulos.length?`<p>${n.modulos.map((e,t)=>`<span class="selo ligado" title="${G(e.efeito)}">${G(e.nome)} <button class="mini" data-acao="remover-modulo" data-id="${n.id}" data-idx="${t}">✕</button></span>`).join(` `)}</p>`:``}
      <details><summary>Editar equipamento</summary>
        <label class="campo"><span>Nome</span><input data-equip="${n.id}" data-sub="nome" value="${G(n.nome)}"></label>
        ${n.kind===`arma`?`<div class="grade">
          <label class="campo"><span>Tipo</span><select data-equip="${n.id}" data-sub="tipoArma">${[`leve`,`pesada`,`desarmado`].map(e=>`<option ${e===n.tipoArma?`selected`:``}>${e}</option>`).join(``)}</select></label>
          <label class="campo"><span>Atributo</span><select data-equip="${n.id}" data-sub="atributo">${t.map(e=>`<option ${e===n.atributo?`selected`:``}>${e}</option>`).join(``)}</select></label>
          <label class="campo"><span>Dado de dano (faces)</span><input type="number" min="2" max="20" data-equip="${n.id}" data-sub="dadoDano" value="${n.dadoDano}"></label>
          <label class="campo"><span>Alcance</span><input data-equip="${n.id}" data-sub="alcance" value="${G(n.alcance??``)}"></label>
          <label class="campo"><span>Empunhadura</span><input data-equip="${n.id}" data-sub="empunhadura" value="${G(n.empunhadura??``)}"></label>
        </div>`:``}
        ${n.kind===`defesa`?`<div class="grade">
          <label class="campo"><span>Tipo</span><select data-equip="${n.id}" data-sub="tipoDefesa">${[`armadura-leve`,`armadura-pesada`,`escudo-leve`,`escudo-pesado`].map(e=>`<option ${e===n.tipoDefesa?`selected`:``}>${e}</option>`).join(``)}</select></label>
          <label class="campo"><span>Dado de bloqueio (faces, 0 = usa armadura)</span><input type="number" min="0" max="20" data-equip="${n.id}" data-sub="dadoBloqueio" value="${n.dadoBloqueio??0}"></label>
        </div>`:``}
        ${n.kind===`item`?`<div class="grade">
          <label class="campo"><span>Quantidade</span><input type="number" min="0" data-equip="${n.id}" data-sub="quantidade" value="${n.quantidade??1}"></label>
          <label class="campo"><span>Descrição</span><input data-equip="${n.id}" data-sub="descricao" value="${G(n.descricao??``)}"></label>
        </div>`:``}
        ${n.kind===`item`?``:`<label class="campo"><span>Adicionar módulo do catálogo</span>
          <select data-modulo-catalogo="${n.id}"><option value="">— escolher —</option>
          ${dr(n).filter(e=>!n.modulos.some(t=>t.nome===e.nome)).map(e=>`<option value="${G(e.nome)}">${G(e.nome)} — ${G(e.efeito)}</option>`).join(``)}</select></label>
        <div class="linha"><input id="modulo-custom-${n.id}" placeholder="Módulo personalizado (nome)">
          <button data-acao="add-modulo-custom" data-id="${n.id}">Adicionar</button></div>`}
      </details>
    </div>`:``}
  </div>`}function ti(e){return C.find(t=>t.id===e)?.ficha??null}function ni(e){let t=C.filter(e=>e.ficha),n=(e,t)=>{let n=T.combatentes.filter(t=>t.grupo===e);return`<div class="grupo ${T.ativo&&T.iniciativa===e?`iniciativa`:``}">
      <h4>${t}${T.ativo&&T.iniciativa===e?` · tem a iniciativa`:``}</h4>
      ${n.length?n.map(e=>{let t=ti(e.tokenId);return`<div class="combatente ${e.agiu?`agiu`:``}">
                  <div class="combatente-info"><b>${T.ativo&&!e.agiu&&e.grupo===T.iniciativa&&(!T.agindoId||T.agindoId===e.tokenId)?`❗ `:``}${G(e.nome)}</b>${T.agindoId===e.tokenId?` <span class="selo-chefe">agindo</span>`:``}${e.chefe?` <span class="selo-chefe">Chefe</span>`:``}${e.agiu?` · já agiu`:``}
                    ${t?e.grupo===`aliados`||D?`<span class="nota">PV ${t.pv.atual}/${t.pv.max} · PM ${t.pm.atual}/${t.pm.max} · PA ${t.pa} · PAr ${t.par} · Dívida ${t.divida}</span>`:`<span class="nota">dano sofrido: ${Math.max(0,t.pv.max-t.pv.atual)} · PA ${t.pa} · PAr ${t.par}</span>`:``}</div>
                  <div class="linha compacta">
                    ${T.ativo&&!e.agiu&&e.grupo===T.iniciativa?`<button class="primario" data-acao="abrir-menu-token" data-id="${G(e.tokenId)}" title="Abrir o menu de ações deste token">Menu</button>`:``}
                    <button data-acao="turno" data-id="${G(e.tokenId)}" data-falha="0" title="Concluir turno sem falha: grupo mantém a iniciativa">Sem falha</button>
                    <button data-acao="turno" data-id="${G(e.tokenId)}" data-falha="1" title="Concluir turno com falha: iniciativa passa ao adversário">Com falha</button>
                    <button data-acao="folego-combatente" data-id="${G(e.tokenId)}">Fôlego</button>
                    <button class="mini" data-acao="remover-combatente" data-id="${G(e.tokenId)}" title="Remover do combate">✕</button>
                  </div>
                </div>`}).join(``):`<p class="vazio">Nenhum combatente.</p>`}
    </div>`},r=e?.ficha&&!T.combatentes.some(t=>t.tokenId===e.id)?e:null,i=t.filter(e=>e.id!==r?.id&&!T.combatentes.some(t=>t.tokenId===e.id));return`
  <section class="cartao combate">
    <div class="secao-topo"><h3>${rr} Combate ${T.ativo?`· Rodada ${T.rodada}`:``}</h3>
      <span class="nota">${T.ativo?`iniciativa: ${T.iniciativa===`aliados`?`Aliados`:`Ameaças`}`:`não iniciado`}</span></div>
    <div class="linha">
      ${D?T.ativo?`<button data-acao="encerrar-combate">Encerrar combate</button>`:`<button class="primario" data-acao="iniciar-combate">Iniciar combate</button>`:`<span class="nota">só o mestre inicia/encerra</span>`}
      <button data-acao="nova-rodada" ${T.ativo?``:`disabled`}>Nova rodada</button>
      <button data-acao="passar-iniciativa" ${T.ativo?``:`disabled`}>Passar iniciativa</button>
    </div>
    ${T.pendente?`<div class="aviso">
      Ação pendente: <b>${G(T.pendente.rotulo)}</b> aguardando ${G(T.pendente.aguardando)}${T.pendente.donoNome?` · iniciada por ${G(T.pendente.donoNome)}`:``}${T.pendente.criadaEm?` · ${new Date(T.pendente.criadaEm).toLocaleTimeString(`pt-BR`,{hour:`2-digit`,minute:`2-digit`})}`:``}.
      ${D?`<button data-acao="destravar-pendente">Destravar (mestre)</button>`:`<span class="nota">Se travou, o mestre pode destravar aqui.</span>`}
    </div>`:``}
    ${r?`<div class="linha"><span>Adicionar <b>${G(r.ficha.nome)}</b>:</span>
            <button data-acao="add-combatente" data-id="${G(r.id)}" data-grupo="aliados">+ Aliados</button>
            <button data-acao="add-combatente" data-id="${G(r.id)}" data-grupo="ameacas">+ Ameaças</button>
            <button data-acao="add-combatente" data-id="${G(r.id)}" data-grupo="ameacas" data-chefe="1">+ Chefe</button></div>`:``}
    ${i.length?i.map(e=>`<div class="linha compacta"><span>${G(e.ficha.nome)}</span>
                <button data-acao="add-combatente" data-id="${G(e.id)}" data-grupo="aliados">+ Aliados</button>
                <button data-acao="add-combatente" data-id="${G(e.id)}" data-grupo="ameacas">+ Ameaças</button>
                <button data-acao="add-combatente" data-id="${G(e.id)}" data-grupo="ameacas" data-chefe="1">+ Chefe</button></div>`).join(``):``}
    ${n(`aliados`,`Aliados`)}
    ${n(`ameacas`,`Ameaças`)}
    <p class="nota">Exclamação = pode agir. Clique no token no mapa para abrir o menu de ações; clicar fora devolve a vez ao grupo. Falha não corta o turno: decide para onde a iniciativa vai ao encerrar. Encerrar combate apaga arcos, letras A/R e ícones.</p>
  </section>`}function ri(){let e=[...E].reverse();return`<section class="cartao"><h3>Chat da mesa</h3>
    <p class="nota">Histórico compartilhado e persistente da sala (últimos ${E.length} eventos). Ameaças: só o dano sofrido aparece, sem PV total.</p>
    ${e.length?`<ul class="log chat-log">${e.map(e=>`<li><span class="nota">${new Date(e.quando).toLocaleTimeString(`pt-BR`,{hour:`2-digit`,minute:`2-digit`})} · ${G(e.tipo)}</span><br>${G(e.texto)}</li>`).join(``)}</ul>`:`<p class="vazio">Nenhum evento ainda.</p>`}
  </section>`}function ii(){let e=T.pendente,t=C.find(e=>e.id===z),n=e?C.find(t=>t.id===e.atacanteId):null;if(!e||!t?.ficha||!n?.ficha)return`<section class="cartao menu-token"><p class="vazio">Nenhuma reação pendente.</p>
      <button data-acao="reacao-fechar">Fechar</button></section>`;let r=t.ficha;if(e.aguardando===`critico`)return`<section class="cartao menu-token">
      <div class="secao-topo"><h3>Sucesso Crítico!</h3><span class="nota">${G(n.ficha.nome)}</span></div>
      <p>${G(e.rotulo)} contra ${G(r.nome)}: escolha o efeito do crítico.</p>
      <div class="menu-opcoes">
        <button data-acao="critico-escolher" data-valor="impacto">Impacto <span class="nota">maximiza o dado de dano</span></button>
        <button data-acao="critico-escolher" data-valor="abertura">Abertura <span class="nota">dano normal + Exposto no alvo</span></button>
      </div></section>`;let i=nn(r)-(r.bloqueiosGratisUsados??0),a=r.equipamentos.find(e=>e.kind===`defesa`&&e.equipado&&e.tipoDefesa?.startsWith(`armadura`)),o=!a||a.tipoDefesa===`armadura-leve`?`livre`:`1 PAr/PA ou Dívida`;return`<section class="cartao menu-token">
    <div class="secao-topo"><h3>◎ ${G(r.nome)} é alvo!</h3><span class="nota">PA ${r.pa} · PAr ${r.par} · PM ${r.pm.atual}</span></div>
    <p>${G(n.ficha.nome)} · ${G(e.rotulo)}${e.alvoIds.length>1?` <span class="nota">(área: ${e.resolvidos.length+1} de ${e.alvoIds.length})</span>`:``}</p>
    <div class="menu-opcoes">
      <button data-acao="reacao-escolher" data-defesa="esquiva">Esquivar <span class="nota">CD DES ${r.atributos.DES} · ${o}</span></button>
      <button data-acao="reacao-escolher" data-defesa="bloqueio">Bloquear <span class="nota">acerto automático · dano − d${b(r)??`—`} (mín. 1)${i>0?` · ${i} grátis do escudo`:``}</span></button>
      ${r.talentos.filter(e=>_.some(t=>t.tipo===`reacao`&&t.nome===e.acao)||/rea[çc][ãa]o|quando.*(alvo|atacad|defend)/i.test(e.gatilho)).map(e=>`<button data-acao="reacao-escolher" data-defesa="talento" data-id="${e.id}">${G(e.nome)} <span class="nota">${G(X(e))}${e.teste?` · CD ${e.teste} ${r.atributos[e.teste]}`:``}</span></button>`).join(``)}
      <button data-acao="reacao-escolher" data-defesa="nenhuma">Não reagir <span class="nota">CD DES ${r.atributos.DES}</span></button>
    </div>
    <div class="linha menu-rodape"><button data-acao="reacao-cancelar">Cancelar ação</button></div>
  </section>`}function ai(){let e=T.combatentes.map(e=>{let t=ti(e.tokenId);if(!t)return``;let r=e.grupo===`aliados`||D?`PV ${t.pv.atual}/${t.pv.max} · PM ${t.pm.atual}/${t.pm.max}`:`dano sofrido ${Math.max(0,t.pv.max-t.pv.atual)}`;return`<div class="combatente">
      <div class="combatente-info"><b>${G(e.nome)}</b> <span class="nota">${e.grupo===`aliados`?`Aliado`:`Ameaça`}${e.agiu?` · já agiu`:``}${T.agindoId===e.tokenId?` · agindo`:``}</span>
        <span class="nota">${r} · PA ${t.pa} · PAr ${t.par} · Dívida ${t.divida} · Sangrando ${n(t)} · Cicatrizes ${t.cicatrizes}</span>
        <span class="nota">Condições: ${t.condicoes.length?G(t.condicoes.join(`, `)):`nenhuma`}</span></div>
      ${D?`<div class="linha compacta">${i.map(n=>`<button class="mini-texto ${t.condicoes.includes(n.nome)?`primario`:``}" data-acao="toggle-condicao" data-id="${G(e.tokenId)}" data-condicao="${G(n.nome)}" title="${G(n.efeito)}">${G(n.nome)}</button>`).join(``)}</div>`:``}
    </div>`}).join(``);return`<section class="cartao">
    <h3>Bastidores</h3>
    <p class="nota">O que roda por trás do combate: condições, Dívida Tática, Fôlego e PA/PAr são automáticos e aparecem nos tokens. ${D?`Como mestre, você pode ligar/desligar condições aqui.`:`Somente leitura para jogadores.`}</p>
    ${T.ativo?e||`<p class="vazio">Nenhum combatente.</p>`:`<p class="vazio">Combate não iniciado. Arcos, letras A/R e ícones só aparecem em combate.</p>`}
  </section>`}function oi(){return T.combatentes.find(e=>e.tokenId===R)??null}function si(){let e=C.find(e=>e.id===R),t=oi();if(!e?.ficha||!t||!T.ativo)return`<section class="cartao menu-token"><p class="vazio">Sem combate ativo para este token.</p>
      <button data-acao="menu-cancelar">Fechar</button></section>`;let n=e.ficha,r=e.posicao??{x:0,y:0},i=function(e){return T.combatentes.filter(t=>t.grupo!==e).map(e=>C.find(t=>t.id===e.tokenId)?.posicao).filter(e=>!!e)}(t.grupo),a=n.equipamentos.filter(e=>e.kind===`arma`&&e.equipado&&oe(e.alcance,r,i,H.dpi,H.temGrade,H.tipo)),o=e=>n.talentos.filter(t=>t.acao===e),s=n.talentos.filter(e=>!e.acao),c=`<div class="secao-topo"><h3>${G(n.nome)}</h3>
      <span class="nota">PA ${n.pa} · PAr ${n.par} · PM ${n.pm.atual}</span></div>`,l=T.pendente;if(l&&l.atacanteId===R)return`<section class="cartao menu-token">${c}
      <p>${l.aguardando===`mira`?`◎ <b>${G(l.rotulo)}</b>: clique no token alvo no mapa${l.areaRaioQ?` (área de ${l.areaRaioQ}q a partir dele)`:``}.`:`Aguardando reação do alvo de <b>${G(l.rotulo)}</b>…`}</p>
      <div class="linha menu-rodape"><button data-acao="mira-cancelar">Cancelar</button></div>
    </section>`;let u=`<div class="linha menu-rodape">
      ${V?`<button data-acao="menu-voltar">← Voltar</button>`:``}
      <button data-acao="menu-cancelar">Cancelar</button>
      <button class="primario" data-acao="menu-encerrar-turno">Encerrar turno</button>
    </div>`;if(U)return`<section class="cartao menu-token">${c}
      <p>Mova o token livremente dentro da aura de 6 espaços.</p>
      <p class="nota">Encerrar o movimento gasta ${n.par>0?`1 PAr`:`1 PA`}.</p>
      <div class="linha"><button class="primario grande" data-acao="menu-encerrar-movimento">Encerrar movimento</button>
      <button data-acao="menu-cancelar-movimento">Cancelar</button></div></section>`;if(!V){let e=a.length>0;return`<section class="cartao menu-token">${c}
      <div class="menu-opcoes">
        <button data-acao="menu-cat" data-valor="acoes">Ações</button>
        <button data-acao="menu-cat" data-valor="complexas">Ações Complexas</button>
        <button data-acao="menu-cat" data-valor="reacoes">Reações</button>
        <button data-acao="menu-mover" ${n.pa+n.par>0?``:`disabled`}>Movimento (6q)</button>
        ${s.length?`<button data-acao="menu-cat" data-valor="talentos">Talentos</button>`:``}
      </div>
      ${!e&&H.temGrade?`<p class="nota">Sem alvo no alcance das armas equipadas: Atacar não aparece até se mover.</p>`:``}
      ${u}</section>`}if(V===`reacoes`){let e=n.talentos.filter(e=>_.some(t=>t.tipo===`reacao`&&t.nome===e.acao));return`<section class="cartao menu-token">${c}
      <p class="nota">Reações surgem automaticamente quando você é alvo de um ataque ou talento.</p>
      <div class="menu-opcoes">
        ${_.filter(e=>e.tipo===`reacao`).map(e=>`<button data-acao="menu-acao" data-nome="${G(e.nome)}">${G(e.nome)} <span class="nota">${G(e.custo)}</span></button>`).join(``)}
        ${e.map(e=>`<button data-acao="menu-talento" data-id="${e.id}">${G(e.nome)} <span class="nota">${G(X(e))}</span></button>`).join(``)}
      </div>${u}</section>`}if(V===`talentos`)return`<section class="cartao menu-token">${c}
      <div class="menu-opcoes">${n.talentos.map(e=>`<button data-acao="menu-talento" data-id="${e.id}">${G(e.nome)} <span class="nota">${G(X(e))}${e.alcance?` · ${G(e.alcance)}`:``}</span></button>`).join(``)}
      </div>${u}</section>`;let d=V===`complexas`?`complexa`:`acao`,f=_.filter(e=>e.tipo===d&&e.nome!==`Mover`).filter(e=>e.nome===`Atacar`?a.length>0:e.nome!==`Manobra de Combate`||oe(`Adjacente`,r,i,H.dpi,H.temGrade,H.tipo));return`<section class="cartao menu-token">${c}
    <label class="campo-inline">CD do teste <input id="cd-teste" type="number" value="${A}"></label>
    <div class="menu-opcoes">
      ${f.map(e=>{let t=e.nome===`Atacar`?a.map(e=>`<button class="submenu" data-acao="menu-atacar" data-id="${e.id}">↳ ${G(e.nome)} <span class="nota">d${e.dadoDano} · ${G(e.alcance??``)}</span></button>`).join(``):``,n=o(e.nome).map(e=>`<button class="submenu" data-acao="menu-talento" data-id="${e.id}">↳ ${G(e.nome)} <span class="nota">${G(X(e))}</span></button>`).join(``);return`<button data-acao="menu-acao" data-nome="${G(e.nome)}">${G(e.nome)} <span class="nota">${G(e.custo)}${e.teste?` · ${G(e.teste)}`:``}</span></button>${t}${n}`}).join(``)}
    </div>${u}</section>`}async function ci(e){let t=C.find(t=>t.id===e);t?.ficha&&await S.atualizarFicha(e,`aplicar o Fôlego de Combate`,e=>{let t=ne(e.tipo,e.categoria);Object.assign(e,de(t.pa,t.par,e.divida)),e.bloqueiosGratisUsados=0});let n=T.rodada,r=t?.ficha?.nome??`Combatente`,i=T.combatentes.find(t=>t.tokenId===e)?.falhou??!1;T=await S.atualizarCombate(`encerrar o turno`,t=>{let n=ie(t,e);n.auraMovimentoId=null,n.pendente=null,n.alvosIds=[],Object.assign(t,n)}),U=!1,V=null,await Y(`${r} encerra o turno ${i?`com falha`:`sem falha`} (Fôlego de Combate) — iniciativa com ${f(T.iniciativa)}${T.rodada>n?` · Rodada ${T.rodada} começou`:``}`,`sistema`),R===e&&g.isAvailable&&(await g.player.deselect().catch(()=>void 0),await ce()),await q()}async function li(e){let t=C.find(t=>t.id===e);return t?.ficha&&t.ficha.pa<=0&&T.agindoId===e?(await Y(`${t.ficha.nome} esgotou os PA — turno encerrado, Fôlego de Combate aplicado.`),await ci(e),!0):!1}async function ui(e){let t={...e,id:s(`pend`),aguardando:`mira`,alvoIds:[],resolvidos:[],donoId:g.isAvailable?g.player.id:`demo`,donoNome:g.isAvailable?await g.player.getName().catch(()=>void 0):`demo`,criadaEm:Date.now()};await $(`iniciar a mira da ação`,e=>{e.pendente=t,e.alvosIds=[]}),V=null,Q()}async function di(e){let t=T.pendente?.atacanteId;T=await S.limparPendente(`cancelar a ação pendente`),Q(),e&&t&&g.isAvailable&&z?location.search=ue({menu:t}):Q()}async function ea(e,t,n){let r=T.pendente;if(!r||!z)return;C=await S.listarTokens();let i=C.find(e=>e.id===r.atacanteId),a=C.find(e=>e.id===z);if(!i?.ficha||!a?.ficha){await di(!1);return}let o=structuredClone(i.ficha);if(!r.custosCobrados){if(r.tipo===`ataque`)o.pa=Math.max(0,o.pa-1);else{let e=o.talentos.find(e=>e.id===r.talentoId);o.pm.atual=Math.max(0,o.pm.atual-r.custoPm),e&&(o.pa=Math.max(0,o.pa-e.custoPa),o.par=Math.max(0,o.par-e.custoPar))}}let s=t?a.ficha.talentos.find(e=>e.id===t):void 0,c=cn({atacante:o,alvo:a.ficha,atributo:r.atributo,degrauBase:r.degrauBase,defesa:e,talentoReacao:s,dadoDano:r.dadoDano,area:r.areaRaioQ>0,criticoEscolha:n,rotuloAcao:r.rotulo,testePronto:r.teste?{...r.teste,grau:r.teste.grau}:void 0});if(await S.atualizarFicha(r.atacanteId,`aplicar o resultado da ação`,e=>Object.assign(e,c.atacante)),await S.atualizarFicha(z,`aplicar o resultado da ação`,e=>Object.assign(e,c.alvo)),c.precisaEscolhaCritico&&c.teste){await $(`aguardar a escolha do crítico`,n=>{n.pendente&&(n.pendente.aguardando=`critico`,n.pendente.custosCobrados=!0,n.pendente.defesa=e,n.pendente.talentoReacaoId=t,n.pendente.teste={...c.teste,grau:c.teste.grau})}),await Y(c.eventos.join(` · `),`rolagem`),await q();return}await Y(c.eventos.join(` · `),c.danoFinal>0?`dano`:`rolagem`),await ta(r.atacanteId,r.tipo===`ataque`?`Atacar`:r.rotulo,c.falhou);let l=[...r.resolvidos,z],u=r.alvoIds.filter(e=>!l.includes(e));if(u.length){await $(`avançar para o próximo alvo da área`,e=>{e.pendente&&(e.pendente.resolvidos=l,e.pendente.custosCobrados=!0,e.pendente.aguardando=`reacao`,e.pendente.teste=void 0,e.alvosIds=u)}),location.search=ue({reacao:u[0]});return}T=await S.limparPendente(`concluir a ação pendente`),await q();let d=await li(r.atacanteId);!d&&g.isAvailable?location.search=ue({menu:r.atacanteId}):d||Q()}async function ta(e,t,n){await $(`registrar o resultado do teste`,r=>{let i=r.combatentes.find(t=>t.tokenId===e);i&&(n&&(i.falhou=!0),i.repetidas=[...i.repetidas??[],t])})}function na(e,t,n){let r=t.split(`.`),i=e;for(let e of r.slice(0,-1))i=i[e];i[r[r.length-1]]=n}async function $(e,t){T=await S.atualizarCombate(e,t),Q()}function ra(){let e=W.querySelector(`#sel-token`);e?.addEventListener(`change`,()=>{w=e.value,j=N=M=O=null,F=``,I=null,Q()}),W.querySelectorAll(`[data-campo]`).forEach(e=>{e.addEventListener(`change`,async()=>{let t=e.dataset.campo,n=e.type===`number`?Number(e.value):e.value;await J(e=>na(e,t,n))}),e.addEventListener(`click`,e=>e.stopPropagation())}),W.querySelectorAll(`[data-criacao]`).forEach(e=>{e.addEventListener(`change`,()=>{if(!I)return;let t=e.dataset.criacao;I[t]=e.type===`number`?Number(e.value):e.value,Q()})}),W.querySelectorAll(`[data-criacao-atr]`).forEach(e=>{e.addEventListener(`change`,()=>{I&&(I.atributos[e.dataset.criacaoAtr]=Number(e.value),Q())})}),W.querySelectorAll(`[data-criacao-talento]`).forEach(e=>{e.addEventListener(`change`,()=>{if(!I)return;let t=I.talentos[Number(e.dataset.criacaoTalento)];t[e.dataset.sub]=e.type===`number`?Number(e.value):e.value,Q()})}),W.querySelectorAll(`[data-talento]`).forEach(e=>{e.addEventListener(`change`,async()=>{let t=e.dataset.talento,n=e.dataset.sub,r=e.type===`checkbox`?e.checked:e.type===`number`?Number(e.value):e.value;await J(e=>{let i=e.talentos.find(e=>e.id===t);i&&(i[n]=r)})})}),W.querySelectorAll(`[data-equip]`).forEach(e=>{e.addEventListener(`change`,async()=>{let t=e.dataset.equip,n=e.dataset.sub,r=e.type===`number`?Number(e.value):e.value;n===`dadoBloqueio`&&r===0&&(r=null),await J(e=>{let i=e.equipamentos.find(e=>e.id===t);i&&(i[n]=r)})})}),W.querySelectorAll(`[data-modulo-catalogo]`).forEach(e=>{e.addEventListener(`change`,async()=>{if(!e.value)return;let t=e.dataset.moduloCatalogo;await J(n=>{let r=n.equipamentos.find(e=>e.id===t);if(!r)return;let i=dr(r).find(t=>t.nome===e.value);i&&!r.modulos.some(e=>e.nome===i.nome)&&r.modulos.push({...i})})})});let t=W.querySelector(`#cd-teste`);t?.addEventListener(`change`,()=>A=Number(t.value)||10);let n=W.querySelector(`[data-acao-fundo]`);n?.addEventListener(`click`,e=>{e.target===n&&(P=!1,Q())}),W.querySelectorAll(`[data-acao]`).forEach(e=>e.addEventListener(`click`,()=>{ia(e).catch(e=>{console.error(`[Degraus] ação falhou`,e),F=e instanceof Error?e.message:String(e),Q()})}))}async function ia(e){let n=e.dataset.acao,r=ir();switch(n){case`abrir-referencia`:P=!0,Q();return;case`fechar-referencia`:P=!1,Q();return;case`criacao-tipo`:I&&(I.tipo=e.dataset.valor,Q());return;case`criar-ficha-guiada`:if(!r||!I)return;if(W.querySelectorAll(`[data-criacao]`).forEach(e=>{I[e.dataset.criacao]=e.type===`number`?Number(e.value):e.value}),W.querySelectorAll(`[data-criacao-atr]`).forEach(e=>{I.atributos[e.dataset.criacaoAtr]=Number(e.value)}),W.querySelectorAll(`[data-criacao-talento]`).forEach(e=>{let t=I.talentos[Number(e.dataset.criacaoTalento)];t&&(t[e.dataset.sub]=e.type===`number`?Number(e.value):e.value)}),L=ut(I),Object.keys(L).length){Q(),requestAnimationFrame(()=>{(W.querySelector(`.erro-resumo`)??W.querySelector(`.erro`))?.scrollIntoView({behavior:`smooth`,block:`center`})});return}await S.substituirFicha(r.id,dt(I)),I=null,await q();return;case`criar-invocado`:if(!r)return;await S.substituirFicha(r.id,l()),I=null,await q();return;case`res`:{let t=e.dataset.campo,n=Number(e.dataset.delta);await J(e=>{let r=t.split(`.`).reduce((e,t)=>e[t],e);na(e,t,Math.max(0,r+n))});return}case`cicatriz`:if(!D)return;await J(t=>{t.cicatrizes=Math.max(0,Math.min(h.cicatrizesMax,t.cicatrizes+Number(e.dataset.delta)))});return;case`abrir-atributo`:{let t=e.dataset.atr;O=O===t?null:t,Q();return}case`fechar-atributo`:O=null,Q();return;case`degrau`:{let t=e.dataset.atr;k[t]=Math.max(-4,Math.min(4,k[t]+Number(e.dataset.delta))),Q();return}case`degrau-exato`:{let t=e.dataset.atr;k[t]=Math.max(-4,Math.min(4,Number(e.dataset.valor))),Q();return}case`rolar-teste`:{if(!r?.ficha)return;let t=e.dataset.atr,n=ot(k[t],r.ficha.atributos[t],A),i=n.degrau===0?`base`:n.degrau>0?`+${n.degrau} vantagem`:`${n.degrau} desvantagem`,a=`${r.ficha.nome} · ${t} (${i}, ${n.rotuloDados}): [${n.dados.join(`, `)}] ${K(n.modificador)} = ${n.total} vs CD ${n.cd} — ${at[n.grau]}`;j={atr:t,texto:a,grau:n.grau},await Y(a);return}case`abrir-talento`:M=M===e.dataset.id?null:e.dataset.id,F=``,Q();return;case`add-talento`:{let e=d(`Novo talento`);await J(t=>t.talentos.push(e)),M=e.id,Q();return}case`remover-talento`:await J(t=>{t.talentos=t.talentos.filter(t=>t.id!==e.dataset.id)});return;case`usar-talento`:{if(!r?.ficha)return;let t=r.ficha.talentos.find(t=>t.id===e.dataset.id);if(!t)return;let n=0;if(t.escalavel){let e=Math.max(0,h.tetoPmTalento-t.custoPm),r=window.prompt(`Talento escalável (+*): quantos PM extras? (0 a ${e}, teto ${h.tetoPmTalento} PM)`,`0`);if(r===null)return;n=Math.max(0,Math.min(e,Math.trunc(Number(r)||0)))}let i=t.custoPm+n,a=r.ficha;if(a.pm.atual<i||a.pa<t.custoPa||a.par<t.custoPar){F=`Saldo insuficiente para ${t.nome} (custa ${i} PM${t.custoPa?` · ${t.custoPa} PA`:``}${t.custoPar?` · ${t.custoPar} PAr`:``}; PM ${a.pm.atual} · PA ${a.pa} · PAr ${a.par}).`,Q();return}F=``,await J(e=>{e.pm.atual-=i,e.pa-=t.custoPa,e.par-=t.custoPar}),await Y(`${a.nome} usa ${t.nome} (${i} PM${n?`, +${n} escalado`:``}${t.custoPa?` · ${t.custoPa} PA`:``}${t.custoPar?` · ${t.custoPar} PAr`:``})${t.teste?` — alvo testa ${t.teste}`:``}`,`talento`);return}case`abrir-equip`:N=N===e.dataset.id?null:e.dataset.id,Q();return;case`add-equip`:{let t=e.dataset.kind,n=t===`arma`?c(`arma-leve`):t===`defesa`?c(`armadura-leve`):{id:s(`eq`),kind:`item`,nome:`Novo item`,equipado:!1,modulos:[],quantidade:1,descricao:``};t!==`item`&&(n.nome=t===`arma`?`Nova arma`:`Nova defesa`),await J(e=>e.equipamentos.push(n)),N=n.id,Q();return}case`remover-equip`:await J(t=>{t.equipamentos=t.equipamentos.filter(t=>t.id!==e.dataset.id)});return;case`equipar`:await J(t=>{let n=t.equipamentos.find(t=>t.id===e.dataset.id);n&&(n.equipado=!n.equipado)});return;case`remover-modulo`:await J(t=>{t.equipamentos.find(t=>t.id===e.dataset.id)?.modulos.splice(Number(e.dataset.idx),1)});return;case`add-modulo-custom`:{let t=W.querySelector(`#modulo-custom-${e.dataset.id}`)?.value.trim();if(!t)return;await J(n=>{let r=n.equipamentos.find(t=>t.id===e.dataset.id);r&&!r.modulos.some(e=>e.nome===t)&&r.modulos.push({nome:t,efeito:`Módulo personalizado`,personalizado:!0})});return}case`rolar-dano-equip`:{if(!r?.ficha)return;let t=r.ficha.equipamentos.find(t=>t.id===e.dataset.id);if(!t?.dadoDano)return;let n=ct(t.dadoDano,!1);await Y(`${r.ficha.nome} · dano de ${t.nome} d${n.faces}: ${n.bruto}${n.pisoAplicado?` → ${n.final} (Piso de Dano)`:` = ${n.final}`}`);return}case`rolar-bloqueio-equip`:{if(!r?.ficha)return;let t=r.ficha.equipamentos.find(t=>t.id===e.dataset.id);if(!t?.dadoBloqueio)return;await Y(`${r.ficha.nome} · bloqueio de ${t.nome} d${t.dadoBloqueio}: ${y(t.dadoBloqueio)} (dano sofrido = máx(1, dano − bloqueio))`);return}case`rolar-riqueza`:{if(!r?.ficha)return;let e=r.ficha,t=y(e.dadoRiqueza),n=lt(e.dadoRiqueza,t),i=`${e.nome} · Dado de Riqueza d${e.dadoRiqueza}: ${t}`;t===1&&(i+=n.esgotou?e.riqueza<=1?` — recursos esgotados!`:` — perde 1 Nível de Riqueza!`:` — dado deteriora para d${n.dado}`,await J(e=>{e.dadoRiqueza=n.dado,n.esgotou&&e.riqueza>1&&--e.riqueza})),await Y(i);return}case`iniciar-combate`:await $(`iniciar o combate`,e=>{e.ativo=!0,e.rodada=1,e.combatentes.forEach(e=>e.agiu=!1)}),await Y(`Combate iniciado — Rodada 1, iniciativa: ${T.iniciativa===`aliados`?`Aliados`:`Ameaças`}`,`sistema`);return;case`encerrar-combate`:await $(`encerrar o combate`,e=>{e.ativo=!1,e.agindoId=null,e.alvosIds=[],e.pendente=null,e.auraMovimentoId=null}),await Y(`Combate encerrado pelo mestre.`,`sistema`);return;case`aba`:B=e.dataset.valor,Q();return;case`toggle-condicao`:{if(!D)return;let t=C.find(t=>t.id===e.dataset.id);if(!t?.ficha)return;let n=e.dataset.condicao;await S.atualizarFicha(t.id,`alterar condição`,e=>{e.condicoes=e.condicoes.includes(n)?e.condicoes.filter(e=>e!==n):[...e.condicoes,n]}),await q();return}case`menu-cat`:V=e.dataset.valor,Q();return;case`menu-voltar`:V=null,Q();return;case`menu-cancelar`:V=null,U=!1,T=await S.devolverVez(),g.isAvailable&&(await g.player.deselect().catch(()=>void 0),await ce()),Q();return;case`menu-mover`:if(!R)return;U=!0,await $(`mostrar a aura de movimento`,e=>e.auraMovimentoId=R),Q();return;case`menu-cancelar-movimento`:U=!1,await $(`esconder a aura de movimento`,e=>e.auraMovimentoId=null),Q();return;case`menu-encerrar-movimento`:{if(!R||!C.find(e=>e.id===R)?.ficha)return;U=!1,await $(`encerrar o movimento`,e=>e.auraMovimentoId=null);let e=null,t=await S.atualizarFicha(R,`cobrar o movimento`,t=>{(e=ae(t.pa,t.par))&&(t.pa=e.pa,t.par=e.par)});if(!e){F=`Sem PA/PAr para mover.`,Q();return}await Y(`${t.nome} se move (gasta 1 ${e.gasto}).`),await q(),await li(R);return}case`menu-encerrar-turno`:R&&await ci(R);return;case`menu-atacar`:{if(!R)return;let t=C.find(e=>e.id===R);if(!t?.ficha)return;let n=t.ficha.equipamentos.find(t=>t.id===e.dataset.id);if(!n?.dadoDano||t.ficha.pa<1){F=`Sem PA para atacar.`,Q();return}let r=(oi()?.repetidas??[]).includes(`Atacar`);await ui({tipo:`ataque`,atacanteId:R,rotulo:`Atacar com ${n.nome}`,atributo:n.atributo??`FOR`,dadoDano:n.dadoDano,areaRaioQ:0,degrauBase:r?-1:0,custoPm:0});return}case`mira-cancelar`:await di(!1);return;case`reacao-cancelar`:await di(!0);return;case`reacao-fechar`:g.isAvailable&&await ce();return;case`reacao-escolher`:await ea(e.dataset.defesa,e.dataset.id);return;case`critico-escolher`:{let t=T.pendente;t&&await ea(t.defesa??`esquiva`,t.talentoReacaoId,e.dataset.valor);return}case`menu-acao`:{if(!R)return;let n=C.find(e=>e.id===R);if(!n?.ficha)return;let r=e.dataset.nome,i=_.find(e=>e.nome===r);if(!i)return;let a=structuredClone(n.ficha),o=0,s=0;if(i.tipo===`complexa`?a.pa>=2?o=2:(o=1,s=1):i.tipo===`reacao`&&a.par>=1?s=1:o=1,a.pa<o||a.par<s){F=`Sem PA/PAr para ${r}.`,Q();return}await S.atualizarFicha(R,`cobrar ${r}`,e=>{e.pa=Math.max(0,e.pa-o),e.par=Math.max(0,e.par-s)});let c=`${a.nome} usa ${r} (${[o?`${o} PA`:``,s?`${s} PAr`:``].filter(Boolean).join(` + `)})`;if(i.teste){let e=i.teste.split(` `)[0];if(t.includes(e)){let t=ot((oi()?.repetidas??[]).includes(r)?-1:0,a.atributos[e],A);await ta(R,r,t.grau===`falha`||t.grau===`falha-critica`),c+=`: ${e} [${t.dados.join(`, `)}] ${K(t.modificador)} = ${t.total} vs CD ${t.cd} — ${at[t.grau]}`}}await Y(c),V=null,await q(),i.tipo!==`reacao`&&await li(R);return}case`menu-talento`:{if(!R)return;let t=C.find(e=>e.id===R);if(!t?.ficha)return;let n=t.ficha.talentos.find(t=>t.id===e.dataset.id);if(!n)return;let r=0;if(n.escalavel){let e=Math.max(0,h.tetoPmTalento-n.custoPm),t=window.prompt(`Talento escalável (+*): quantos PM extras? (0 a ${e})`,`0`);if(t===null)return;r=Math.max(0,Math.min(e,Math.trunc(Number(t)||0)))}let i=n.custoPm+r,a=t.ficha;if(a.pm.atual<i||a.pa<n.custoPa||a.par<n.custoPar){F=`Saldo insuficiente para ${n.nome}.`,Q();return}let o=un(n.alcance);if(n.teste||o>0){await ui({tipo:`talento`,atacanteId:R,rotulo:n.nome,atributo:n.teste||`INT`,dadoDano:dn(n),areaRaioQ:o,degrauBase:0,custoPm:i,talentoId:n.id});return}await S.atualizarFicha(R,`cobrar ${n.nome}`,e=>{e.pm.atual=Math.max(0,e.pm.atual-i),e.pa=Math.max(0,e.pa-n.custoPa),e.par=Math.max(0,e.par-n.custoPar)}),await Y(`${a.nome} usa ${n.nome} (${i} PM${r?`, +${r} escalado`:``}${n.custoPa?` · ${n.custoPa} PA`:``}${n.custoPar?` · ${n.custoPar} PAr`:``})`,`talento`),V=null,await q(),await li(R);return}case`nova-rodada`:await $(`virar a rodada`,e=>{e.rodada+=1,e.combatentes.forEach(e=>e.agiu=!1)}),await Y(`Rodada ${T.rodada} — iniciativa: ${T.iniciativa===`aliados`?`Aliados`:`Ameaças`}`,`sistema`);return;case`passar-iniciativa`:await $(`passar a iniciativa`,e=>e.iniciativa=e.iniciativa===`aliados`?`ameacas`:`aliados`),await Y(`Iniciativa passada para ${f(T.iniciativa)} (Rodada ${T.rodada}).`,`sistema`);return;case`add-combatente`:{let t=C.find(t=>t.id===e.dataset.id);if(!t?.ficha)return;let n={tokenId:t.id,nome:t.ficha.nome,grupo:e.dataset.grupo,agiu:!1,chefe:e.dataset.chefe===`1`||t.ficha.categoria===`chefe`||void 0};await $(`adicionar combatente`,e=>e.combatentes.push(n));return}case`remover-combatente`:await $(`remover combatente`,t=>t.combatentes=t.combatentes.filter(t=>t.tokenId!==e.dataset.id));return;case`abrir-menu-token`:{let t=e.dataset.id;T=await S.marcarAgindo(t),Q(),g.isAvailable&&!await et(t,{menu:t})&&(F=`O menu do token não abriu; tente Agir no botão direito.`,Q());return}case`destravar-pendente`:{if(!D||!T.pendente)return;let e=T.pendente.rotulo;T=await S.limparPendente(`destravar a ação pendente`),await Y(`O mestre destravou a ação pendente (${e}).`,`sistema`),Q();return}case`turno`:{let t=e.dataset.falha===`1`,n=e.dataset.id,r=T.combatentes.find(e=>e.tokenId===n),i=T.rodada;await $(`concluir o turno pelo painel`,e=>{let r=e.combatentes.find(e=>e.tokenId===n);r&&(r.agiu=!0,e.iniciativa=t?r.grupo===`aliados`?`ameacas`:`aliados`:r.grupo,e.agindoId===n&&(e.agindoId=null),e.combatentes.length&&e.combatentes.every(e=>e.agiu)&&(e.rodada+=1,e.combatentes.forEach(e=>e.agiu=!1)))}),r&&await Y(tt(r.nome,t,T.iniciativa,i,T.rodada),`sistema`);return}case`folego-combatente`:{let t=C.find(t=>t.id===e.dataset.id);if(!t?.ficha)return;await S.atualizarFicha(t.id,`aplicar o Fôlego de Combate`,e=>{let t=ne(e.tipo,e.categoria);Object.assign(e,de(t.pa,t.par,e.divida)),e.bloqueiosGratisUsados=0}),await q()}}}function aa(){let e=document.activeElement;return!!e&&[`INPUT`,`TEXTAREA`,`SELECT`].includes(e.tagName)}async function oa(){if(Q(),D=await S.ehGM(),H=await S.getGrade(),T=await S.getCombate(),E=await S.getChat(),S.onCombateChange(e=>{T=e,aa()||Q()}),S.onChatChange(e=>{E=e,aa()||Q()}),S.onTokensChange(()=>void q().catch(e=>console.warn(`[Degraus] recarregar tokens falhou`,e))),g.isAvailable&&!R&&!z&&g.player.onChange(e=>{let t=e.selection;t?.length===1&&C.some(e=>e.id===t[0])&&w!==t[0]&&(w=t[0],aa()||Q())}),await q(),R&&T.ativo&&T.agindoId===R){let e=T.combatentes.find(e=>e.tokenId===R),t=C.find(e=>e.id===R);if(e&&t?.ficha&&n(t.ficha)>0&&e.sangramentoRodada!==T.rodada){let{ficha:e,eventos:n}=ln(t.ficha);await S.atualizarFicha(R,`cobrar o Sangrando`,t=>Object.assign(t,e)),await $(`marcar o Sangrando cobrado na rodada`,e=>{let t=e.combatentes.find(e=>e.tokenId===R);t&&(t.sangramentoRodada=e.rodada)});for(let e of n)await Y(e,`condicao`);await q()}}}async function sa(){try{await oa()}catch(e){console.error(`[Degraus] falha ao abrir o painel`,e),F=`Falha ao abrir o painel: ${e instanceof Error?e.message:String(e)}`,Q()}}g.isAvailable?g.onReady(()=>void sa()):sa();
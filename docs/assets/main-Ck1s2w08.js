import{$ as e,D as t,E as n,G as r,H as i,I as a,J as o,M as s,P as c,Q as l,S as u,U as d,V as f,W as p,X as m,Y as h,Z as g,a as ee,at as _,b as te,c as ne,d as re,et as ie,g as ae,i as oe,it as se,l as ce,m as le,n as ue,nt as de,o as et,ot as tt,p as nt,q as rt,r as it,rt as at,s as ot,st as v,t as st,tt as ct,x as lt,y as ut}from"./ataque-logic-C3lEZEte.js";var dt=[{degrau:-4,dados:[4,4],rotulo:`2d4`},{degrau:-3,dados:[4,6],rotulo:`1d4+1d6`},{degrau:-2,dados:[6,6],rotulo:`2d6`},{degrau:-1,dados:[6,8],rotulo:`1d6+1d8`},{degrau:0,dados:[8,8],rotulo:`2d8`},{degrau:1,dados:[8,10],rotulo:`1d8+1d10`},{degrau:2,dados:[10,10],rotulo:`2d10`},{degrau:3,dados:[10,12],rotulo:`1d10+1d12`},{degrau:4,dados:[12,12],rotulo:`2d12`}];function en(e){return Math.max(-4,Math.min(4,Math.trunc(e)||0))}function tn(e){let t=dt[en(e)+4];return{dados:[...t.dados],rotulo:t.rotulo}}function nn(e){return e-10}var rn={critico:`Sucesso Crítico`,sucesso:`Sucesso`,falha:`Falha`,"falha-critica":`Falha Crítica`};function y(e,t=Math.random){return 1+Math.floor(t()*e)}function an(e,t,n,r=Math.random){let i=en(e),{dados:a,rotulo:o}=tn(i),s=a.map(e=>y(e,r)),c=nn(t),l=s.reduce((e,t)=>e+t,0)+c;return{degrau:i,rotuloDados:o,dados:s,modificador:c,total:l,cd:n,grau:function(e,t){return e>=t+4?`critico`:e>=t?`sucesso`:e<=t-4?`falha-critica`:`falha`}(l,n)}}function on(e,t){let n=Math.floor(t/2);return e<n?n:e}function sn(e,t,n=Math.random){let r=y(e,n),i=t?r:on(r,e);return{faces:e,bruto:r,final:i,pisoAplicado:i!==r,area:t}}function cn(e,t){return t===1?e>4?{dado:e-2,esgotou:!1}:{dado:4,esgotou:!0}:{dado:e,esgotou:!1}}function ln(t){let n={};t.nome.trim()||(n.nome=`Dê um nome.`);let r=m.find(e=>e.nome===t.ancestralidade);r||(n.ancestralidade=`Escolha a ancestralidade.`);let i=0;for(let e of a){let a=t.atributos[e];i+=a,(!Number.isInteger(a)||a<_.atributoMinCriacao||a>_.atributoMaxCriacao)&&(n[`atr-${e}`]=`${e} entre ${_.atributoMinCriacao} e ${_.atributoMaxCriacao} na criação.`),r?.restrito===e&&a>10&&(n[`atr-${e}`]=`${e} é o atributo restrito de ${r.nome}: não recebe bônus (máx. 10).`)}return i!==_.somaAtributosCriacao&&(n.atributos=`Distribua exatamente ${_.somaAtributosCriacao} pontos (base 10 + 1 livre; ajuste −1/+1 é neutro). Atual: ${i}.`),at.includes(t.origem)||(n.origem=`Escolha a origem.`),se.includes(t.profissao)||(n.profissao=`Escolha a profissão.`),(!Number.isInteger(t.nivel)||t.nivel<1||t.nivel>_.nivelMax)&&(n.nivel=`Nível entre 1 e ${_.nivelMax}.`),t.talentos.forEach((e,t)=>{e.nome.trim()||(n[`talento-${t}`]=t===0?`Nomeie o talento de ancestralidade.`:`Nomeie o talento geral.`),(e.custoPm<0||e.custoPm>_.tetoPmTalento)&&(n[`talento-${t}-pm`]=`Custo entre 0 e ${_.tetoPmTalento} PM.`)}),e.some(e=>e.id===t.kitId)||(n.kit=`Escolha um kit inicial.`),n}function un(t){let n=p(t.nome.trim());n.tipo=t.tipo,n.categoria=t.tipo===`ameaca`?t.categoria:void 0,n.ancestralidade=t.ancestralidade,n.origem=t.origem,n.profissao=t.profissao,n.nivel=t.nivel,n.atributos={...t.atributos};let r=tt(t.atributos,t.nivel,n.categoria);n.pv={atual:r.pv,max:r.pv},n.pm={atual:r.pm,max:r.pm};let a=n.categoria?g[n.categoria]:null;return n.pa=a?.pa??2,n.par=a?.par??1,n.riqueza=_.riquezaInicial,n.dadoRiqueza=_.dadoRiquezaInicial,n.talentos=t.talentos.map(e=>({...e})),n.equipamentos=(e.find(e=>e.id===t.kitId)??e[0]).itens.map(i),n}function dn(e){return e.equipamentos.find(e=>e.kind===`defesa`&&e.equipado&&e.tipoDefesa?.startsWith(`armadura`))}function er(e){return e.equipamentos.find(e=>e.kind===`defesa`&&e.equipado&&e.tipoDefesa?.startsWith(`escudo`))}function tr(e){let t=er(e);return t?.tipoDefesa===`escudo-pesado`?2:+!!t}function b(e){return dn(e)?.dadoBloqueio??er(e)?.dadoBloqueio??null}function nr(e,t,n){if(t===`nenhuma`)return{pa:0,par:0,divida:0,gratuito:!0,rotulo:`sem reação`};if(t===`talento`&&n){let t={pa:0,par:0,divida:0,gratuito:!1,rotulo:`${n.custoPm} PM`};e.pm.atual=Math.max(0,e.pm.atual-n.custoPm);for(let r=0;r<n.custoPar;r++)rr(e,t,!0);for(let r=0;r<n.custoPa;r++)rr(e,t,!1);return n.custoPa&&(t.rotulo+=` · ${n.custoPa} PA`),n.custoPar&&(t.rotulo+=` · ${n.custoPar} PAr`),t}if(t===`esquiva`){let t=dn(e);if(!t||t.tipoDefesa===`armadura-leve`)return{pa:0,par:0,divida:0,gratuito:!0,rotulo:`esquiva livre`}}if(t===`bloqueio`){let t=tr(e),n=e.bloqueiosGratisUsados??0;if(n<t)return e.bloqueiosGratisUsados=n+1,{pa:0,par:0,divida:0,gratuito:!0,rotulo:`bloqueio grátis do escudo`}}let r={pa:0,par:0,divida:0,gratuito:!1,rotulo:``};return rr(e,r,!0),r.rotulo=r.par?`1 PAr`:r.pa?`1 PA`:`1 Dívida Tática`,r}function rr(e,t,n){n&&e.par>0?(--e.par,t.par+=1):e.pa>0?(--e.pa,t.pa+=1):e.par>0?(--e.par,t.par+=1):(e.divida+=1,t.divida+=1)}function ir(e,t){let n=0,r=[],i=t.condicoes.includes(`Exposto`);return i&&(n+=1,r.push(`vantagem: alvo Exposto`)),t.condicoes.includes(`Caído`)&&(n+=1,r.push(`vantagem: alvo Caído`)),t.condicoes.includes(`Flanqueado`)&&(n+=1,r.push(`vantagem: alvo Flanqueado`)),e.condicoes.includes(`Caído`)&&(--n,r.push(`desvantagem: atacante Caído`)),{delta:n,notas:r,consomeExposto:i}}function ar(e,t,n){if(t<=0)return;let r=e.pv.atual;e.pv.atual=Math.max(0,e.pv.atual-t),n.push(`${e.nome} sofre ${t} de dano`),r>0&&e.pv.atual===0&&(e.condicoes.includes(`Fora de Combate`)||e.condicoes.push(`Fora de Combate`),e.cicatrizes<3&&(e.cicatrizes+=1),n.push(`${e.nome} cai Fora de Combate e ganha 1 Cicatriz (${e.cicatrizes}/3)`))}function or(e){let t=e.rng??Math.random,n=structuredClone(e.atacante),r=structuredClone(e.alvo),i=[],a=nr(r,e.defesa,e.talentoReacao),o=ir(n,r);if(o.consomeExposto&&(r.condicoes=r.condicoes.filter(e=>e!==`Exposto`)),e.defesa===`bloqueio`){let o=e.dadoDano??6,s=y(o,t),c=e.area?s:on(s,o),l=b(r),u=l?y(l,t):0,d=Math.max(1,c-u);return i.push(`${n.nome} · ${e.rotuloAcao} contra ${r.nome}: bloqueio (${a.rotulo}) — dano d${o} ${s}${c===s?``:` → ${c} (Piso)`} − bloqueio ${u} = ${d}`),ar(r,d,i),{atacante:n,alvo:r,teste:null,grau:null,acertou:!0,falhou:!1,danoBruto:s,danoFinal:d,bloqueio:u,custoReacao:a,eventos:i,precisaEscolhaCritico:!1}}let s=function(e,t,n){return t===`talento`&&n?.teste?e.atributos[n.teste]:e.atributos.DES}(r,e.defesa,e.talentoReacao),c=e.testePronto??an(e.degrauBase+o.delta,n.atributos[e.atributo],s,t),l=c.grau,u=l===`falha`||l===`falha-critica`,d=e.defesa===`esquiva`?`Esquiva CD ${s}`:e.defesa===`talento`?`${e.talentoReacao?.nome??`talento de reação`} CD ${s}`:`CD ${s}`;if(i.push(`${n.nome} · ${e.rotuloAcao} contra ${r.nome} (${d}${o.notas.length?`; ${o.notas.join(`, `)}`:``}): [${c.dados.join(`, `)}] ${c.modificador>=0?`+`:``}${c.modificador} = ${c.total} — ${rn[l]}`),l===`falha-critica`&&e.defesa===`esquiva`&&(n.condicoes.includes(`Exposto`)||n.condicoes.push(`Exposto`),i.push(`Esquiva Crítica: ${n.nome} fica Exposto`)),l===`critico`&&e.dadoDano&&!e.criticoEscolha)return{atacante:n,alvo:r,teste:c,grau:l,acertou:!0,falhou:!1,danoBruto:0,danoFinal:0,bloqueio:null,custoReacao:a,eventos:i,precisaEscolhaCritico:!0};let f=0,p=0,m=!u||!!e.area;if(e.dadoDano&&m){let n=e.dadoDano;l===`critico`&&e.criticoEscolha===`impacto`?(p=f=n,i.push(`Impacto: dano maximizado d${n} = ${n}`)):(f=y(n,t),p=e.area?f:on(f,n),e.area&&u?(p=Math.floor(p/2),i.push(`Área: esquiva reduz o dano à metade (${f} → ${p})`)):i.push(`Dano d${n}: ${f}${p===f?` = ${p}`:` → ${p} (Piso)`}`)),l===`critico`&&e.criticoEscolha===`abertura`&&(r.condicoes.includes(`Exposto`)||r.condicoes.push(`Exposto`),i.push(`Abertura: ${r.nome} fica Exposto`)),ar(r,p,i)}else u&&i.push(`${r.nome} evita o golpe`);return{atacante:n,alvo:r,teste:c,grau:l,acertou:!u,falhou:u,danoBruto:f,danoFinal:p,bloqueio:null,custoReacao:a,eventos:i,precisaEscolhaCritico:!1}}function sr(e){let t=structuredClone(e),n=[],i=r(t);return i>0&&t.pv.atual>0&&(n.push(`${t.nome} sangra no início do turno (${i} marca${i>1?`s`:``})`),ar(t,i,n)),{ficha:t,eventos:n}}function cr(e){let t=(e??``).toLowerCase(),n=t.match(/[áa]rea[^0-9]*(\d+)\s*q/)??t.match(/raio[^0-9]*(\d+)\s*q/);return n?Number(n[1]):0}function lr(e){let t=e.efeito.match(/1d(\d+)/i);return t?Number(t[1]):void 0}var ur=new URLSearchParams(location.search),x=re(),S=[],C=ur.get(`token`),w=f(),T=[],E=!1,D=null,O={FOR:0,DES:0,INT:0,VON:0},k=10,A=null,j=null,M=null,dr=!1,N=``,P=null,ei=null,F={},I=ur.get(`menu`),L=ur.get(`reacao`),R=ur.get(`aba`)===`iniciativa`?`iniciativa`:`ficha`,z=null,B={dpi:150,temGrade:!0,tipo:`SQUARE`},V=!1,H=document.getElementById(`app`),ti=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/></svg>`,ni=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 4.5v15z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>`,ri=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4l11 11M20 4L9 15M4 4v4M4 4h4M20 4v4M20 4h-4M14 14l4 4M10 14l-4 4"/></svg>`;function U(e){return String(e??``).replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`).replaceAll(`"`,`&quot;`)}function ii(){return S.find(e=>e.id===C)??S[0]??null}function W(e){return e>=0?`+${e}`:`${e}`}async function G(){S=await x.listarTokens(),!C&&S.length&&(C=S[0].id),S.length&&N.startsWith(`Parte do painel`)&&(N=``),X()}async function K(e){let t=ii();t?.ficha&&(t.ficha=await x.atualizarFicha(t.id,`salvar a ficha`,e),X())}async function q(e,t=`rolagem`){await x.registrarEvento(e,t),T=await x.getChat(),X()}function J(e){let t=[];return e.custoPm&&t.push(`${e.custoPm} PM${e.escalavel?` +*`:``}`),e.custoPa&&t.push(`${e.custoPa} PA`),e.custoPar&&t.push(`${e.custoPar} PAr`),t.length?t.join(` · `):`passivo`}function ai(e,t,n=`— escolher —`){return`<option value="">${n}</option>`+e.map(e=>`<option ${e===t?`selected`:``}>${U(e)}</option>`).join(``)}function Y(e){return F[e]?`<p class="erro">${U(F[e])}</p>`:``}function X(){let e=ii();L?(H.innerHTML=ia(),so()):I?(H.innerHTML=la(),so()):(H.innerHTML=`
    <header class="topo">
      <div class="topo-linha">
        <h1 class="titulo">Degraus de Dados</h1>
        <button class="botao-icone" data-acao="abrir-referencia" title="Referência rápida v1.6">${ni}<span>Referência</span></button>
      </div>
      ${x.demo?`<p class="nota demo">Modo demo (fora do Owlbear)${E?` · <span class="selo-chefe">GM</span>`:``}</p>`:E?`<p class="nota"><span class="selo-chefe">Mestre</span></p>`:``}
      <label class="campo"><span>Personagem</span>
        <select id="sel-token">
          ${S.length?S.map(t=>`<option value="${U(t.id)}" ${e?.id===t.id?`selected`:``}>${U(t.ficha?.nome??t.nome)}${t.ficha?``:` (sem ficha)`}</option>`).join(``):`<option>Nenhum token na cena</option>`}
        </select>
      </label>
    </header>
    <nav class="abas">
      <button data-acao="aba" data-valor="ficha" class="${R===`ficha`?`ativa`:``}">Ficha</button>
      <button data-acao="aba" data-valor="iniciativa" class="${R===`iniciativa`?`ativa`:``}">Iniciativa${w.ativo?` · R${w.rodada}`:``}</button>
      <button data-acao="aba" data-valor="chat" class="${R===`chat`?`ativa`:``}">Chat</button>
      <button data-acao="aba" data-valor="bastidores" class="${R===`bastidores`?`ativa`:``}">Bastidores</button>
    </nav>
    ${N?`<p class="aviso">${U(N)}</p>`:``}
    ${R===`iniciativa`?na(e):R===`chat`?ra():R===`bastidores`?aa():e?e.ficha?ci(e):oi(e):`<section class="cartao"><p class="vazio">Nenhum token de personagem na cena. Arraste um token para o mapa.</p></section>`}
    ${dr?`<div class="overlay" data-acao-fundo="fechar-referencia">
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
  </div>`:``}`,so())}function oi(t){P&&ei===t.id||(P=function(t){return{tipo:`personagem`,categoria:`comum`,nome:t,ancestralidade:`Humano`,atributos:{FOR:10,DES:10,INT:10,VON:11},origem:``,profissao:``,nivel:1,talentos:[o(),o()],kitId:e[0].id}}(t.nome),ei=t.id,F={});let n=P,r=m.find(e=>e.nome===n.ancestralidade),i=tt(n.atributos,n.nivel,n.tipo===`ameaca`?n.categoria:void 0),s=a.reduce((e,t)=>e+n.atributos[t],0);return`<section class="cartao criacao">
    <h3>Criar ficha — ${U(t.nome)}</h3>
    <div class="linha">
      <button data-acao="criacao-tipo" data-valor="personagem" class="${n.tipo===`personagem`?`primario`:``}">Personagem</button>
      <button data-acao="criacao-tipo" data-valor="ameaca" class="${n.tipo===`ameaca`?`primario`:``}">Ameaça</button>
      ${n.tipo===`ameaca`?`<select data-criacao="categoria">${Object.keys(g).map(e=>`<option value="${e}" ${n.categoria===e?`selected`:``}>${g[e].nome} (${g[e].custoP===`total`?`total P`:g[e].custoP+`P`})</option>`).join(``)}</select>`:``}
    </div>
    ${n.tipo===`ameaca`?`<p class="nota">${U(g[n.categoria].nota)} · ${g[n.categoria].pa} PA + ${g[n.categoria].par} PAr</p>`:``}
    <label class="campo"><span>Nome</span><input data-criacao="nome" value="${U(n.nome)}"></label>${Y(`nome`)}
    <div class="grade">
      <label class="campo"><span>Ancestralidade</span><select data-criacao="ancestralidade">${m.map(e=>`<option ${e.nome===n.ancestralidade?`selected`:``}>${e.nome}</option>`).join(``)}</select></label>
      <label class="campo"><span>Nível</span><input type="number" min="1" max="12" data-criacao="nivel" value="${n.nivel}"></label>
    </div>${Y(`ancestralidade`)}${Y(`nivel`)}
    ${r?.restrito?`<p class="nota">${r.nome}: ${r.restrito} restrito (sem bônus). +1 ponto livre nos outros.</p>`:`<p class="nota">Humano: sem restrição e sem talento de ancestralidade.</p>`}
    <h4>Atributos <span class="nota">(${s}/${_.somaAtributosCriacao} pontos)</span></h4>
    <div class="grade atributos-criacao">
      ${a.map(e=>`<label class="campo"><span>${e}${r?.restrito===e?` (restrito)`:``}</span>
        <input type="number" min="9" max="12" data-criacao-atr="${e}" value="${n.atributos[e]}"></label>${Y(`atr-${e}`)}`).join(``)}
    </div>${Y(`atributos`)}
    <p class="nota">PV ${i.pv} · PM ${i.pm} (calculados)</p>
    <div class="grade">
      <label class="campo"><span>Origem</span><select data-criacao="origem">${ai(at,n.origem)}</select></label>
      <label class="campo"><span>Profissão</span><select data-criacao="profissao">${ai(se,n.profissao)}</select></label>
    </div>${Y(`origem`)}${Y(`profissao`)}
    <h4>Talentos iniciais</h4>
    ${n.talentos.map((e,t)=>`<div class="talento-form">
      <label class="campo"><span>${t===0?`Talento de ancestralidade`:`Talento geral`}</span>
      <input data-criacao-talento="${t}" data-sub="nome" value="${U(e.nome)}" placeholder="Nome do talento"></label>${Y(`talento-${t}`)}
      <div class="grade">
        <label class="campo"><span>Custo PM</span><input type="number" min="0" max="5" data-criacao-talento="${t}" data-sub="custoPm" value="${e.custoPm}"></label>
        <label class="campo"><span>Ação</span><select data-criacao-talento="${t}" data-sub="acao"><option value="">— nenhuma/passivo —</option>${h.map(t=>`<option ${t.nome===e.acao?`selected`:``}>${t.nome}</option>`).join(``)}</select></label>
      </div>${Y(`talento-${t}-pm`)}
    </div>`).join(``)}
    <label class="campo"><span>Kit inicial</span><select data-criacao="kitId">${e.map(e=>`<option value="${e.id}" ${n.kitId===e.id?`selected`:``}>${U(e.nome)}</option>`).join(``)}</select></label>${Y(`kit`)}
    ${Object.keys(F).length?`<div class="erro-resumo" role="alert"><b>Confira ${Object.keys(F).length} ${Object.keys(F).length===1?`campo`:`campos`}:</b><ul>${Object.values(F).map(e=>`<li>${U(e)}</li>`).join(``)}</ul></div>`:``}
    <button class="primario grande" data-acao="criar-ficha-guiada">Criar ficha</button>
    <button data-acao="criar-invocado">Preset: O Invocado</button>
  </section>`}function si(e,t,n,r,i){return`<div class="recurso">
    <span class="recurso-rotulo">${e}</span>
    <button class="mini" data-acao="res" data-campo="${t}.atual" data-delta="-1">−</button>
    <div class="barra ${i}"><div class="barra-fill" style="width:${r>0?Math.max(0,Math.min(100,n/r*100)):0}%"></div>
      <span class="barra-texto">${n}/${r}</span></div>
    <button class="mini" data-acao="res" data-campo="${t}.atual" data-delta="1">+</button>
    <input class="max-input" type="number" title="Máximo" data-campo="${t}.max" value="${r}">
  </div>`}function ci(e){let t=e.ficha;return`
  <section class="cartao">
    <input class="nome-personagem" data-campo="nome" value="${U(t.nome)}" aria-label="Nome">
    <p class="nota">${t.tipo===`ameaca`?`Ameaça · ${g[t.categoria??`comum`].nome}`:`Personagem`} · Nível ${t.nivel} · PA ${t.pa} · PAr ${t.par}</p>
    <div class="grade">
      <label class="campo"><span>Ancestralidade</span><input data-campo="ancestralidade" value="${U(t.ancestralidade)}"></label>
      <label class="campo"><span>Nível</span><input type="number" min="1" max="12" data-campo="nivel" value="${t.nivel}"></label>
      <label class="campo"><span>Origem</span><select data-campo="origem">${ai(at,t.origem)}</select></label>
      <label class="campo"><span>Profissão</span><select data-campo="profissao">${ai(se,t.profissao)}</select></label>
      <label class="campo"><span>XP</span><input type="number" min="0" data-campo="xp" value="${t.xp}"></label>
      <label class="campo"><span>Riqueza</span><input type="number" min="1" max="5" data-campo="riqueza" value="${t.riqueza}"></label>
    </div>
    ${si(`PV`,`pv`,t.pv.atual,t.pv.max,`pv`)}
    ${si(`PM`,`pm`,t.pm.atual,t.pm.max,`pm`)}
    <div class="linha">
      <span>Cicatrizes: <b>${t.cicatrizes}/${_.cicatrizesMax}</b>${E?` <span class="selo-chefe">GM</span>`:` <span class="nota">(só o mestre altera)</span>`}</span>
      ${E?`<button class="mini" data-acao="cicatriz" data-delta="-1">−</button><button class="mini" data-acao="cicatriz" data-delta="1">+</button>`:``}
      <button data-acao="rolar-riqueza">Riqueza d${t.dadoRiqueza}</button>
    </div>
  </section>
  <section class="cartao">
    <h3>Atributos</h3>
    <div class="atributos-grade">${a.map(e=>function(e,t){let n=e.atributos[t];return`<div class="atributo ${D===t?`aberto`:``}">
    <button class="atributo-rolar" data-acao="abrir-atributo" data-atr="${t}" title="Rolar teste de ${t}">
      <span class="atributo-nome">${t}</span><span class="atributo-mod">${W(nn(n))}</span>${ti}
    </button>
    <div class="atributo-rodape">
      <input class="atributo-valor" type="number" min="1" max="14" data-campo="atributos.${t}" value="${n}" aria-label="Valor de ${t}">
      <span class="nota">CD ${n}</span>
    </div>
  </div>`}(t,e)).join(``)}</div>
    ${D?li(t,D):`<p class="nota">Clique num atributo para rolar o teste na escada.</p>`}
  </section>
  <section class="cartao">
    <div class="secao-topo"><h3>Talentos</h3><button class="mini-texto" data-acao="add-talento">+ Talento</button></div>
    ${t.talentos.length?t.talentos.map(e=>ui(t,e)).join(``):`<p class="vazio">Nenhum talento.</p>`}
  </section>
  <section class="cartao">
    <div class="secao-topo"><h3>Equipamentos</h3>
      <span><button class="mini-texto" data-acao="add-equip" data-kind="arma">+ Arma</button>
      <button class="mini-texto" data-acao="add-equip" data-kind="defesa">+ Defesa</button>
      <button class="mini-texto" data-acao="add-equip" data-kind="item">+ Item</button></span></div>
    <p class="nota">Esquiva CD = DES ${t.atributos.DES} · Bloqueio ${b(t)?`d${b(t)}`:`—`}</p>
    ${t.equipamentos.length?t.equipamentos.map(e=>ea(t,e)).join(``):`<p class="vazio">Nenhum equipamento.</p>`}
  </section>
  <section class="cartao">
    <h3>Notas</h3>
    <textarea data-campo="notas" rows="3">${U(t.notas)}</textarea>
  </section>`}function li(e,t){let n=O[t],{rotulo:r}=tn(n),i=A?.atr===t?A:null;return`<div class="painel-rolagem">
    <div class="painel-topo"><b>Teste de ${t}</b><span class="nota">${e.atributos[t]} (${W(nn(e.atributos[t]))}) · CD passiva ${e.atributos[t]}</span>
      <button class="mini" data-acao="fechar-atributo">✕</button></div>
    <div class="linha degrau">
      <button data-acao="degrau" data-atr="${t}" data-delta="-1" title="Desvantagem">−</button>
      <div class="escada-mini">${[-4,-3,-2,-1,0,1,2,3,4].map(e=>`<button class="degrau-ponto ${e===n?`ativo`:``}" data-acao="degrau-exato" data-atr="${t}" data-valor="${e}" title="${tn(e).rotulo}">${e>0?`+${e}`:e}</button>`).join(``)}</div>
      <button data-acao="degrau" data-atr="${t}" data-delta="1" title="Vantagem">+</button>
    </div>
    <div class="linha">
      <label class="campo-inline">CD <input id="cd-teste" type="number" value="${k}"></label>
      <button class="primario grande" data-acao="rolar-teste" data-atr="${t}">${ti} Rolar ${t} (${r}${W(nn(e.atributos[t]))})</button>
    </div>
    ${i?`<p class="resultado grau-${i.grau}">${U(i.texto)}</p>`:``}
  </div>`}function ui(e,t){let n=j===t.id,r=e.pm.atual<t.custoPm||e.pa<t.custoPa||e.par<t.custoPar;return`<div class="talento">
    <button class="talento-topo" data-acao="abrir-talento" data-id="${t.id}">
      <span class="talento-nome">${U(t.nome||`(sem nome)`)}</span>
      <span class="talento-custo">${U(J(t))}</span>
    </button>
    ${n?`<div class="talento-detalhe">
      ${t.gatilho?`<p><b>Gatilho:</b> ${U(t.gatilho)}</p>`:``}
      ${t.acao?`<p><b>Ação:</b> ${U(t.acao)}</p>`:``}
      ${t.teste?`<p><b>Teste do alvo:</b> ${t.teste}</p>`:``}
      ${t.alcance?`<p><b>Alcance/área:</b> ${U(t.alcance)}</p>`:``}
      ${t.efeito?`<p>${U(t.efeito)}</p>`:``}
      ${t.contrapartida?`<p class="nota"><b>Contrapartida:</b> ${U(t.contrapartida)}</p>`:``}
      <div class="linha">
        <button class="primario" data-acao="usar-talento" data-id="${t.id}" ${r?`disabled`:``}>Usar (${U(J(t))})</button>
        <button data-acao="remover-talento" data-id="${t.id}">Remover</button>
      </div>
      ${r?`<p class="nota">Saldo insuficiente (PM ${e.pm.atual} · PA ${e.pa} · PAr ${e.par}).</p>`:``}
      <details><summary>Editar talento</summary>
        <label class="campo"><span>Nome</span><input data-talento="${t.id}" data-sub="nome" value="${U(t.nome)}"></label>
        <label class="campo"><span>Gatilho / momento</span><input data-talento="${t.id}" data-sub="gatilho" value="${U(t.gatilho)}" placeholder="Quando atacar..."></label>
        <div class="grade">
          <label class="campo"><span>Ação</span><select data-talento="${t.id}" data-sub="acao"><option value="">— nenhuma/passivo —</option>${h.map(e=>`<option ${e.nome===t.acao?`selected`:``}>${e.nome}</option>`).join(``)}</select></label>
          <label class="campo"><span>Teste do alvo</span><select data-talento="${t.id}" data-sub="teste"><option value="">— sem teste —</option>${a.map(e=>`<option ${e===t.teste?`selected`:``}>${e}</option>`).join(``)}</select></label>
          <label class="campo"><span>Custo PM</span><input type="number" min="0" max="5" data-talento="${t.id}" data-sub="custoPm" value="${t.custoPm}"></label>
          <label class="campo"><span>Custo PA</span><input type="number" min="0" max="3" data-talento="${t.id}" data-sub="custoPa" value="${t.custoPa}"></label>
          <label class="campo"><span>Custo PAr</span><input type="number" min="0" max="1" data-talento="${t.id}" data-sub="custoPar" value="${t.custoPar}"></label>
          <label class="campo"><span>Alcance/área</span><input data-talento="${t.id}" data-sub="alcance" value="${U(t.alcance)}" placeholder="Curto (6q), Área 3q..."></label>
        </div>
        <label class="check"><input type="checkbox" data-talento="${t.id}" data-sub="escalavel" ${t.escalavel?`checked`:``}> Escalável (PM +*, teto ${_.tetoPmTalento})</label>
        <label class="campo"><span>Efeito</span><textarea data-talento="${t.id}" data-sub="efeito" rows="2">${U(t.efeito)}</textarea></label>
        <label class="campo"><span>Contrapartida</span><input data-talento="${t.id}" data-sub="contrapartida" value="${U(t.contrapartida)}"></label>
      </details>
    </div>`:``}
  </div>`}function di(e){return e.kind===`arma`?ie:e.tipoDefesa?.startsWith(`escudo`)?de:ct}function ea(e,t){let n=M===t.id,r=t.kind===`arma`?`${t.tipoArma} · dano 1d${t.dadoDano} · ${U(t.alcance??``)}`:t.kind===`defesa`?`${t.tipoDefesa}${t.dadoBloqueio?` · bloqueio d${t.dadoBloqueio}`:` · bloqueios grátis`}`:`×${t.quantidade??1}`;return`<div class="talento">
    <button class="talento-topo" data-acao="abrir-equip" data-id="${t.id}">
      <span class="talento-nome">${t.equipado?`◆ `:``}${U(t.nome)}</span>
      <span class="talento-custo">${U(r)}</span>
    </button>
    ${n?`<div class="talento-detalhe">
      <div class="linha">
        <button data-acao="equipar" data-id="${t.id}">${t.equipado?`Desequipar`:`Equipar`}</button>
        ${t.kind===`arma`?`<button class="primario" data-acao="rolar-dano-equip" data-id="${t.id}">Rolar dano 1d${t.dadoDano}</button>`:``}
        ${t.kind===`defesa`&&t.dadoBloqueio?`<button class="primario" data-acao="rolar-bloqueio-equip" data-id="${t.id}">Rolar bloqueio d${t.dadoBloqueio}</button>`:``}
        <button data-acao="remover-equip" data-id="${t.id}">Remover</button>
      </div>
      ${t.modulos.length?`<p>${t.modulos.map((e,n)=>`<span class="selo ligado" title="${U(e.efeito)}">${U(e.nome)} <button class="mini" data-acao="remover-modulo" data-id="${t.id}" data-idx="${n}">✕</button></span>`).join(` `)}</p>`:``}
      <details><summary>Editar equipamento</summary>
        <label class="campo"><span>Nome</span><input data-equip="${t.id}" data-sub="nome" value="${U(t.nome)}"></label>
        ${t.kind===`arma`?`<div class="grade">
          <label class="campo"><span>Tipo</span><select data-equip="${t.id}" data-sub="tipoArma">${[`leve`,`pesada`,`desarmado`].map(e=>`<option ${e===t.tipoArma?`selected`:``}>${e}</option>`).join(``)}</select></label>
          <label class="campo"><span>Atributo</span><select data-equip="${t.id}" data-sub="atributo">${a.map(e=>`<option ${e===t.atributo?`selected`:``}>${e}</option>`).join(``)}</select></label>
          <label class="campo"><span>Dado de dano (faces)</span><input type="number" min="2" max="20" data-equip="${t.id}" data-sub="dadoDano" value="${t.dadoDano}"></label>
          <label class="campo"><span>Alcance</span><input data-equip="${t.id}" data-sub="alcance" value="${U(t.alcance??``)}"></label>
          <label class="campo"><span>Empunhadura</span><input data-equip="${t.id}" data-sub="empunhadura" value="${U(t.empunhadura??``)}"></label>
        </div>`:``}
        ${t.kind===`defesa`?`<div class="grade">
          <label class="campo"><span>Tipo</span><select data-equip="${t.id}" data-sub="tipoDefesa">${[`armadura-leve`,`armadura-pesada`,`escudo-leve`,`escudo-pesado`].map(e=>`<option ${e===t.tipoDefesa?`selected`:``}>${e}</option>`).join(``)}</select></label>
          <label class="campo"><span>Dado de bloqueio (faces, 0 = usa armadura)</span><input type="number" min="0" max="20" data-equip="${t.id}" data-sub="dadoBloqueio" value="${t.dadoBloqueio??0}"></label>
        </div>`:``}
        ${t.kind===`item`?`<div class="grade">
          <label class="campo"><span>Quantidade</span><input type="number" min="0" data-equip="${t.id}" data-sub="quantidade" value="${t.quantidade??1}"></label>
          <label class="campo"><span>Descrição</span><input data-equip="${t.id}" data-sub="descricao" value="${U(t.descricao??``)}"></label>
        </div>`:``}
        ${t.kind===`item`?``:`<label class="campo"><span>Adicionar módulo do catálogo</span>
          <select data-modulo-catalogo="${t.id}"><option value="">— escolher —</option>
          ${di(t).filter(e=>!t.modulos.some(t=>t.nome===e.nome)).map(e=>`<option value="${U(e.nome)}">${U(e.nome)} — ${U(e.efeito)}</option>`).join(``)}</select></label>
        <div class="linha"><input id="modulo-custom-${t.id}" placeholder="Módulo personalizado (nome)">
          <button data-acao="add-modulo-custom" data-id="${t.id}">Adicionar</button></div>`}
      </details>
    </div>`:``}
  </div>`}function ta(e){return S.find(t=>t.id===e)?.ficha??null}function na(e){let t=S.filter(e=>e.ficha),n=(e,t)=>{let n=w.combatentes.filter(t=>t.grupo===e);return`<div class="grupo ${w.ativo&&w.iniciativa===e?`iniciativa`:``}">
      <h4>${t}${w.ativo&&w.iniciativa===e?` · tem a iniciativa`:``}</h4>
      ${n.length?n.map(e=>{let t=ta(e.tokenId);return`<div class="combatente ${e.agiu?`agiu`:``}">
                  <div class="combatente-info"><b>${w.ativo&&!e.agiu&&e.grupo===w.iniciativa&&(!w.agindoId||w.agindoId===e.tokenId)?`❗ `:``}${U(e.nome)}</b>${w.agindoId===e.tokenId?` <span class="selo-chefe">agindo</span>`:``}${e.chefe?` <span class="selo-chefe">Chefe</span>`:``}${e.agiu?` · já agiu`:``}
                    ${t?e.grupo===`aliados`||E?`<span class="nota">PV ${t.pv.atual}/${t.pv.max} · PM ${t.pm.atual}/${t.pm.max} · PA ${t.pa} · PAr ${t.par} · Dívida ${t.divida}</span>`:`<span class="nota">dano sofrido: ${Math.max(0,t.pv.max-t.pv.atual)} · PA ${t.pa} · PAr ${t.par}</span>`:``}</div>
                  <div class="linha compacta">
                    ${w.ativo&&!e.agiu&&e.grupo===w.iniciativa?`<button class="primario" data-acao="abrir-menu-token" data-id="${U(e.tokenId)}" title="Abrir o menu de ações deste token">Menu</button>`:``}
                    <button data-acao="turno" data-id="${U(e.tokenId)}" data-falha="0" title="Concluir turno sem falha: grupo mantém a iniciativa">Sem falha</button>
                    <button data-acao="turno" data-id="${U(e.tokenId)}" data-falha="1" title="Concluir turno com falha: iniciativa passa ao adversário">Com falha</button>
                    <button data-acao="folego-combatente" data-id="${U(e.tokenId)}">Fôlego</button>
                    <button class="mini" data-acao="remover-combatente" data-id="${U(e.tokenId)}" title="Remover do combate">✕</button>
                  </div>
                </div>`}).join(``):`<p class="vazio">Nenhum combatente.</p>`}
    </div>`},r=e?.ficha&&!w.combatentes.some(t=>t.tokenId===e.id)?e:null,i=t.filter(e=>e.id!==r?.id&&!w.combatentes.some(t=>t.tokenId===e.id));return`
  <section class="cartao combate">
    <div class="secao-topo"><h3>${ri} Combate ${w.ativo?`· Rodada ${w.rodada}`:``}</h3>
      <span class="nota">${w.ativo?`iniciativa: ${w.iniciativa===`aliados`?`Aliados`:`Ameaças`}`:`não iniciado`}</span></div>
    <div class="linha">
      ${E?w.ativo?`<button data-acao="encerrar-combate">Encerrar combate</button>`:`<button class="primario" data-acao="iniciar-combate">Iniciar combate</button>`:`<span class="nota">só o mestre inicia/encerra</span>`}
      <button data-acao="nova-rodada" ${w.ativo?``:`disabled`}>Nova rodada</button>
      <button data-acao="passar-iniciativa" ${w.ativo?``:`disabled`}>Passar iniciativa</button>
    </div>
    ${w.pendente?`<div class="aviso">
      Ação pendente: <b>${U(w.pendente.rotulo)}</b> aguardando ${U(w.pendente.aguardando)}${w.pendente.donoNome?` · iniciada por ${U(w.pendente.donoNome)}`:``}${w.pendente.criadaEm?` · ${new Date(w.pendente.criadaEm).toLocaleTimeString(`pt-BR`,{hour:`2-digit`,minute:`2-digit`})}`:``}.
      ${E?`<button data-acao="destravar-pendente">Destravar (mestre)</button>`:`<span class="nota">Se travou, o mestre pode destravar aqui.</span>`}
    </div>`:``}
    ${r?`<div class="linha"><span>Adicionar <b>${U(r.ficha.nome)}</b>:</span>
            <button data-acao="add-combatente" data-id="${U(r.id)}" data-grupo="aliados">+ Aliados</button>
            <button data-acao="add-combatente" data-id="${U(r.id)}" data-grupo="ameacas">+ Ameaças</button>
            <button data-acao="add-combatente" data-id="${U(r.id)}" data-grupo="ameacas" data-chefe="1">+ Chefe</button></div>`:``}
    ${i.length?i.map(e=>`<div class="linha compacta"><span>${U(e.ficha.nome)}</span>
                <button data-acao="add-combatente" data-id="${U(e.id)}" data-grupo="aliados">+ Aliados</button>
                <button data-acao="add-combatente" data-id="${U(e.id)}" data-grupo="ameacas">+ Ameaças</button>
                <button data-acao="add-combatente" data-id="${U(e.id)}" data-grupo="ameacas" data-chefe="1">+ Chefe</button></div>`).join(``):``}
    ${n(`aliados`,`Aliados`)}
    ${n(`ameacas`,`Ameaças`)}
    <p class="nota">Exclamação = pode agir. Clique no token no mapa para abrir o menu de ações; clicar fora devolve a vez ao grupo. Falha não corta o turno: decide para onde a iniciativa vai ao encerrar. Encerrar combate apaga arcos, letras A/R e ícones.</p>
  </section>`}function ra(){let e=[...T].reverse();return`<section class="cartao"><h3>Chat da mesa</h3>
    <p class="nota">Histórico compartilhado e persistente da sala (últimos ${T.length} eventos). Ameaças: só o dano sofrido aparece, sem PV total.</p>
    ${e.length?`<ul class="log chat-log">${e.map(e=>`<li><span class="nota">${new Date(e.quando).toLocaleTimeString(`pt-BR`,{hour:`2-digit`,minute:`2-digit`})} · ${U(e.tipo)}</span><br>${U(e.texto)}</li>`).join(``)}</ul>`:`<p class="vazio">Nenhum evento ainda.</p>`}
  </section>`}function ia(){let e=w.pendente,t=S.find(e=>e.id===L),n=e?S.find(t=>t.id===e.atacanteId):null;if(!e||!t?.ficha||!n?.ficha||e.aguardando===`mira`||!e.alvoIds.includes(L))return`<section class="cartao menu-token"><p class="vazio">${e?.aguardando===`mira`?`◎ Mira em andamento: escolha o alvo no mapa ou no menu do atacante.`:`Nenhuma reação pendente.`}</p>
      <button data-acao="reacao-fechar">Fechar</button></section>`;let r=t.ficha;if(e.aguardando===`critico`)return`<section class="cartao menu-token">
      <div class="secao-topo"><h3>Sucesso Crítico!</h3><span class="nota">${U(n.ficha.nome)}</span></div>
      <p>${U(e.rotulo)} contra ${U(r.nome)}: escolha o efeito do crítico.</p>
      <div class="menu-opcoes">
        <button data-acao="critico-escolher" data-valor="impacto">Impacto <span class="nota">maximiza o dado de dano</span></button>
        <button data-acao="critico-escolher" data-valor="abertura">Abertura <span class="nota">dano normal + Exposto no alvo</span></button>
      </div></section>`;let i=tr(r)-(r.bloqueiosGratisUsados??0),a=r.equipamentos.find(e=>e.kind===`defesa`&&e.equipado&&e.tipoDefesa?.startsWith(`armadura`)),o=!a||a.tipoDefesa===`armadura-leve`?`livre`:`1 PAr/PA ou Dívida`;return`<section class="cartao menu-token">
    <div class="secao-topo"><h3>◎ ${U(r.nome)} é alvo!</h3><span class="nota">PA ${r.pa} · PAr ${r.par} · PM ${r.pm.atual}</span></div>
    <p>${U(n.ficha.nome)} · ${U(e.rotulo)}${e.alvoIds.length>1?` <span class="nota">(área: ${e.resolvidos.length+1} de ${e.alvoIds.length})</span>`:``}</p>
    <div class="menu-opcoes">
      <button data-acao="reacao-escolher" data-defesa="esquiva">Esquivar <span class="nota">CD DES ${r.atributos.DES} · ${o}</span></button>
      <button data-acao="reacao-escolher" data-defesa="bloqueio">Bloquear <span class="nota">acerto automático · dano − d${b(r)??`—`} (mín. 1)${i>0?` · ${i} grátis do escudo`:``}</span></button>
      ${r.talentos.filter(e=>h.some(t=>t.tipo===`reacao`&&t.nome===e.acao)||/rea[çc][ãa]o|quando.*(alvo|atacad|defend)/i.test(e.gatilho)).map(e=>`<button data-acao="reacao-escolher" data-defesa="talento" data-id="${e.id}">${U(e.nome)} <span class="nota">${U(J(e))}${e.teste?` · CD ${e.teste} ${r.atributos[e.teste]}`:``}</span></button>`).join(``)}
      <button data-acao="reacao-escolher" data-defesa="nenhuma">Não reagir <span class="nota">CD DES ${r.atributos.DES}</span></button>
    </div>
    <div class="linha menu-rodape"><button data-acao="reacao-cancelar">Cancelar ação</button></div>
  </section>`}function aa(){let e=w.combatentes.map(e=>{let t=ta(e.tokenId);if(!t)return``;let n=e.grupo===`aliados`||E?`PV ${t.pv.atual}/${t.pv.max} · PM ${t.pm.atual}/${t.pm.max}`:`dano sofrido ${Math.max(0,t.pv.max-t.pv.atual)}`;return`<div class="combatente">
      <div class="combatente-info"><b>${U(e.nome)}</b> <span class="nota">${e.grupo===`aliados`?`Aliado`:`Ameaça`}${e.agiu?` · já agiu`:``}${w.agindoId===e.tokenId?` · agindo`:``}</span>
        <span class="nota">${n} · PA ${t.pa} · PAr ${t.par} · Dívida ${t.divida} · Sangrando ${r(t)} · Cicatrizes ${t.cicatrizes}</span>
        <span class="nota">Condições: ${t.condicoes.length?U(t.condicoes.join(`, `)):`nenhuma`}</span></div>
      ${E?`<div class="linha compacta">${l.map(n=>`<button class="mini-texto ${t.condicoes.includes(n.nome)?`primario`:``}" data-acao="toggle-condicao" data-id="${U(e.tokenId)}" data-condicao="${U(n.nome)}" title="${U(n.efeito)}">${U(n.nome)}</button>`).join(``)}</div>`:``}
    </div>`}).join(``);return`<section class="cartao">
    <h3>Bastidores</h3>
    <p class="nota">O que roda por trás do combate: condições, Dívida Tática, Fôlego e PA/PAr são automáticos e aparecem nos tokens. ${E?`Como mestre, você pode ligar/desligar condições aqui.`:`Somente leitura para jogadores.`}</p>
    ${w.ativo?e||`<p class="vazio">Nenhum combatente.</p>`:`<p class="vazio">Combate não iniciado. Arcos, letras A/R e ícones só aparecem em combate.</p>`}
  </section>`}function Z(){return w.combatentes.find(e=>e.tokenId===I)??null}function Q(e){return e?.posicao?{...e.posicao,raioEspacos:e.raioEspacos}:null}function oa(e){return w.combatentes.filter(t=>t.grupo!==e).map(e=>({combatente:e,posicao:Q(S.find(t=>t.id===e.tokenId))}))}function sa(e){return oa(e).map(e=>e.posicao).filter(e=>!!e)}function ca(){let e=new Map;for(let t of w.combatentes){let n=Q(S.find(e=>e.id===t.tokenId));n&&e.set(t.tokenId,n)}return e}function la(){let e=S.find(e=>e.id===I),t=Z();if(!e?.ficha||!t||!w.ativo)return`<section class="cartao menu-token"><p class="vazio">Sem combate ativo para este token.</p>
      <button data-acao="menu-cancelar">Fechar</button></section>`;let r=e.ficha,i=Q(e)??{x:0,y:0},a=sa(t.grupo),o=it(r,i,a,B),s=o.armasNoAlcance,c=e=>r.talentos.filter(t=>t.acao===e),l=r.talentos.filter(e=>!e.acao),u=`<div class="secao-topo"><h3>${U(r.nome)}</h3>
      <span class="nota">PA ${r.pa} · PAr ${r.par} · PM ${r.pm.atual}</span></div>
    ${N?`<p class="aviso">${U(N)}</p>`:``}`,d=o.armasDesequipadas.map(e=>`<button class="submenu" data-acao="equipar-arma-menu" data-id="${e.id}">Equipar ${U(e.nome)} <span class="nota">d${e.dadoDano} · ${U(e.alcance??``)}</span></button>`).join(``),f=o.motivoSemAtaque?`<p class="nota">${U(o.motivoSemAtaque)}</p>${d?`<div class="menu-opcoes">${d}</div>`:``}`:``,p=w.pendente;if(p&&p.atacanteId===I){if(p.aguardando!==`mira`)return`<section class="cartao menu-token">${u}
        <p>Aguardando reação do alvo de <b>${U(p.rotulo)}</b>…</p>
        <div class="linha menu-rodape"><button data-acao="mira-cancelar">Cancelar</button></div>
      </section>`;let e=oa(t.grupo).map(e=>{let t=B.temGrade&&e.posicao?te(i,e.posicao,B.dpi,B.tipo):null,n=t!==null&&p.alcanceMaxQ!==void 0&&!ut(t,p.alcanceMaxQ);return{...e,distancia:t,fora:n}}).sort((e,t)=>(e.distancia??0)-(t.distancia??0));return`<section class="cartao menu-token">${u}
      <p>◎ <b>${U(p.rotulo)}</b>: clique no token alvo no mapa${p.areaRaioQ?` (área de ${p.areaRaioQ}q a partir dele)`:``} ou escolha abaixo. Nada é cobrado até a resolução.</p>
      <div class="menu-opcoes">
        ${e.map(e=>`<button data-acao="mira-escolher-alvo" data-id="${U(e.combatente.tokenId)}" ${e.fora?`disabled`:``}>◎ ${U(e.combatente.nome)}${e.distancia===null?``:` <span class="nota">${ee(e.distancia)} espaço(s)${e.fora?` · fora do alcance`:``}</span>`}</button>`).join(``)}
      </div>
      <div class="linha menu-rodape"><button data-acao="mira-cancelar">Cancelar</button></div>
    </section>`}let m=`<div class="linha menu-rodape">
      ${z?`<button data-acao="menu-voltar">← Voltar</button>`:``}
      <button data-acao="menu-cancelar">Cancelar</button>
      <button class="primario" data-acao="menu-encerrar-turno">Encerrar turno</button>
    </div>`;if(V)return`<section class="cartao menu-token">${u}
      <p>Mova o token livremente dentro da aura de 6 espaços.</p>
      <p class="nota">Encerrar o movimento gasta ${r.par>0?`1 PAr`:`1 PA`}.</p>
      <div class="linha"><button class="primario grande" data-acao="menu-encerrar-movimento">Encerrar movimento</button>
      <button data-acao="menu-cancelar-movimento">Cancelar</button></div></section>`;if(!z)return`<section class="cartao menu-token">${u}
      <div class="menu-opcoes">
        <button data-acao="menu-cat" data-valor="acoes">Ações</button>
        <button data-acao="menu-cat" data-valor="complexas">Ações Complexas</button>
        <button data-acao="menu-cat" data-valor="reacoes">Reações</button>
        <button data-acao="menu-mover" ${r.pa+r.par>0?``:`disabled`}>Movimento (6q)</button>
        ${l.length?`<button data-acao="menu-cat" data-valor="talentos">Talentos</button>`:``}
      </div>
      ${f}
      ${m}</section>`;if(z===`reacoes`){let e=r.talentos.filter(e=>h.some(t=>t.tipo===`reacao`&&t.nome===e.acao));return`<section class="cartao menu-token">${u}
      <p class="nota">Reações surgem automaticamente quando você é alvo de um ataque ou talento.</p>
      <div class="menu-opcoes">
        ${h.filter(e=>e.tipo===`reacao`).map(e=>`<button data-acao="menu-acao" data-nome="${U(e.nome)}">${U(e.nome)} <span class="nota">${U(e.custo)}</span></button>`).join(``)}
        ${e.map(e=>`<button data-acao="menu-talento" data-id="${e.id}">${U(e.nome)} <span class="nota">${U(J(e))}</span></button>`).join(``)}
      </div>${m}</section>`}if(z===`talentos`)return`<section class="cartao menu-token">${u}
      <div class="menu-opcoes">${r.talentos.map(e=>`<button data-acao="menu-talento" data-id="${e.id}">${U(e.nome)} <span class="nota">${U(J(e))}${e.alcance?` · ${U(e.alcance)}`:``}</span></button>`).join(``)}
      </div>${m}</section>`;let g=z===`complexas`?`complexa`:`acao`,_=h.filter(e=>e.tipo===g&&e.nome!==`Mover`).filter(e=>e.nome!==`Manobra de Combate`||n(`Adjacente`,i,a,B.dpi,B.temGrade,B.tipo));return`<section class="cartao menu-token">${u}
    <label class="campo-inline">CD do teste <input id="cd-teste" type="number" value="${k}"></label>
    <div class="menu-opcoes">
      ${_.map(e=>{let t=c(e.nome).map(e=>`<button class="submenu" data-acao="menu-talento" data-id="${e.id}">↳ ${U(e.nome)} <span class="nota">${U(J(e))}</span></button>`).join(``);if(e.nome===`Atacar`){let e=s.map(e=>`<button class="submenu" data-acao="menu-atacar" data-id="${e.id}">↳ ${U(e.nome)} <span class="nota">d${e.dadoDano} · ${U(e.alcance??``)}</span></button>`).join(``);return`<button data-acao="menu-atacar-geral" ${s.length?``:`disabled`}>Atacar <span class="nota">1 PA · mira no alvo</span></button>${e}${s.length?``:f}${t}`}return`<button data-acao="menu-acao" data-nome="${U(e.nome)}">${U(e.nome)} <span class="nota">${U(e.custo)}${e.teste?` · ${U(e.teste)}`:``}</span></button>${t}`}).join(``)}
    </div>${m}</section>`}async function ua(e){let n=S.find(t=>t.id===e);n?.ficha&&await x.atualizarFicha(e,`aplicar o Fôlego de Combate`,e=>{let n=t(e.tipo,e.categoria);Object.assign(e,ae(n.pa,n.par,e.divida)),e.bloqueiosGratisUsados=0});let r=w.rodada,i=n?.ficha?.nome??`Combatente`,a=w.combatentes.find(t=>t.tokenId===e)?.falhou??!1;w=await x.atualizarCombate(`encerrar o turno`,t=>{let n=lt(t,e);n.auraMovimentoId=null,n.pendente=null,n.alvosIds=[],Object.assign(t,n)}),V=!1,z=null,await q(`${i} encerra o turno ${a?`com falha`:`sem falha`} (Fôlego de Combate) — iniciativa com ${s(w.iniciativa)}${w.rodada>r?` · Rodada ${w.rodada} começou`:``}`,`sistema`),I===e&&v.isAvailable&&(await v.player.deselect().catch(()=>void 0),await ne()),await G()}async function da(e){let t=S.find(t=>t.id===e);return t?.ficha&&t.ficha.pa<=0&&w.agindoId===e?(await q(`${t.ficha.nome} esgotou os PA — turno encerrado, Fôlego de Combate aplicado.`),await ua(e),!0):!1}async function eo(e){e.donoId=v.isAvailable?v.player.id:`demo`,e.donoNome=v.isAvailable?await v.player.getName().catch(()=>void 0):`demo`,e.criadaEm=Date.now(),N=``,await $(`iniciar a mira da ação`,t=>{t.pendente=e,t.alvosIds=[]}),z=null,X()}async function to(e){await eo({...e,id:rt(`pend`),aguardando:`mira`,alvoIds:[],resolvidos:[]})}async function no(e){if(!I)return;let t=S.find(e=>e.id===I);if(!t?.ficha)return;if(t.ficha.pa<1){N=`Sem PA para atacar.`,X();return}let n=(Z()?.repetidas??[]).includes(`Atacar`);await eo(et(I,e,n))}async function ro(e){let t=w.pendente?.atacanteId;w=await x.limparPendente(`cancelar a ação pendente`),X(),e&&t&&v.isAvailable&&L?location.search=ce({menu:t}):X()}async function io(e,t,n){let r=w.pendente;if(!r||!L||r.aguardando===`mira`||!r.alvoIds.includes(L))return;S=await x.listarTokens();let i=S.find(e=>e.id===r.atacanteId),a=S.find(e=>e.id===L);if(!i?.ficha||!a?.ficha){await ro(!1);return}let o=structuredClone(i.ficha);ue(o,r);let s=t?a.ficha.talentos.find(e=>e.id===t):void 0,c=or({atacante:o,alvo:a.ficha,atributo:r.atributo,degrauBase:r.degrauBase,defesa:e,talentoReacao:s,dadoDano:r.dadoDano,area:r.areaRaioQ>0,criticoEscolha:n,rotuloAcao:r.rotulo,testePronto:r.teste?{...r.teste,grau:r.teste.grau}:void 0});if(await x.atualizarFicha(r.atacanteId,`aplicar o resultado da ação`,e=>Object.assign(e,c.atacante)),await x.atualizarFicha(L,`aplicar o resultado da ação`,e=>Object.assign(e,c.alvo)),c.precisaEscolhaCritico&&c.teste){await $(`aguardar a escolha do crítico`,n=>{n.pendente&&(n.pendente.aguardando=`critico`,n.pendente.custosCobrados=!0,n.pendente.defesa=e,n.pendente.talentoReacaoId=t,n.pendente.teste={...c.teste,grau:c.teste.grau})}),await q(c.eventos.join(` · `),`rolagem`),await G();return}await q(c.eventos.join(` · `),c.danoFinal>0?`dano`:`rolagem`),await ao(r.atacanteId,r.tipo===`ataque`?`Atacar`:r.rotulo,c.falhou);let l=[...r.resolvidos,L],u=r.alvoIds.filter(e=>!l.includes(e));if(u.length){await $(`avançar para o próximo alvo da área`,e=>{e.pendente&&(e.pendente.resolvidos=l,e.pendente.custosCobrados=!0,e.pendente.aguardando=`reacao`,e.pendente.teste=void 0,e.alvosIds=u)}),location.search=ce({reacao:u[0]});return}w=await x.limparPendente(`concluir a ação pendente`),await G();let d=await da(r.atacanteId);!d&&v.isAvailable?location.search=ce({menu:r.atacanteId}):d||X()}async function ao(e,t,n){await $(`registrar o resultado do teste`,r=>{let i=r.combatentes.find(t=>t.tokenId===e);i&&(n&&(i.falhou=!0),i.repetidas=[...i.repetidas??[],t])})}function oo(e,t,n){let r=t.split(`.`),i=e;for(let e of r.slice(0,-1))i=i[e];i[r[r.length-1]]=n}async function $(e,t){w=await x.atualizarCombate(e,t),X()}function so(){let e=H.querySelector(`#sel-token`);e?.addEventListener(`change`,()=>{C=e.value,A=M=j=D=null,N=``,P=null,X()}),H.querySelectorAll(`[data-campo]`).forEach(e=>{e.addEventListener(`change`,async()=>{let t=e.dataset.campo,n=e.type===`number`?Number(e.value):e.value;await K(e=>oo(e,t,n))}),e.addEventListener(`click`,e=>e.stopPropagation())}),H.querySelectorAll(`[data-criacao]`).forEach(e=>{e.addEventListener(`change`,()=>{if(!P)return;let t=e.dataset.criacao;P[t]=e.type===`number`?Number(e.value):e.value,X()})}),H.querySelectorAll(`[data-criacao-atr]`).forEach(e=>{e.addEventListener(`change`,()=>{P&&(P.atributos[e.dataset.criacaoAtr]=Number(e.value),X())})}),H.querySelectorAll(`[data-criacao-talento]`).forEach(e=>{e.addEventListener(`change`,()=>{if(!P)return;let t=P.talentos[Number(e.dataset.criacaoTalento)];t[e.dataset.sub]=e.type===`number`?Number(e.value):e.value,X()})}),H.querySelectorAll(`[data-talento]`).forEach(e=>{e.addEventListener(`change`,async()=>{let t=e.dataset.talento,n=e.dataset.sub,r=e.type===`checkbox`?e.checked:e.type===`number`?Number(e.value):e.value;await K(e=>{let i=e.talentos.find(e=>e.id===t);i&&(i[n]=r)})})}),H.querySelectorAll(`[data-equip]`).forEach(e=>{e.addEventListener(`change`,async()=>{let t=e.dataset.equip,n=e.dataset.sub,r=e.type===`number`?Number(e.value):e.value;n===`dadoBloqueio`&&r===0&&(r=null),await K(e=>{let i=e.equipamentos.find(e=>e.id===t);i&&(i[n]=r)})})}),H.querySelectorAll(`[data-modulo-catalogo]`).forEach(e=>{e.addEventListener(`change`,async()=>{if(!e.value)return;let t=e.dataset.moduloCatalogo;await K(n=>{let r=n.equipamentos.find(e=>e.id===t);if(!r)return;let i=di(r).find(t=>t.nome===e.value);i&&!r.modulos.some(e=>e.nome===i.nome)&&r.modulos.push({...i})})})});let t=H.querySelector(`#cd-teste`);t?.addEventListener(`change`,()=>k=Number(t.value)||10);let n=H.querySelector(`[data-acao-fundo]`);n?.addEventListener(`click`,e=>{e.target===n&&(dr=!1,X())}),H.querySelectorAll(`[data-acao]`).forEach(e=>e.addEventListener(`click`,()=>{co(e).catch(e=>{console.error(`[Degraus] ação falhou`,e),N=le(e),X()})}))}async function co(e){let n=e.dataset.acao,r=ii();switch(n){case`abrir-referencia`:dr=!0,X();return;case`fechar-referencia`:dr=!1,X();return;case`criacao-tipo`:P&&(P.tipo=e.dataset.valor,X());return;case`criar-ficha-guiada`:if(!r||!P)return;if(H.querySelectorAll(`[data-criacao]`).forEach(e=>{P[e.dataset.criacao]=e.type===`number`?Number(e.value):e.value}),H.querySelectorAll(`[data-criacao-atr]`).forEach(e=>{P.atributos[e.dataset.criacaoAtr]=Number(e.value)}),H.querySelectorAll(`[data-criacao-talento]`).forEach(e=>{let t=P.talentos[Number(e.dataset.criacaoTalento)];t&&(t[e.dataset.sub]=e.type===`number`?Number(e.value):e.value)}),F=ln(P),Object.keys(F).length){X(),requestAnimationFrame(()=>{(H.querySelector(`.erro-resumo`)??H.querySelector(`.erro`))?.scrollIntoView({behavior:`smooth`,block:`center`})});return}await x.substituirFicha(r.id,un(P)),P=null,await G();return;case`criar-invocado`:if(!r)return;await x.substituirFicha(r.id,d()),P=null,await G();return;case`res`:{let t=e.dataset.campo,n=Number(e.dataset.delta);await K(e=>{let r=t.split(`.`).reduce((e,t)=>e[t],e);oo(e,t,Math.max(0,r+n))});return}case`cicatriz`:if(!E)return;await K(t=>{t.cicatrizes=Math.max(0,Math.min(_.cicatrizesMax,t.cicatrizes+Number(e.dataset.delta)))});return;case`abrir-atributo`:{let t=e.dataset.atr;D=D===t?null:t,X();return}case`fechar-atributo`:D=null,X();return;case`degrau`:{let t=e.dataset.atr;O[t]=Math.max(-4,Math.min(4,O[t]+Number(e.dataset.delta))),X();return}case`degrau-exato`:{let t=e.dataset.atr;O[t]=Math.max(-4,Math.min(4,Number(e.dataset.valor))),X();return}case`rolar-teste`:{if(!r?.ficha)return;let t=e.dataset.atr,n=an(O[t],r.ficha.atributos[t],k),i=n.degrau===0?`base`:n.degrau>0?`+${n.degrau} vantagem`:`${n.degrau} desvantagem`,a=`${r.ficha.nome} · ${t} (${i}, ${n.rotuloDados}): [${n.dados.join(`, `)}] ${W(n.modificador)} = ${n.total} vs CD ${n.cd} — ${rn[n.grau]}`;A={atr:t,texto:a,grau:n.grau},await q(a);return}case`abrir-talento`:j=j===e.dataset.id?null:e.dataset.id,N=``,X();return;case`add-talento`:{let e=o(`Novo talento`);await K(t=>t.talentos.push(e)),j=e.id,X();return}case`remover-talento`:await K(t=>{t.talentos=t.talentos.filter(t=>t.id!==e.dataset.id)});return;case`usar-talento`:{if(!r?.ficha)return;let t=r.ficha.talentos.find(t=>t.id===e.dataset.id);if(!t)return;let n=0;if(t.escalavel){let e=Math.max(0,_.tetoPmTalento-t.custoPm),r=window.prompt(`Talento escalável (+*): quantos PM extras? (0 a ${e}, teto ${_.tetoPmTalento} PM)`,`0`);if(r===null)return;n=Math.max(0,Math.min(e,Math.trunc(Number(r)||0)))}let i=t.custoPm+n,a=r.ficha;if(a.pm.atual<i||a.pa<t.custoPa||a.par<t.custoPar){N=`Saldo insuficiente para ${t.nome} (custa ${i} PM${t.custoPa?` · ${t.custoPa} PA`:``}${t.custoPar?` · ${t.custoPar} PAr`:``}; PM ${a.pm.atual} · PA ${a.pa} · PAr ${a.par}).`,X();return}N=``,await K(e=>{e.pm.atual-=i,e.pa-=t.custoPa,e.par-=t.custoPar}),await q(`${a.nome} usa ${t.nome} (${i} PM${n?`, +${n} escalado`:``}${t.custoPa?` · ${t.custoPa} PA`:``}${t.custoPar?` · ${t.custoPar} PAr`:``})${t.teste?` — alvo testa ${t.teste}`:``}`,`talento`);return}case`abrir-equip`:M=M===e.dataset.id?null:e.dataset.id,X();return;case`add-equip`:{let t=e.dataset.kind,n=t===`arma`?i(`arma-leve`):t===`defesa`?i(`armadura-leve`):{id:rt(`eq`),kind:`item`,nome:`Novo item`,equipado:!1,modulos:[],quantidade:1,descricao:``};t!==`item`&&(n.nome=t===`arma`?`Nova arma`:`Nova defesa`),await K(e=>e.equipamentos.push(n)),M=n.id,X();return}case`remover-equip`:await K(t=>{t.equipamentos=t.equipamentos.filter(t=>t.id!==e.dataset.id)});return;case`equipar`:await K(t=>{let n=t.equipamentos.find(t=>t.id===e.dataset.id);n&&(n.equipado=!n.equipado)});return;case`remover-modulo`:await K(t=>{t.equipamentos.find(t=>t.id===e.dataset.id)?.modulos.splice(Number(e.dataset.idx),1)});return;case`add-modulo-custom`:{let t=H.querySelector(`#modulo-custom-${e.dataset.id}`)?.value.trim();if(!t)return;await K(n=>{let r=n.equipamentos.find(t=>t.id===e.dataset.id);r&&!r.modulos.some(e=>e.nome===t)&&r.modulos.push({nome:t,efeito:`Módulo personalizado`,personalizado:!0})});return}case`rolar-dano-equip`:{if(!r?.ficha)return;let t=r.ficha.equipamentos.find(t=>t.id===e.dataset.id);if(!t?.dadoDano)return;let n=sn(t.dadoDano,!1);await q(`${r.ficha.nome} · dano de ${t.nome} d${n.faces}: ${n.bruto}${n.pisoAplicado?` → ${n.final} (Piso de Dano)`:` = ${n.final}`}`);return}case`rolar-bloqueio-equip`:{if(!r?.ficha)return;let t=r.ficha.equipamentos.find(t=>t.id===e.dataset.id);if(!t?.dadoBloqueio)return;await q(`${r.ficha.nome} · bloqueio de ${t.nome} d${t.dadoBloqueio}: ${y(t.dadoBloqueio)} (dano sofrido = máx(1, dano − bloqueio))`);return}case`rolar-riqueza`:{if(!r?.ficha)return;let e=r.ficha,t=y(e.dadoRiqueza),n=cn(e.dadoRiqueza,t),i=`${e.nome} · Dado de Riqueza d${e.dadoRiqueza}: ${t}`;t===1&&(i+=n.esgotou?e.riqueza<=1?` — recursos esgotados!`:` — perde 1 Nível de Riqueza!`:` — dado deteriora para d${n.dado}`,await K(e=>{e.dadoRiqueza=n.dado,n.esgotou&&e.riqueza>1&&--e.riqueza})),await q(i);return}case`iniciar-combate`:await $(`iniciar o combate`,e=>{e.ativo=!0,e.rodada=1,e.combatentes.forEach(e=>e.agiu=!1)}),await q(`Combate iniciado — Rodada 1, iniciativa: ${w.iniciativa===`aliados`?`Aliados`:`Ameaças`}`,`sistema`);return;case`encerrar-combate`:await $(`encerrar o combate`,e=>{e.ativo=!1,e.agindoId=null,e.alvosIds=[],e.pendente=null,e.auraMovimentoId=null}),await q(`Combate encerrado pelo mestre.`,`sistema`);return;case`aba`:R=e.dataset.valor,X();return;case`toggle-condicao`:{if(!E)return;let t=S.find(t=>t.id===e.dataset.id);if(!t?.ficha)return;let n=e.dataset.condicao;await x.atualizarFicha(t.id,`alterar condição`,e=>{e.condicoes=e.condicoes.includes(n)?e.condicoes.filter(e=>e!==n):[...e.condicoes,n]}),await G();return}case`menu-cat`:z=e.dataset.valor,X();return;case`menu-voltar`:z=null,X();return;case`menu-cancelar`:z=null,V=!1,w=await x.devolverVez(),v.isAvailable&&(await v.player.deselect().catch(()=>void 0),await ne()),X();return;case`menu-mover`:if(!I)return;V=!0,await $(`mostrar a aura de movimento`,e=>e.auraMovimentoId=I),X();return;case`menu-cancelar-movimento`:V=!1,await $(`esconder a aura de movimento`,e=>e.auraMovimentoId=null),X();return;case`menu-encerrar-movimento`:{if(!I||!S.find(e=>e.id===I)?.ficha)return;V=!1,await $(`encerrar o movimento`,e=>e.auraMovimentoId=null);let e=null,t=await x.atualizarFicha(I,`cobrar o movimento`,t=>{(e=u(t.pa,t.par))&&(t.pa=e.pa,t.par=e.par)});if(!e){N=`Sem PA/PAr para mover.`,X();return}await q(`${t.nome} se move (gasta 1 ${e.gasto}).`),await G(),await da(I);return}case`menu-encerrar-turno`:I&&await ua(I);return;case`menu-atacar`:{if(!I)return;let t=S.find(e=>e.id===I);if(!t?.ficha)return;let n=t.ficha.equipamentos.find(t=>t.id===e.dataset.id&&t.kind===`arma`);if(!n){N=`Arma não encontrada na ficha.`,X();return}await no(n);return}case`menu-atacar-geral`:{if(!I)return;let e=S.find(e=>e.id===I);if(!e?.ficha)return;let t=Z();if(!t)return;let n=it(e.ficha,Q(e)??{x:0,y:0},sa(t.grupo),B),r=st(n);if(`erro`in r){N=r.erro,X();return}await no(r.arma);return}case`equipar-arma-menu`:if(!I)return;await x.atualizarFicha(I,`equipar a arma`,t=>{let n=t.equipamentos.find(t=>t.id===e.dataset.id);n&&(n.equipado=!0)}),N=``,await G();return;case`mira-escolher-alvo`:{let t=e.dataset.id,n=null;if(await $(`escolher o alvo da ação`,e=>{let r=oe(e,t,ca(),B);n=r.erro,r.erro||Object.assign(e,r.estado)}),n){N=n,X();return}N=``,v.isAvailable?location.search=ce({reacao:t}):X();return}case`mira-cancelar`:await ro(!1);return;case`reacao-cancelar`:await ro(!0);return;case`reacao-fechar`:v.isAvailable&&await ne();return;case`reacao-escolher`:await io(e.dataset.defesa,e.dataset.id);return;case`critico-escolher`:{let t=w.pendente;t&&await io(t.defesa??`esquiva`,t.talentoReacaoId,e.dataset.valor);return}case`menu-acao`:{if(!I)return;let t=S.find(e=>e.id===I);if(!t?.ficha)return;let n=e.dataset.nome;if(n===`Atacar`){let e=Z();if(!e)return;let n=it(t.ficha,Q(t)??{x:0,y:0},sa(e.grupo),B),r=st(n);if(`erro`in r){N=r.erro,X();return}await no(r.arma);return}let r=h.find(e=>e.nome===n);if(!r)return;let i=structuredClone(t.ficha),o=0,s=0;if(r.tipo===`complexa`?i.pa>=2?o=2:(o=1,s=1):r.tipo===`reacao`&&i.par>=1?s=1:o=1,i.pa<o||i.par<s){N=`Sem PA/PAr para ${n}.`,X();return}await x.atualizarFicha(I,`cobrar ${n}`,e=>{e.pa=Math.max(0,e.pa-o),e.par=Math.max(0,e.par-s)});let c=`${i.nome} usa ${n} (${[o?`${o} PA`:``,s?`${s} PAr`:``].filter(Boolean).join(` + `)})`;if(r.teste){let e=r.teste.split(` `)[0];if(a.includes(e)){let t=an((Z()?.repetidas??[]).includes(n)?-1:0,i.atributos[e],k);await ao(I,n,t.grau===`falha`||t.grau===`falha-critica`),c+=`: ${e} [${t.dados.join(`, `)}] ${W(t.modificador)} = ${t.total} vs CD ${t.cd} — ${rn[t.grau]}`}}await q(c),z=null,await G(),r.tipo!==`reacao`&&await da(I);return}case`menu-talento`:{if(!I)return;let t=S.find(e=>e.id===I);if(!t?.ficha)return;let n=t.ficha.talentos.find(t=>t.id===e.dataset.id);if(!n)return;let r=0;if(n.escalavel){let e=Math.max(0,_.tetoPmTalento-n.custoPm),t=window.prompt(`Talento escalável (+*): quantos PM extras? (0 a ${e})`,`0`);if(t===null)return;r=Math.max(0,Math.min(e,Math.trunc(Number(t)||0)))}let i=n.custoPm+r,a=t.ficha;if(a.pm.atual<i||a.pa<n.custoPa||a.par<n.custoPar){N=`Saldo insuficiente para ${n.nome}.`,X();return}let o=cr(n.alcance);if(n.teste||o>0){await to({tipo:`talento`,atacanteId:I,rotulo:n.nome,atributo:n.teste||`INT`,dadoDano:lr(n),areaRaioQ:o,degrauBase:0,custoPm:i,talentoId:n.id});return}await x.atualizarFicha(I,`cobrar ${n.nome}`,e=>{e.pm.atual=Math.max(0,e.pm.atual-i),e.pa=Math.max(0,e.pa-n.custoPa),e.par=Math.max(0,e.par-n.custoPar)}),await q(`${a.nome} usa ${n.nome} (${i} PM${r?`, +${r} escalado`:``}${n.custoPa?` · ${n.custoPa} PA`:``}${n.custoPar?` · ${n.custoPar} PAr`:``})`,`talento`),z=null,await G(),await da(I);return}case`nova-rodada`:await $(`virar a rodada`,e=>{e.rodada+=1,e.combatentes.forEach(e=>e.agiu=!1)}),await q(`Rodada ${w.rodada} — iniciativa: ${w.iniciativa===`aliados`?`Aliados`:`Ameaças`}`,`sistema`);return;case`passar-iniciativa`:await $(`passar a iniciativa`,e=>e.iniciativa=e.iniciativa===`aliados`?`ameacas`:`aliados`),await q(`Iniciativa passada para ${s(w.iniciativa)} (Rodada ${w.rodada}).`,`sistema`);return;case`add-combatente`:{let t=S.find(t=>t.id===e.dataset.id);if(!t?.ficha)return;let n={tokenId:t.id,nome:t.ficha.nome,grupo:e.dataset.grupo,agiu:!1,chefe:e.dataset.chefe===`1`||t.ficha.categoria===`chefe`||void 0};await $(`adicionar combatente`,e=>e.combatentes.push(n));return}case`remover-combatente`:await $(`remover combatente`,t=>t.combatentes=t.combatentes.filter(t=>t.tokenId!==e.dataset.id));return;case`abrir-menu-token`:{let t=e.dataset.id;w=await x.marcarAgindo(t),X(),v.isAvailable&&!await ot(t,{menu:t})&&(N=`O menu do token não abriu; tente Agir no botão direito.`,X());return}case`destravar-pendente`:{if(!E||!w.pendente)return;let e=w.pendente.rotulo;w=await x.limparPendente(`destravar a ação pendente`),await q(`O mestre destravou a ação pendente (${e}).`,`sistema`),X();return}case`turno`:{let t=e.dataset.falha===`1`,n=e.dataset.id,r=w.combatentes.find(e=>e.tokenId===n),i=w.rodada;await $(`concluir o turno pelo painel`,e=>{let r=e.combatentes.find(e=>e.tokenId===n);r&&(r.agiu=!0,e.iniciativa=t?r.grupo===`aliados`?`ameacas`:`aliados`:r.grupo,e.agindoId===n&&(e.agindoId=null),e.combatentes.length&&e.combatentes.every(e=>e.agiu)&&(e.rodada+=1,e.combatentes.forEach(e=>e.agiu=!1)))}),r&&await q(c(r.nome,t,w.iniciativa,i,w.rodada),`sistema`);return}case`folego-combatente`:{let n=S.find(t=>t.id===e.dataset.id);if(!n?.ficha)return;await x.atualizarFicha(n.id,`aplicar o Fôlego de Combate`,e=>{let n=t(e.tipo,e.categoria);Object.assign(e,ae(n.pa,n.par,e.divida)),e.bloqueiosGratisUsados=0}),await G()}}}function lo(){let e=document.activeElement;return!!e&&[`INPUT`,`TEXTAREA`,`SELECT`].includes(e.tagName)}async function uo(){X(),x.onCombateChange(e=>{w=e,lo()||X()}),x.onChatChange(e=>{T=e,lo()||X()}),x.onTokensChange(()=>void G().catch(e=>console.warn(`[Degraus] recarregar tokens falhou`,e))),v.isAvailable&&!I&&!L&&v.player.onChange(e=>{let t=e.selection;t?.length===1&&S.some(e=>e.id===t[0])&&C!==t[0]&&(C=t[0],lo()||X())});let e=await nt(x);if(E=e.ehGM,B=e.grade,w=e.combate,T=e.chat,S=e.tokens,!C&&S.length&&(C=S[0].id),e.erros.length&&(console.warn(`[Degraus] carga inicial parcial:`,e.erros),N=`Parte do painel não carregou (${e.erros.join(`; `)}). Se a cena acabou de abrir, aguarde um instante.`),X(),I&&w.ativo&&w.agindoId===I){let e=w.combatentes.find(e=>e.tokenId===I),t=S.find(e=>e.id===I);if(e&&t?.ficha&&r(t.ficha)>0&&e.sangramentoRodada!==w.rodada){let{ficha:e,eventos:n}=sr(t.ficha);await x.atualizarFicha(I,`cobrar o Sangrando`,t=>Object.assign(t,e)),await $(`marcar o Sangrando cobrado na rodada`,e=>{let t=e.combatentes.find(e=>e.tokenId===I);t&&(t.sangramentoRodada=e.rodada)});for(let e of n)await q(e,`condicao`);await G()}}}async function es(){try{await uo()}catch(e){console.error(`[Degraus] falha ao abrir o painel`,e),N=`Falha ao abrir o painel: ${le(e)}`,X()}}v.isAvailable?v.onReady(()=>void es()):es();
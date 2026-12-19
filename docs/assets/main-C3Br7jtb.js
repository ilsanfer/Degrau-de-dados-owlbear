import{$ as e,B as t,E as n,F as r,G as i,H as a,I as o,J as s,K as c,L as l,N as u,O as d,P as f,Q as p,U as m,V as h,W as ee,X as te,Y as ne,Z as g,a as re,l as ie,m as ae,n as oe,o as se,p as ce,q as le,r as ue,s as de,t as et,v as tt,w as nt,y as rt,z as it}from"./menu-token-u7ohKsqO.js";var at=[{degrau:-4,dados:[4,4],rotulo:`2d4`},{degrau:-3,dados:[4,6],rotulo:`1d4+1d6`},{degrau:-2,dados:[6,6],rotulo:`2d6`},{degrau:-1,dados:[6,8],rotulo:`1d6+1d8`},{degrau:0,dados:[8,8],rotulo:`2d8`},{degrau:1,dados:[8,10],rotulo:`1d8+1d10`},{degrau:2,dados:[10,10],rotulo:`2d10`},{degrau:3,dados:[10,12],rotulo:`1d10+1d12`},{degrau:4,dados:[12,12],rotulo:`2d12`}];function ot(e){return Math.max(-4,Math.min(4,Math.trunc(e)||0))}function st(e){let t=at[ot(e)+4];return{dados:[...t.dados],rotulo:t.rotulo}}function _(e){return e-10}var ct={critico:`Sucesso Crítico`,sucesso:`Sucesso`,falha:`Falha`,"falha-critica":`Falha Crítica`};function v(e,t=Math.random){return 1+Math.floor(t()*e)}function lt(e,t,n,r=Math.random){let i=ot(e),{dados:a,rotulo:o}=st(i),s=a.map(e=>v(e,r)),c=_(t),l=s.reduce((e,t)=>e+t,0)+c;return{degrau:i,rotuloDados:o,dados:s,modificador:c,total:l,cd:n,grau:function(e,t){return e>=t+4?`critico`:e>=t?`sucesso`:e<=t-4?`falha-critica`:`falha`}(l,n)}}function ut(e,t){let n=Math.floor(t/2);return e<n?n:e}function dt(e,t,n=Math.random){let r=v(e,n),i=t?r:ut(r,e);return{faces:e,bruto:r,final:i,pisoAplicado:i!==r,area:t}}function en(e,t){return t===1?e>4?{dado:e-2,esgotou:!1}:{dado:4,esgotou:!0}:{dado:e,esgotou:!1}}function tn(e){let t={};e.nome.trim()||(t.nome=`Dê um nome.`);let n=a.find(t=>t.nome===e.ancestralidade);n||(t.ancestralidade=`Escolha a ancestralidade.`);let r=0;for(let i of d){let a=e.atributos[i];r+=a,(!Number.isInteger(a)||a<g.atributoMinCriacao||a>g.atributoMaxCriacao)&&(t[`atr-${i}`]=`${i} entre ${g.atributoMinCriacao} e ${g.atributoMaxCriacao} na criação.`),n?.restrito===i&&a>10&&(t[`atr-${i}`]=`${i} é o atributo restrito de ${n.nome}: não recebe bônus (máx. 10).`)}return r!==g.somaAtributosCriacao&&(t.atributos=`Distribua exatamente ${g.somaAtributosCriacao} pontos (base 10 + 1 livre; ajuste −1/+1 é neutro). Atual: ${r}.`),ne.includes(e.origem)||(t.origem=`Escolha a origem.`),te.includes(e.profissao)||(t.profissao=`Escolha a profissão.`),(!Number.isInteger(e.nivel)||e.nivel<1||e.nivel>g.nivelMax)&&(t.nivel=`Nível entre 1 e ${g.nivelMax}.`),e.talentos.forEach((e,n)=>{e.nome.trim()||(t[`talento-${n}`]=n===0?`Nomeie o talento de ancestralidade.`:`Nomeie o talento geral.`),(e.custoPm<0||e.custoPm>g.tetoPmTalento)&&(t[`talento-${n}-pm`]=`Custo entre 0 e ${g.tetoPmTalento} PM.`)}),i.some(t=>t.id===e.kitId)||(t.kit=`Escolha um kit inicial.`),t}function nn(e){let t=o(e.nome.trim());t.tipo=e.tipo,t.categoria=e.tipo===`ameaca`?e.categoria:void 0,t.ancestralidade=e.ancestralidade,t.origem=e.origem,t.profissao=e.profissao,t.nivel=e.nivel,t.atributos={...e.atributos};let n=p(e.atributos,e.nivel,t.categoria);t.pv={atual:n.pv,max:n.pv},t.pm={atual:n.pm,max:n.pm};let r=t.categoria?m[t.categoria]:null;return t.pa=r?.pa??2,t.par=r?.par??1,t.riqueza=g.riquezaInicial,t.dadoRiqueza=g.dadoRiquezaInicial,t.talentos=e.talentos.map(e=>({...e})),t.equipamentos=(i.find(t=>t.id===e.kitId)??i[0]).itens.map(f),t}function rn(e){return e.equipamentos.find(e=>e.kind===`defesa`&&e.equipado&&e.tipoDefesa?.startsWith(`armadura`))}function an(e){return e.equipamentos.find(e=>e.kind===`defesa`&&e.equipado&&e.tipoDefesa?.startsWith(`escudo`))}function on(e){let t=an(e);return t?.tipoDefesa===`escudo-pesado`?2:+!!t}function y(e){return rn(e)?.dadoBloqueio??an(e)?.dadoBloqueio??null}function sn(e,t,n){if(t===`nenhuma`)return{pa:0,par:0,divida:0,gratuito:!0,rotulo:`sem reação`};if(t===`talento`&&n){let t={pa:0,par:0,divida:0,gratuito:!1,rotulo:`${n.custoPm} PM`};e.pm.atual=Math.max(0,e.pm.atual-n.custoPm);for(let r=0;r<n.custoPar;r++)cn(e,t,!0);for(let r=0;r<n.custoPa;r++)cn(e,t,!1);return n.custoPa&&(t.rotulo+=` · ${n.custoPa} PA`),n.custoPar&&(t.rotulo+=` · ${n.custoPar} PAr`),t}if(t===`esquiva`){let t=rn(e);if(!t||t.tipoDefesa===`armadura-leve`)return{pa:0,par:0,divida:0,gratuito:!0,rotulo:`esquiva livre`}}if(t===`bloqueio`){let t=on(e),n=e.bloqueiosGratisUsados??0;if(n<t)return e.bloqueiosGratisUsados=n+1,{pa:0,par:0,divida:0,gratuito:!0,rotulo:`bloqueio grátis do escudo`}}let r={pa:0,par:0,divida:0,gratuito:!1,rotulo:``};return cn(e,r,!0),r.rotulo=r.par?`1 PAr`:r.pa?`1 PA`:`1 Dívida Tática`,r}function cn(e,t,n){n&&e.par>0?(--e.par,t.par+=1):e.pa>0?(--e.pa,t.pa+=1):e.par>0?(--e.par,t.par+=1):(e.divida+=1,t.divida+=1)}function ln(e,t){let n=0,r=[],i=t.condicoes.includes(`Exposto`);return i&&(n+=1,r.push(`vantagem: alvo Exposto`)),t.condicoes.includes(`Caído`)&&(n+=1,r.push(`vantagem: alvo Caído`)),t.condicoes.includes(`Flanqueado`)&&(n+=1,r.push(`vantagem: alvo Flanqueado`)),e.condicoes.includes(`Caído`)&&(--n,r.push(`desvantagem: atacante Caído`)),{delta:n,notas:r,consomeExposto:i}}function un(e,t,n){if(t<=0)return;let r=e.pv.atual;e.pv.atual=Math.max(0,e.pv.atual-t),n.push(`${e.nome} sofre ${t} de dano`),r>0&&e.pv.atual===0&&(e.condicoes.includes(`Fora de Combate`)||e.condicoes.push(`Fora de Combate`),e.cicatrizes<3&&(e.cicatrizes+=1),n.push(`${e.nome} cai Fora de Combate e ganha 1 Cicatriz (${e.cicatrizes}/3)`))}function dn(e){let t=e.rng??Math.random,n=structuredClone(e.atacante),r=structuredClone(e.alvo),i=[],a=sn(r,e.defesa,e.talentoReacao),o=ln(n,r);if(o.consomeExposto&&(r.condicoes=r.condicoes.filter(e=>e!==`Exposto`)),e.defesa===`bloqueio`){let o=e.dadoDano??6,s=v(o,t),c=e.area?s:ut(s,o),l=y(r),u=l?v(l,t):0,d=Math.max(1,c-u);return i.push(`${n.nome} · ${e.rotuloAcao} contra ${r.nome}: bloqueio (${a.rotulo}) — dano d${o} ${s}${c===s?``:` → ${c} (Piso)`} − bloqueio ${u} = ${d}`),un(r,d,i),{atacante:n,alvo:r,teste:null,grau:null,acertou:!0,falhou:!1,danoBruto:s,danoFinal:d,bloqueio:u,custoReacao:a,eventos:i,precisaEscolhaCritico:!1}}let s=function(e,t,n){return t===`talento`&&n?.teste?e.atributos[n.teste]:e.atributos.DES}(r,e.defesa,e.talentoReacao),c=e.testePronto??lt(e.degrauBase+o.delta,n.atributos[e.atributo],s,t),l=c.grau,u=l===`falha`||l===`falha-critica`,d=e.defesa===`esquiva`?`Esquiva CD ${s}`:e.defesa===`talento`?`${e.talentoReacao?.nome??`talento de reação`} CD ${s}`:`CD ${s}`;if(i.push(`${n.nome} · ${e.rotuloAcao} contra ${r.nome} (${d}${o.notas.length?`; ${o.notas.join(`, `)}`:``}): [${c.dados.join(`, `)}] ${c.modificador>=0?`+`:``}${c.modificador} = ${c.total} — ${ct[l]}`),l===`falha-critica`&&e.defesa===`esquiva`&&(n.condicoes.includes(`Exposto`)||n.condicoes.push(`Exposto`),i.push(`Esquiva Crítica: ${n.nome} fica Exposto`)),l===`critico`&&e.dadoDano&&!e.criticoEscolha)return{atacante:n,alvo:r,teste:c,grau:l,acertou:!0,falhou:!1,danoBruto:0,danoFinal:0,bloqueio:null,custoReacao:a,eventos:i,precisaEscolhaCritico:!0};let f=0,p=0,m=!u||!!e.area;if(e.dadoDano&&m){let n=e.dadoDano;l===`critico`&&e.criticoEscolha===`impacto`?(p=f=n,i.push(`Impacto: dano maximizado d${n} = ${n}`)):(f=v(n,t),p=e.area?f:ut(f,n),e.area&&u?(p=Math.floor(p/2),i.push(`Área: esquiva reduz o dano à metade (${f} → ${p})`)):i.push(`Dano d${n}: ${f}${p===f?` = ${p}`:` → ${p} (Piso)`}`)),l===`critico`&&e.criticoEscolha===`abertura`&&(r.condicoes.includes(`Exposto`)||r.condicoes.push(`Exposto`),i.push(`Abertura: ${r.nome} fica Exposto`)),un(r,p,i)}else u&&i.push(`${r.nome} evita o golpe`);return{atacante:n,alvo:r,teste:c,grau:l,acertou:!u,falhou:u,danoBruto:f,danoFinal:p,bloqueio:null,custoReacao:a,eventos:i,precisaEscolhaCritico:!1}}function er(e){let t=structuredClone(e),n=[],r=l(t);return r>0&&t.pv.atual>0&&(n.push(`${t.nome} sangra no início do turno (${r} marca${r>1?`s`:``})`),un(t,r,n)),{ficha:t,eventos:n}}function tr(e){let t=(e??``).toLowerCase(),n=t.match(/[áa]rea[^0-9]*(\d+)\s*q/)??t.match(/raio[^0-9]*(\d+)\s*q/);return n?Number(n[1]):0}function nr(e){let t=e.efeito.match(/1d(\d+)/i);return t?Number(t[1]):void 0}var b=new URLSearchParams(location.search),x=re(),S=[],C=b.get(`token`),w=u(),T=[],E=!1,D=null,O={FOR:0,DES:0,INT:0,VON:0},k=10,A=null,j=null,M=null,N=!1,P=``,F=null,rr=null,I={},L=b.get(`menu`),R=b.get(`reacao`),z=b.get(`aba`)===`iniciativa`?`iniciativa`:`ficha`,B=null,V={dpi:150,temGrade:!0,tipo:`SQUARE`},H=!1,U=document.getElementById(`app`),ir=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.4" fill="currentColor" stroke="none"/></svg>`,ar=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 4.5v15z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>`,or=`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4l11 11M20 4L9 15M4 4v4M4 4h4M20 4v4M20 4h-4M14 14l4 4M10 14l-4 4"/></svg>`;function W(e){return String(e??``).replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`).replaceAll(`"`,`&quot;`)}function sr(){return S.find(e=>e.id===C)??S[0]??null}function G(e){return e>=0?`+${e}`:`${e}`}async function K(){S=await x.listarTokens(),!C&&S.length&&(C=S[0].id),S.length&&P.startsWith(`Parte do painel`)&&(P=``),Z()}async function q(e){let t=sr();t?.ficha&&(t.ficha=await x.atualizarFicha(t.id,`salvar a ficha`,e),Z())}async function J(e,t=`rolagem`){await x.registrarEvento(e,t),T=await x.getChat(),Z()}function Y(e){let t=[];return e.custoPm&&t.push(`${e.custoPm} PM${e.escalavel?` +*`:``}`),e.custoPa&&t.push(`${e.custoPa} PA`),e.custoPar&&t.push(`${e.custoPar} PAr`),t.length?t.join(` · `):`passivo`}function cr(e,t,n=`— escolher —`){return`<option value="">${n}</option>`+e.map(e=>`<option ${e===t?`selected`:``}>${W(e)}</option>`).join(``)}function X(e){return I[e]?`<p class="erro">${W(I[e])}</p>`:``}function Z(){let e=sr();R?(U.innerHTML=si(),aa()):L?(U.innerHTML=ui(),aa()):(U.innerHTML=`
    <header class="topo">
      <div class="topo-linha">
        <h1 class="titulo">Degraus de Dados</h1>
        <button class="botao-icone" data-acao="abrir-referencia" title="Referência rápida v1.6">${ar}<span>Referência</span></button>
      </div>
      ${x.demo?`<p class="nota demo">Modo demo (fora do Owlbear)${E?` · <span class="selo-chefe">GM</span>`:``}</p>`:E?`<p class="nota"><span class="selo-chefe">Mestre</span></p>`:``}
      <label class="campo"><span>Personagem</span>
        <select id="sel-token">
          ${S.length?S.map(t=>`<option value="${W(t.id)}" ${e?.id===t.id?`selected`:``}>${W(t.ficha?.nome??t.nome)}${t.ficha?``:` (sem ficha)`}</option>`).join(``):`<option>Nenhum token na cena</option>`}
        </select>
      </label>
    </header>
    <nav class="abas">
      <button data-acao="aba" data-valor="ficha" class="${z===`ficha`?`ativa`:``}">Ficha</button>
      <button data-acao="aba" data-valor="iniciativa" class="${z===`iniciativa`?`ativa`:``}">Iniciativa${w.ativo?` · R${w.rodada}`:``}</button>
      <button data-acao="aba" data-valor="chat" class="${z===`chat`?`ativa`:``}">Chat</button>
      <button data-acao="aba" data-valor="bastidores" class="${z===`bastidores`?`ativa`:``}">Bastidores</button>
    </nav>
    ${P?`<p class="aviso">${W(P)}</p>`:``}
    ${z===`iniciativa`?ai(e):z===`chat`?oi():z===`bastidores`?ci():e?e.ficha?dr(e):lr(e):`<section class="cartao"><p class="vazio">Nenhum token de personagem na cena. Arraste um token para o mapa.</p></section>`}
    ${N?`<div class="overlay" data-acao-fundo="fechar-referencia">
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
  </div>`:``}`,aa())}function lr(e){F&&rr===e.id||(F=function(e){return{tipo:`personagem`,categoria:`comum`,nome:e,ancestralidade:`Humano`,atributos:{FOR:10,DES:10,INT:10,VON:11},origem:``,profissao:``,nivel:1,talentos:[t(),t()],kitId:i[0].id}}(e.nome),rr=e.id,I={});let n=F,r=a.find(e=>e.nome===n.ancestralidade),o=p(n.atributos,n.nivel,n.tipo===`ameaca`?n.categoria:void 0),s=d.reduce((e,t)=>e+n.atributos[t],0);return`<section class="cartao criacao">
    <h3>Criar ficha — ${W(e.nome)}</h3>
    <div class="linha">
      <button data-acao="criacao-tipo" data-valor="personagem" class="${n.tipo===`personagem`?`primario`:``}">Personagem</button>
      <button data-acao="criacao-tipo" data-valor="ameaca" class="${n.tipo===`ameaca`?`primario`:``}">Ameaça</button>
      ${n.tipo===`ameaca`?`<select data-criacao="categoria">${Object.keys(m).map(e=>`<option value="${e}" ${n.categoria===e?`selected`:``}>${m[e].nome} (${m[e].custoP===`total`?`total P`:m[e].custoP+`P`})</option>`).join(``)}</select>`:``}
    </div>
    ${n.tipo===`ameaca`?`<p class="nota">${W(m[n.categoria].nota)} · ${m[n.categoria].pa} PA + ${m[n.categoria].par} PAr</p>`:``}
    <label class="campo"><span>Nome</span><input data-criacao="nome" value="${W(n.nome)}"></label>${X(`nome`)}
    <div class="grade">
      <label class="campo"><span>Ancestralidade</span><select data-criacao="ancestralidade">${a.map(e=>`<option ${e.nome===n.ancestralidade?`selected`:``}>${e.nome}</option>`).join(``)}</select></label>
      <label class="campo"><span>Nível</span><input type="number" min="1" max="12" data-criacao="nivel" value="${n.nivel}"></label>
    </div>${X(`ancestralidade`)}${X(`nivel`)}
    ${r?.restrito?`<p class="nota">${r.nome}: ${r.restrito} restrito (sem bônus). +1 ponto livre nos outros.</p>`:`<p class="nota">Humano: sem restrição e sem talento de ancestralidade.</p>`}
    <h4>Atributos <span class="nota">(${s}/${g.somaAtributosCriacao} pontos)</span></h4>
    <div class="grade atributos-criacao">
      ${d.map(e=>`<label class="campo"><span>${e}${r?.restrito===e?` (restrito)`:``}</span>
        <input type="number" min="9" max="12" data-criacao-atr="${e}" value="${n.atributos[e]}"></label>${X(`atr-${e}`)}`).join(``)}
    </div>${X(`atributos`)}
    <p class="nota">PV ${o.pv} · PM ${o.pm} (calculados)</p>
    <div class="grade">
      <label class="campo"><span>Origem</span><select data-criacao="origem">${cr(ne,n.origem)}</select></label>
      <label class="campo"><span>Profissão</span><select data-criacao="profissao">${cr(te,n.profissao)}</select></label>
    </div>${X(`origem`)}${X(`profissao`)}
    <h4>Talentos iniciais</h4>
    ${n.talentos.map((e,t)=>`<div class="talento-form">
      <label class="campo"><span>${t===0?`Talento de ancestralidade`:`Talento geral`}</span>
      <input data-criacao-talento="${t}" data-sub="nome" value="${W(e.nome)}" placeholder="Nome do talento"></label>${X(`talento-${t}`)}
      <div class="grade">
        <label class="campo"><span>Custo PM</span><input type="number" min="0" max="5" data-criacao-talento="${t}" data-sub="custoPm" value="${e.custoPm}"></label>
        <label class="campo"><span>Ação</span><select data-criacao-talento="${t}" data-sub="acao"><option value="">— nenhuma/passivo —</option>${h.map(t=>`<option ${t.nome===e.acao?`selected`:``}>${t.nome}</option>`).join(``)}</select></label>
      </div>${X(`talento-${t}-pm`)}
    </div>`).join(``)}
    <label class="campo"><span>Kit inicial</span><select data-criacao="kitId">${i.map(e=>`<option value="${e.id}" ${n.kitId===e.id?`selected`:``}>${W(e.nome)}</option>`).join(``)}</select></label>${X(`kit`)}
    ${Object.keys(I).length?`<div class="erro-resumo" role="alert"><b>Confira ${Object.keys(I).length} ${Object.keys(I).length===1?`campo`:`campos`}:</b><ul>${Object.values(I).map(e=>`<li>${W(e)}</li>`).join(``)}</ul></div>`:``}
    <button class="primario grande" data-acao="criar-ficha-guiada">Criar ficha</button>
    <button data-acao="criar-invocado">Preset: O Invocado</button>
  </section>`}function ur(e,t,n,r,i){return`<div class="recurso">
    <span class="recurso-rotulo">${e}</span>
    <button class="mini" data-acao="res" data-campo="${t}.atual" data-delta="-1">−</button>
    <div class="barra ${i}"><div class="barra-fill" style="width:${r>0?Math.max(0,Math.min(100,n/r*100)):0}%"></div>
      <span class="barra-texto">${n}/${r}</span></div>
    <button class="mini" data-acao="res" data-campo="${t}.atual" data-delta="1">+</button>
    <input class="max-input" type="number" title="Máximo" data-campo="${t}.max" value="${r}">
  </div>`}function dr(e){let t=e.ficha;return`
  <section class="cartao">
    <input class="nome-personagem" data-campo="nome" value="${W(t.nome)}" aria-label="Nome">
    <p class="nota">${t.tipo===`ameaca`?`Ameaça · ${m[t.categoria??`comum`].nome}`:`Personagem`} · Nível ${t.nivel} · PA ${t.pa} · PAr ${t.par}</p>
    <div class="grade">
      <label class="campo"><span>Ancestralidade</span><input data-campo="ancestralidade" value="${W(t.ancestralidade)}"></label>
      <label class="campo"><span>Nível</span><input type="number" min="1" max="12" data-campo="nivel" value="${t.nivel}"></label>
      <label class="campo"><span>Origem</span><select data-campo="origem">${cr(ne,t.origem)}</select></label>
      <label class="campo"><span>Profissão</span><select data-campo="profissao">${cr(te,t.profissao)}</select></label>
      <label class="campo"><span>XP</span><input type="number" min="0" data-campo="xp" value="${t.xp}"></label>
      <label class="campo"><span>Riqueza</span><input type="number" min="1" max="5" data-campo="riqueza" value="${t.riqueza}"></label>
    </div>
    ${ur(`PV`,`pv`,t.pv.atual,t.pv.max,`pv`)}
    ${ur(`PM`,`pm`,t.pm.atual,t.pm.max,`pm`)}
    <div class="linha">
      <span>Cicatrizes: <b>${t.cicatrizes}/${g.cicatrizesMax}</b>${E?` <span class="selo-chefe">GM</span>`:` <span class="nota">(só o mestre altera)</span>`}</span>
      ${E?`<button class="mini" data-acao="cicatriz" data-delta="-1">−</button><button class="mini" data-acao="cicatriz" data-delta="1">+</button>`:``}
      <button data-acao="rolar-riqueza">Riqueza d${t.dadoRiqueza}</button>
    </div>
  </section>
  <section class="cartao">
    <h3>Atributos</h3>
    <div class="atributos-grade">${d.map(e=>function(e,t){let n=e.atributos[t];return`<div class="atributo ${D===t?`aberto`:``}">
    <button class="atributo-rolar" data-acao="abrir-atributo" data-atr="${t}" title="Rolar teste de ${t}">
      <span class="atributo-nome">${t}</span><span class="atributo-mod">${G(_(n))}</span>${ir}
    </button>
    <div class="atributo-rodape">
      <input class="atributo-valor" type="number" min="1" max="14" data-campo="atributos.${t}" value="${n}" aria-label="Valor de ${t}">
      <span class="nota">CD ${n}</span>
    </div>
  </div>`}(t,e)).join(``)}</div>
    ${D?ei(t,D):`<p class="nota">Clique num atributo para rolar o teste na escada.</p>`}
  </section>
  <section class="cartao">
    <div class="secao-topo"><h3>Talentos</h3><button class="mini-texto" data-acao="add-talento">+ Talento</button></div>
    ${t.talentos.length?t.talentos.map(e=>ti(t,e)).join(``):`<p class="vazio">Nenhum talento.</p>`}
  </section>
  <section class="cartao">
    <div class="secao-topo"><h3>Equipamentos</h3>
      <span><button class="mini-texto" data-acao="add-equip" data-kind="arma">+ Arma</button>
      <button class="mini-texto" data-acao="add-equip" data-kind="defesa">+ Defesa</button>
      <button class="mini-texto" data-acao="add-equip" data-kind="item">+ Item</button></span></div>
    <p class="nota">Esquiva CD = DES ${t.atributos.DES} · Bloqueio ${y(t)?`d${y(t)}`:`—`}</p>
    ${t.equipamentos.length?t.equipamentos.map(e=>ri(t,e)).join(``):`<p class="vazio">Nenhum equipamento.</p>`}
  </section>
  <section class="cartao">
    <h3>Notas</h3>
    <textarea data-campo="notas" rows="3">${W(t.notas)}</textarea>
  </section>`}function ei(e,t){let n=O[t],{rotulo:r}=st(n),i=A?.atr===t?A:null;return`<div class="painel-rolagem">
    <div class="painel-topo"><b>Teste de ${t}</b><span class="nota">${e.atributos[t]} (${G(_(e.atributos[t]))}) · CD passiva ${e.atributos[t]}</span>
      <button class="mini" data-acao="fechar-atributo">✕</button></div>
    <div class="linha degrau">
      <button data-acao="degrau" data-atr="${t}" data-delta="-1" title="Desvantagem">−</button>
      <div class="escada-mini">${[-4,-3,-2,-1,0,1,2,3,4].map(e=>`<button class="degrau-ponto ${e===n?`ativo`:``}" data-acao="degrau-exato" data-atr="${t}" data-valor="${e}" title="${st(e).rotulo}">${e>0?`+${e}`:e}</button>`).join(``)}</div>
      <button data-acao="degrau" data-atr="${t}" data-delta="1" title="Vantagem">+</button>
    </div>
    <div class="linha">
      <label class="campo-inline">CD <input id="cd-teste" type="number" value="${k}"></label>
      <button class="primario grande" data-acao="rolar-teste" data-atr="${t}">${ir} Rolar ${t} (${r}${G(_(e.atributos[t]))})</button>
    </div>
    ${i?`<p class="resultado grau-${i.grau}">${W(i.texto)}</p>`:``}
  </div>`}function ti(e,t){let n=j===t.id,r=e.pm.atual<t.custoPm||e.pa<t.custoPa||e.par<t.custoPar;return`<div class="talento">
    <button class="talento-topo" data-acao="abrir-talento" data-id="${t.id}">
      <span class="talento-nome">${W(t.nome||`(sem nome)`)}</span>
      <span class="talento-custo">${W(Y(t))}</span>
    </button>
    ${n?`<div class="talento-detalhe">
      ${t.gatilho?`<p><b>Gatilho:</b> ${W(t.gatilho)}</p>`:``}
      ${t.acao?`<p><b>Ação:</b> ${W(t.acao)}</p>`:``}
      ${t.teste?`<p><b>Teste do alvo:</b> ${t.teste}</p>`:``}
      ${t.alcance?`<p><b>Alcance/área:</b> ${W(t.alcance)}</p>`:``}
      ${t.efeito?`<p>${W(t.efeito)}</p>`:``}
      ${t.contrapartida?`<p class="nota"><b>Contrapartida:</b> ${W(t.contrapartida)}</p>`:``}
      <div class="linha">
        <button class="primario" data-acao="usar-talento" data-id="${t.id}" ${r?`disabled`:``}>Usar (${W(Y(t))})</button>
        <button data-acao="remover-talento" data-id="${t.id}">Remover</button>
      </div>
      ${r?`<p class="nota">Saldo insuficiente (PM ${e.pm.atual} · PA ${e.pa} · PAr ${e.par}).</p>`:``}
      <details><summary>Editar talento</summary>
        <label class="campo"><span>Nome</span><input data-talento="${t.id}" data-sub="nome" value="${W(t.nome)}"></label>
        <label class="campo"><span>Gatilho / momento</span><input data-talento="${t.id}" data-sub="gatilho" value="${W(t.gatilho)}" placeholder="Quando atacar..."></label>
        <div class="grade">
          <label class="campo"><span>Ação</span><select data-talento="${t.id}" data-sub="acao"><option value="">— nenhuma/passivo —</option>${h.map(e=>`<option ${e.nome===t.acao?`selected`:``}>${e.nome}</option>`).join(``)}</select></label>
          <label class="campo"><span>Teste do alvo</span><select data-talento="${t.id}" data-sub="teste"><option value="">— sem teste —</option>${d.map(e=>`<option ${e===t.teste?`selected`:``}>${e}</option>`).join(``)}</select></label>
          <label class="campo"><span>Custo PM</span><input type="number" min="0" max="5" data-talento="${t.id}" data-sub="custoPm" value="${t.custoPm}"></label>
          <label class="campo"><span>Custo PA</span><input type="number" min="0" max="3" data-talento="${t.id}" data-sub="custoPa" value="${t.custoPa}"></label>
          <label class="campo"><span>Custo PAr</span><input type="number" min="0" max="1" data-talento="${t.id}" data-sub="custoPar" value="${t.custoPar}"></label>
          <label class="campo"><span>Alcance/área</span><input data-talento="${t.id}" data-sub="alcance" value="${W(t.alcance)}" placeholder="Curto (6q), Área 3q..."></label>
        </div>
        <label class="check"><input type="checkbox" data-talento="${t.id}" data-sub="escalavel" ${t.escalavel?`checked`:``}> Escalável (PM +*, teto ${g.tetoPmTalento})</label>
        <label class="campo"><span>Efeito</span><textarea data-talento="${t.id}" data-sub="efeito" rows="2">${W(t.efeito)}</textarea></label>
        <label class="campo"><span>Contrapartida</span><input data-talento="${t.id}" data-sub="contrapartida" value="${W(t.contrapartida)}"></label>
      </details>
    </div>`:``}
  </div>`}function ni(e){return e.kind===`arma`?c:e.tipoDefesa?.startsWith(`escudo`)?s:le}function ri(e,t){let n=M===t.id,r=t.kind===`arma`?`${t.tipoArma} · dano 1d${t.dadoDano} · ${W(t.alcance??``)}`:t.kind===`defesa`?`${t.tipoDefesa}${t.dadoBloqueio?` · bloqueio d${t.dadoBloqueio}`:` · bloqueios grátis`}`:`×${t.quantidade??1}`;return`<div class="talento">
    <button class="talento-topo" data-acao="abrir-equip" data-id="${t.id}">
      <span class="talento-nome">${t.equipado?`◆ `:``}${W(t.nome)}</span>
      <span class="talento-custo">${W(r)}</span>
    </button>
    ${n?`<div class="talento-detalhe">
      <div class="linha">
        <button data-acao="equipar" data-id="${t.id}">${t.equipado?`Desequipar`:`Equipar`}</button>
        ${t.kind===`arma`?`<button class="primario" data-acao="rolar-dano-equip" data-id="${t.id}">Rolar dano 1d${t.dadoDano}</button>`:``}
        ${t.kind===`defesa`&&t.dadoBloqueio?`<button class="primario" data-acao="rolar-bloqueio-equip" data-id="${t.id}">Rolar bloqueio d${t.dadoBloqueio}</button>`:``}
        <button data-acao="remover-equip" data-id="${t.id}">Remover</button>
      </div>
      ${t.modulos.length?`<p>${t.modulos.map((e,n)=>`<span class="selo ligado" title="${W(e.efeito)}">${W(e.nome)} <button class="mini" data-acao="remover-modulo" data-id="${t.id}" data-idx="${n}">✕</button></span>`).join(` `)}</p>`:``}
      <details><summary>Editar equipamento</summary>
        <label class="campo"><span>Nome</span><input data-equip="${t.id}" data-sub="nome" value="${W(t.nome)}"></label>
        ${t.kind===`arma`?`<div class="grade">
          <label class="campo"><span>Tipo</span><select data-equip="${t.id}" data-sub="tipoArma">${[`leve`,`pesada`,`desarmado`].map(e=>`<option ${e===t.tipoArma?`selected`:``}>${e}</option>`).join(``)}</select></label>
          <label class="campo"><span>Atributo</span><select data-equip="${t.id}" data-sub="atributo">${d.map(e=>`<option ${e===t.atributo?`selected`:``}>${e}</option>`).join(``)}</select></label>
          <label class="campo"><span>Dado de dano (faces)</span><input type="number" min="2" max="20" data-equip="${t.id}" data-sub="dadoDano" value="${t.dadoDano}"></label>
          <label class="campo"><span>Alcance</span><input data-equip="${t.id}" data-sub="alcance" value="${W(t.alcance??``)}"></label>
          <label class="campo"><span>Empunhadura</span><input data-equip="${t.id}" data-sub="empunhadura" value="${W(t.empunhadura??``)}"></label>
        </div>`:``}
        ${t.kind===`defesa`?`<div class="grade">
          <label class="campo"><span>Tipo</span><select data-equip="${t.id}" data-sub="tipoDefesa">${[`armadura-leve`,`armadura-pesada`,`escudo-leve`,`escudo-pesado`].map(e=>`<option ${e===t.tipoDefesa?`selected`:``}>${e}</option>`).join(``)}</select></label>
          <label class="campo"><span>Dado de bloqueio (faces, 0 = usa armadura)</span><input type="number" min="0" max="20" data-equip="${t.id}" data-sub="dadoBloqueio" value="${t.dadoBloqueio??0}"></label>
        </div>`:``}
        ${t.kind===`item`?`<div class="grade">
          <label class="campo"><span>Quantidade</span><input type="number" min="0" data-equip="${t.id}" data-sub="quantidade" value="${t.quantidade??1}"></label>
          <label class="campo"><span>Descrição</span><input data-equip="${t.id}" data-sub="descricao" value="${W(t.descricao??``)}"></label>
        </div>`:``}
        ${t.kind===`item`?``:`<label class="campo"><span>Adicionar módulo do catálogo</span>
          <select data-modulo-catalogo="${t.id}"><option value="">— escolher —</option>
          ${ni(t).filter(e=>!t.modulos.some(t=>t.nome===e.nome)).map(e=>`<option value="${W(e.nome)}">${W(e.nome)} — ${W(e.efeito)}</option>`).join(``)}</select></label>
        <div class="linha"><input id="modulo-custom-${t.id}" placeholder="Módulo personalizado (nome)">
          <button data-acao="add-modulo-custom" data-id="${t.id}">Adicionar</button></div>`}
      </details>
    </div>`:``}
  </div>`}function ii(e){return S.find(t=>t.id===e)?.ficha??null}function ai(e){let t=S.filter(e=>e.ficha),n=(e,t)=>{let n=w.combatentes.filter(t=>t.grupo===e);return`<div class="grupo ${w.ativo&&w.iniciativa===e?`iniciativa`:``}">
      <h4>${t}${w.ativo&&w.iniciativa===e?` · tem a iniciativa`:``}</h4>
      ${n.length?n.map(e=>{let t=ii(e.tokenId);return`<div class="combatente ${e.agiu?`agiu`:``}">
                  <div class="combatente-info"><b>${w.ativo&&!e.agiu&&e.grupo===w.iniciativa&&(!w.agindoId||w.agindoId===e.tokenId)?`❗ `:``}${W(e.nome)}</b>${w.agindoId===e.tokenId?` <span class="selo-chefe">agindo</span>`:``}${e.chefe?` <span class="selo-chefe">Chefe</span>`:``}${e.agiu?` · já agiu`:``}
                    ${t?e.grupo===`aliados`||E?`<span class="nota">PV ${t.pv.atual}/${t.pv.max} · PM ${t.pm.atual}/${t.pm.max} · PA ${t.pa} · PAr ${t.par} · Dívida ${t.divida}</span>`:`<span class="nota">dano sofrido: ${Math.max(0,t.pv.max-t.pv.atual)} · PA ${t.pa} · PAr ${t.par}</span>`:``}</div>
                  <div class="linha compacta">
                    ${w.ativo&&!e.agiu&&e.grupo===w.iniciativa?`<button class="primario" data-acao="abrir-menu-token" data-id="${W(e.tokenId)}" title="Abrir o menu de ações deste token">Menu</button>`:``}
                    <button data-acao="turno" data-id="${W(e.tokenId)}" data-falha="0" title="Concluir turno sem falha: grupo mantém a iniciativa">Sem falha</button>
                    <button data-acao="turno" data-id="${W(e.tokenId)}" data-falha="1" title="Concluir turno com falha: iniciativa passa ao adversário">Com falha</button>
                    <button data-acao="folego-combatente" data-id="${W(e.tokenId)}">Fôlego</button>
                    <button class="mini" data-acao="remover-combatente" data-id="${W(e.tokenId)}" title="Remover do combate">✕</button>
                  </div>
                </div>`}).join(``):`<p class="vazio">Nenhum combatente.</p>`}
    </div>`},r=e?.ficha&&!w.combatentes.some(t=>t.tokenId===e.id)?e:null,i=t.filter(e=>e.id!==r?.id&&!w.combatentes.some(t=>t.tokenId===e.id));return`
  <section class="cartao combate">
    <div class="secao-topo"><h3>${or} Combate ${w.ativo?`· Rodada ${w.rodada}`:``}</h3>
      <span class="nota">${w.ativo?`iniciativa: ${w.iniciativa===`aliados`?`Aliados`:`Ameaças`}`:`não iniciado`}</span></div>
    <div class="linha">
      ${E?w.ativo?`<button data-acao="encerrar-combate">Encerrar combate</button>`:`<button class="primario" data-acao="iniciar-combate">Iniciar combate</button>`:`<span class="nota">só o mestre inicia/encerra</span>`}
      <button data-acao="nova-rodada" ${w.ativo?``:`disabled`}>Nova rodada</button>
      <button data-acao="passar-iniciativa" ${w.ativo?``:`disabled`}>Passar iniciativa</button>
    </div>
    ${w.pendente?`<div class="aviso">
      Ação pendente: <b>${W(w.pendente.rotulo)}</b> aguardando ${W(w.pendente.aguardando)}${w.pendente.donoNome?` · iniciada por ${W(w.pendente.donoNome)}`:``}${w.pendente.criadaEm?` · ${new Date(w.pendente.criadaEm).toLocaleTimeString(`pt-BR`,{hour:`2-digit`,minute:`2-digit`})}`:``}.
      ${E?`<button data-acao="destravar-pendente">Destravar (mestre)</button>`:`<span class="nota">Se travou, o mestre pode destravar aqui.</span>`}
    </div>`:``}
    ${r?`<div class="linha"><span>Adicionar <b>${W(r.ficha.nome)}</b>:</span>
            <button data-acao="add-combatente" data-id="${W(r.id)}" data-grupo="aliados">+ Aliados</button>
            <button data-acao="add-combatente" data-id="${W(r.id)}" data-grupo="ameacas">+ Ameaças</button>
            <button data-acao="add-combatente" data-id="${W(r.id)}" data-grupo="ameacas" data-chefe="1">+ Chefe</button></div>`:``}
    ${i.length?i.map(e=>`<div class="linha compacta"><span>${W(e.ficha.nome)}</span>
                <button data-acao="add-combatente" data-id="${W(e.id)}" data-grupo="aliados">+ Aliados</button>
                <button data-acao="add-combatente" data-id="${W(e.id)}" data-grupo="ameacas">+ Ameaças</button>
                <button data-acao="add-combatente" data-id="${W(e.id)}" data-grupo="ameacas" data-chefe="1">+ Chefe</button></div>`).join(``):``}
    ${n(`aliados`,`Aliados`)}
    ${n(`ameacas`,`Ameaças`)}
    <p class="nota">Exclamação = pode agir. Clique no token no mapa para abrir o menu de ações; clicar fora devolve a vez ao grupo. Falha não corta o turno: decide para onde a iniciativa vai ao encerrar. Encerrar combate apaga arcos, letras A/R e ícones.</p>
  </section>`}function oi(){let e=[...T].reverse();return`<section class="cartao"><h3>Chat da mesa</h3>
    <p class="nota">Histórico compartilhado e persistente da sala (últimos ${T.length} eventos). Ameaças: só o dano sofrido aparece, sem PV total.</p>
    ${e.length?`<ul class="log chat-log">${e.map(e=>`<li><span class="nota">${new Date(e.quando).toLocaleTimeString(`pt-BR`,{hour:`2-digit`,minute:`2-digit`})} · ${W(e.tipo)}</span><br>${W(e.texto)}</li>`).join(``)}</ul>`:`<p class="vazio">Nenhum evento ainda.</p>`}
  </section>`}function si(){let e=w.pendente,t=S.find(e=>e.id===R),n=e?S.find(t=>t.id===e.atacanteId):null;if(!e||!t?.ficha||!n?.ficha)return`<section class="cartao menu-token"><p class="vazio">Nenhuma reação pendente.</p>
      <button data-acao="reacao-fechar">Fechar</button></section>`;let r=t.ficha;if(e.aguardando===`critico`)return`<section class="cartao menu-token">
      <div class="secao-topo"><h3>Sucesso Crítico!</h3><span class="nota">${W(n.ficha.nome)}</span></div>
      <p>${W(e.rotulo)} contra ${W(r.nome)}: escolha o efeito do crítico.</p>
      <div class="menu-opcoes">
        <button data-acao="critico-escolher" data-valor="impacto">Impacto <span class="nota">maximiza o dado de dano</span></button>
        <button data-acao="critico-escolher" data-valor="abertura">Abertura <span class="nota">dano normal + Exposto no alvo</span></button>
      </div></section>`;let i=on(r)-(r.bloqueiosGratisUsados??0),a=r.equipamentos.find(e=>e.kind===`defesa`&&e.equipado&&e.tipoDefesa?.startsWith(`armadura`)),o=!a||a.tipoDefesa===`armadura-leve`?`livre`:`1 PAr/PA ou Dívida`;return`<section class="cartao menu-token">
    <div class="secao-topo"><h3>◎ ${W(r.nome)} é alvo!</h3><span class="nota">PA ${r.pa} · PAr ${r.par} · PM ${r.pm.atual}</span></div>
    <p>${W(n.ficha.nome)} · ${W(e.rotulo)}${e.alvoIds.length>1?` <span class="nota">(área: ${e.resolvidos.length+1} de ${e.alvoIds.length})</span>`:``}</p>
    <div class="menu-opcoes">
      <button data-acao="reacao-escolher" data-defesa="esquiva">Esquivar <span class="nota">CD DES ${r.atributos.DES} · ${o}</span></button>
      <button data-acao="reacao-escolher" data-defesa="bloqueio">Bloquear <span class="nota">acerto automático · dano − d${y(r)??`—`} (mín. 1)${i>0?` · ${i} grátis do escudo`:``}</span></button>
      ${r.talentos.filter(e=>h.some(t=>t.tipo===`reacao`&&t.nome===e.acao)||/rea[çc][ãa]o|quando.*(alvo|atacad|defend)/i.test(e.gatilho)).map(e=>`<button data-acao="reacao-escolher" data-defesa="talento" data-id="${e.id}">${W(e.nome)} <span class="nota">${W(Y(e))}${e.teste?` · CD ${e.teste} ${r.atributos[e.teste]}`:``}</span></button>`).join(``)}
      <button data-acao="reacao-escolher" data-defesa="nenhuma">Não reagir <span class="nota">CD DES ${r.atributos.DES}</span></button>
    </div>
    <div class="linha menu-rodape"><button data-acao="reacao-cancelar">Cancelar ação</button></div>
  </section>`}function ci(){let e=w.combatentes.map(e=>{let t=ii(e.tokenId);if(!t)return``;let n=e.grupo===`aliados`||E?`PV ${t.pv.atual}/${t.pv.max} · PM ${t.pm.atual}/${t.pm.max}`:`dano sofrido ${Math.max(0,t.pv.max-t.pv.atual)}`;return`<div class="combatente">
      <div class="combatente-info"><b>${W(e.nome)}</b> <span class="nota">${e.grupo===`aliados`?`Aliado`:`Ameaça`}${e.agiu?` · já agiu`:``}${w.agindoId===e.tokenId?` · agindo`:``}</span>
        <span class="nota">${n} · PA ${t.pa} · PAr ${t.par} · Dívida ${t.divida} · Sangrando ${l(t)} · Cicatrizes ${t.cicatrizes}</span>
        <span class="nota">Condições: ${t.condicoes.length?W(t.condicoes.join(`, `)):`nenhuma`}</span></div>
      ${E?`<div class="linha compacta">${ee.map(n=>`<button class="mini-texto ${t.condicoes.includes(n.nome)?`primario`:``}" data-acao="toggle-condicao" data-id="${W(e.tokenId)}" data-condicao="${W(n.nome)}" title="${W(n.efeito)}">${W(n.nome)}</button>`).join(``)}</div>`:``}
    </div>`}).join(``);return`<section class="cartao">
    <h3>Bastidores</h3>
    <p class="nota">O que roda por trás do combate: condições, Dívida Tática, Fôlego e PA/PAr são automáticos e aparecem nos tokens. ${E?`Como mestre, você pode ligar/desligar condições aqui.`:`Somente leitura para jogadores.`}</p>
    ${w.ativo?e||`<p class="vazio">Nenhum combatente.</p>`:`<p class="vazio">Combate não iniciado. Arcos, letras A/R e ícones só aparecem em combate.</p>`}
  </section>`}function li(){return w.combatentes.find(e=>e.tokenId===L)??null}function ui(){let e=S.find(e=>e.id===L),t=li();if(!e?.ficha||!t||!w.ativo)return`<section class="cartao menu-token"><p class="vazio">Sem combate ativo para este token.</p>
      <button data-acao="menu-cancelar">Fechar</button></section>`;let n=e.ficha,r=e.posicao??{x:0,y:0},i=function(e){return w.combatentes.filter(t=>t.grupo!==e).map(e=>S.find(t=>t.id===e.tokenId)?.posicao).filter(e=>!!e)}(t.grupo),a=n.equipamentos.filter(e=>e.kind===`arma`&&e.equipado&&tt(e.alcance,r,i,V.dpi,V.temGrade,V.tipo)),o=e=>n.talentos.filter(t=>t.acao===e),s=n.talentos.filter(e=>!e.acao),c=`<div class="secao-topo"><h3>${W(n.nome)}</h3>
      <span class="nota">PA ${n.pa} · PAr ${n.par} · PM ${n.pm.atual}</span></div>`,l=w.pendente;if(l&&l.atacanteId===L)return`<section class="cartao menu-token">${c}
      <p>${l.aguardando===`mira`?`◎ <b>${W(l.rotulo)}</b>: clique no token alvo no mapa${l.areaRaioQ?` (área de ${l.areaRaioQ}q a partir dele)`:``}.`:`Aguardando reação do alvo de <b>${W(l.rotulo)}</b>…`}</p>
      <div class="linha menu-rodape"><button data-acao="mira-cancelar">Cancelar</button></div>
    </section>`;let u=`<div class="linha menu-rodape">
      ${B?`<button data-acao="menu-voltar">← Voltar</button>`:``}
      <button data-acao="menu-cancelar">Cancelar</button>
      <button class="primario" data-acao="menu-encerrar-turno">Encerrar turno</button>
    </div>`;if(H)return`<section class="cartao menu-token">${c}
      <p>Mova o token livremente dentro da aura de 6 espaços.</p>
      <p class="nota">Encerrar o movimento gasta ${n.par>0?`1 PAr`:`1 PA`}.</p>
      <div class="linha"><button class="primario grande" data-acao="menu-encerrar-movimento">Encerrar movimento</button>
      <button data-acao="menu-cancelar-movimento">Cancelar</button></div></section>`;if(!B){let e=a.length>0;return`<section class="cartao menu-token">${c}
      <div class="menu-opcoes">
        <button data-acao="menu-cat" data-valor="acoes">Ações</button>
        <button data-acao="menu-cat" data-valor="complexas">Ações Complexas</button>
        <button data-acao="menu-cat" data-valor="reacoes">Reações</button>
        <button data-acao="menu-mover" ${n.pa+n.par>0?``:`disabled`}>Movimento (6q)</button>
        ${s.length?`<button data-acao="menu-cat" data-valor="talentos">Talentos</button>`:``}
      </div>
      ${!e&&V.temGrade?`<p class="nota">Sem alvo no alcance das armas equipadas: Atacar não aparece até se mover.</p>`:``}
      ${u}</section>`}if(B===`reacoes`){let e=n.talentos.filter(e=>h.some(t=>t.tipo===`reacao`&&t.nome===e.acao));return`<section class="cartao menu-token">${c}
      <p class="nota">Reações surgem automaticamente quando você é alvo de um ataque ou talento.</p>
      <div class="menu-opcoes">
        ${h.filter(e=>e.tipo===`reacao`).map(e=>`<button data-acao="menu-acao" data-nome="${W(e.nome)}">${W(e.nome)} <span class="nota">${W(e.custo)}</span></button>`).join(``)}
        ${e.map(e=>`<button data-acao="menu-talento" data-id="${e.id}">${W(e.nome)} <span class="nota">${W(Y(e))}</span></button>`).join(``)}
      </div>${u}</section>`}if(B===`talentos`)return`<section class="cartao menu-token">${c}
      <div class="menu-opcoes">${n.talentos.map(e=>`<button data-acao="menu-talento" data-id="${e.id}">${W(e.nome)} <span class="nota">${W(Y(e))}${e.alcance?` · ${W(e.alcance)}`:``}</span></button>`).join(``)}
      </div>${u}</section>`;let d=B===`complexas`?`complexa`:`acao`,f=h.filter(e=>e.tipo===d&&e.nome!==`Mover`).filter(e=>e.nome===`Atacar`?a.length>0:e.nome!==`Manobra de Combate`||tt(`Adjacente`,r,i,V.dpi,V.temGrade,V.tipo));return`<section class="cartao menu-token">${c}
    <label class="campo-inline">CD do teste <input id="cd-teste" type="number" value="${k}"></label>
    <div class="menu-opcoes">
      ${f.map(e=>{let t=e.nome===`Atacar`?a.map(e=>`<button class="submenu" data-acao="menu-atacar" data-id="${e.id}">↳ ${W(e.nome)} <span class="nota">d${e.dadoDano} · ${W(e.alcance??``)}</span></button>`).join(``):``,n=o(e.nome).map(e=>`<button class="submenu" data-acao="menu-talento" data-id="${e.id}">↳ ${W(e.nome)} <span class="nota">${W(Y(e))}</span></button>`).join(``);return`<button data-acao="menu-acao" data-nome="${W(e.nome)}">${W(e.nome)} <span class="nota">${W(e.custo)}${e.teste?` · ${W(e.teste)}`:``}</span></button>${t}${n}`}).join(``)}
    </div>${u}</section>`}async function di(t){let n=S.find(e=>e.id===t);n?.ficha&&await x.atualizarFicha(t,`aplicar o Fôlego de Combate`,e=>{let t=rt(e.tipo,e.categoria);Object.assign(e,ie(t.pa,t.par,e.divida)),e.bloqueiosGratisUsados=0});let r=w.rodada,i=n?.ficha?.nome??`Combatente`,a=w.combatentes.find(e=>e.tokenId===t)?.falhou??!1;w=await x.atualizarCombate(`encerrar o turno`,e=>{let n=ce(e,t);n.auraMovimentoId=null,n.pendente=null,n.alvosIds=[],Object.assign(e,n)}),H=!1,B=null,await J(`${i} encerra o turno ${a?`com falha`:`sem falha`} (Fôlego de Combate) — iniciativa com ${nt(w.iniciativa)}${w.rodada>r?` · Rodada ${w.rodada} começou`:``}`,`sistema`),L===t&&e.isAvailable&&(await e.player.deselect().catch(()=>void 0),await oe()),await K()}async function Q(e){let t=S.find(t=>t.id===e);return t?.ficha&&t.ficha.pa<=0&&w.agindoId===e?(await J(`${t.ficha.nome} esgotou os PA — turno encerrado, Fôlego de Combate aplicado.`),await di(e),!0):!1}async function ea(t){let n={...t,id:it(`pend`),aguardando:`mira`,alvoIds:[],resolvidos:[],donoId:e.isAvailable?e.player.id:`demo`,donoNome:e.isAvailable?await e.player.getName().catch(()=>void 0):`demo`,criadaEm:Date.now()};await $(`iniciar a mira da ação`,e=>{e.pendente=n,e.alvosIds=[]}),B=null,Z()}async function ta(t){let n=w.pendente?.atacanteId;w=await x.limparPendente(`cancelar a ação pendente`),Z(),t&&n&&e.isAvailable&&R?location.search=ue({menu:n}):Z()}async function na(t,n,r){let i=w.pendente;if(!i||!R)return;S=await x.listarTokens();let a=S.find(e=>e.id===i.atacanteId),o=S.find(e=>e.id===R);if(!a?.ficha||!o?.ficha){await ta(!1);return}let s=structuredClone(a.ficha);if(!i.custosCobrados){if(i.tipo===`ataque`)s.pa=Math.max(0,s.pa-1);else{let e=s.talentos.find(e=>e.id===i.talentoId);s.pm.atual=Math.max(0,s.pm.atual-i.custoPm),e&&(s.pa=Math.max(0,s.pa-e.custoPa),s.par=Math.max(0,s.par-e.custoPar))}}let c=n?o.ficha.talentos.find(e=>e.id===n):void 0,l=dn({atacante:s,alvo:o.ficha,atributo:i.atributo,degrauBase:i.degrauBase,defesa:t,talentoReacao:c,dadoDano:i.dadoDano,area:i.areaRaioQ>0,criticoEscolha:r,rotuloAcao:i.rotulo,testePronto:i.teste?{...i.teste,grau:i.teste.grau}:void 0});if(await x.atualizarFicha(i.atacanteId,`aplicar o resultado da ação`,e=>Object.assign(e,l.atacante)),await x.atualizarFicha(R,`aplicar o resultado da ação`,e=>Object.assign(e,l.alvo)),l.precisaEscolhaCritico&&l.teste){await $(`aguardar a escolha do crítico`,e=>{e.pendente&&(e.pendente.aguardando=`critico`,e.pendente.custosCobrados=!0,e.pendente.defesa=t,e.pendente.talentoReacaoId=n,e.pendente.teste={...l.teste,grau:l.teste.grau})}),await J(l.eventos.join(` · `),`rolagem`),await K();return}await J(l.eventos.join(` · `),l.danoFinal>0?`dano`:`rolagem`),await ra(i.atacanteId,i.tipo===`ataque`?`Atacar`:i.rotulo,l.falhou);let u=[...i.resolvidos,R],d=i.alvoIds.filter(e=>!u.includes(e));if(d.length){await $(`avançar para o próximo alvo da área`,e=>{e.pendente&&(e.pendente.resolvidos=u,e.pendente.custosCobrados=!0,e.pendente.aguardando=`reacao`,e.pendente.teste=void 0,e.alvosIds=d)}),location.search=ue({reacao:d[0]});return}w=await x.limparPendente(`concluir a ação pendente`),await K();let f=await Q(i.atacanteId);!f&&e.isAvailable?location.search=ue({menu:i.atacanteId}):f||Z()}async function ra(e,t,n){await $(`registrar o resultado do teste`,r=>{let i=r.combatentes.find(t=>t.tokenId===e);i&&(n&&(i.falhou=!0),i.repetidas=[...i.repetidas??[],t])})}function ia(e,t,n){let r=t.split(`.`),i=e;for(let e of r.slice(0,-1))i=i[e];i[r[r.length-1]]=n}async function $(e,t){w=await x.atualizarCombate(e,t),Z()}function aa(){let e=U.querySelector(`#sel-token`);e?.addEventListener(`change`,()=>{C=e.value,A=M=j=D=null,P=``,F=null,Z()}),U.querySelectorAll(`[data-campo]`).forEach(e=>{e.addEventListener(`change`,async()=>{let t=e.dataset.campo,n=e.type===`number`?Number(e.value):e.value;await q(e=>ia(e,t,n))}),e.addEventListener(`click`,e=>e.stopPropagation())}),U.querySelectorAll(`[data-criacao]`).forEach(e=>{e.addEventListener(`change`,()=>{if(!F)return;let t=e.dataset.criacao;F[t]=e.type===`number`?Number(e.value):e.value,Z()})}),U.querySelectorAll(`[data-criacao-atr]`).forEach(e=>{e.addEventListener(`change`,()=>{F&&(F.atributos[e.dataset.criacaoAtr]=Number(e.value),Z())})}),U.querySelectorAll(`[data-criacao-talento]`).forEach(e=>{e.addEventListener(`change`,()=>{if(!F)return;let t=F.talentos[Number(e.dataset.criacaoTalento)];t[e.dataset.sub]=e.type===`number`?Number(e.value):e.value,Z()})}),U.querySelectorAll(`[data-talento]`).forEach(e=>{e.addEventListener(`change`,async()=>{let t=e.dataset.talento,n=e.dataset.sub,r=e.type===`checkbox`?e.checked:e.type===`number`?Number(e.value):e.value;await q(e=>{let i=e.talentos.find(e=>e.id===t);i&&(i[n]=r)})})}),U.querySelectorAll(`[data-equip]`).forEach(e=>{e.addEventListener(`change`,async()=>{let t=e.dataset.equip,n=e.dataset.sub,r=e.type===`number`?Number(e.value):e.value;n===`dadoBloqueio`&&r===0&&(r=null),await q(e=>{let i=e.equipamentos.find(e=>e.id===t);i&&(i[n]=r)})})}),U.querySelectorAll(`[data-modulo-catalogo]`).forEach(e=>{e.addEventListener(`change`,async()=>{if(!e.value)return;let t=e.dataset.moduloCatalogo;await q(n=>{let r=n.equipamentos.find(e=>e.id===t);if(!r)return;let i=ni(r).find(t=>t.nome===e.value);i&&!r.modulos.some(e=>e.nome===i.nome)&&r.modulos.push({...i})})})});let t=U.querySelector(`#cd-teste`);t?.addEventListener(`change`,()=>k=Number(t.value)||10);let n=U.querySelector(`[data-acao-fundo]`);n?.addEventListener(`click`,e=>{e.target===n&&(N=!1,Z())}),U.querySelectorAll(`[data-acao]`).forEach(e=>e.addEventListener(`click`,()=>{oa(e).catch(e=>{console.error(`[Degraus] ação falhou`,e),P=de(e),Z()})}))}async function oa(i){let a=i.dataset.acao,o=sr();switch(a){case`abrir-referencia`:N=!0,Z();return;case`fechar-referencia`:N=!1,Z();return;case`criacao-tipo`:F&&(F.tipo=i.dataset.valor,Z());return;case`criar-ficha-guiada`:if(!o||!F)return;if(U.querySelectorAll(`[data-criacao]`).forEach(e=>{F[e.dataset.criacao]=e.type===`number`?Number(e.value):e.value}),U.querySelectorAll(`[data-criacao-atr]`).forEach(e=>{F.atributos[e.dataset.criacaoAtr]=Number(e.value)}),U.querySelectorAll(`[data-criacao-talento]`).forEach(e=>{let t=F.talentos[Number(e.dataset.criacaoTalento)];t&&(t[e.dataset.sub]=e.type===`number`?Number(e.value):e.value)}),I=tn(F),Object.keys(I).length){Z(),requestAnimationFrame(()=>{(U.querySelector(`.erro-resumo`)??U.querySelector(`.erro`))?.scrollIntoView({behavior:`smooth`,block:`center`})});return}await x.substituirFicha(o.id,nn(F)),F=null,await K();return;case`criar-invocado`:if(!o)return;await x.substituirFicha(o.id,r()),F=null,await K();return;case`res`:{let e=i.dataset.campo,t=Number(i.dataset.delta);await q(n=>{let r=e.split(`.`).reduce((e,t)=>e[t],n);ia(n,e,Math.max(0,r+t))});return}case`cicatriz`:if(!E)return;await q(e=>{e.cicatrizes=Math.max(0,Math.min(g.cicatrizesMax,e.cicatrizes+Number(i.dataset.delta)))});return;case`abrir-atributo`:{let e=i.dataset.atr;D=D===e?null:e,Z();return}case`fechar-atributo`:D=null,Z();return;case`degrau`:{let e=i.dataset.atr;O[e]=Math.max(-4,Math.min(4,O[e]+Number(i.dataset.delta))),Z();return}case`degrau-exato`:{let e=i.dataset.atr;O[e]=Math.max(-4,Math.min(4,Number(i.dataset.valor))),Z();return}case`rolar-teste`:{if(!o?.ficha)return;let e=i.dataset.atr,t=lt(O[e],o.ficha.atributos[e],k),n=t.degrau===0?`base`:t.degrau>0?`+${t.degrau} vantagem`:`${t.degrau} desvantagem`,r=`${o.ficha.nome} · ${e} (${n}, ${t.rotuloDados}): [${t.dados.join(`, `)}] ${G(t.modificador)} = ${t.total} vs CD ${t.cd} — ${ct[t.grau]}`;A={atr:e,texto:r,grau:t.grau},await J(r);return}case`abrir-talento`:j=j===i.dataset.id?null:i.dataset.id,P=``,Z();return;case`add-talento`:{let e=t(`Novo talento`);await q(t=>t.talentos.push(e)),j=e.id,Z();return}case`remover-talento`:await q(e=>{e.talentos=e.talentos.filter(e=>e.id!==i.dataset.id)});return;case`usar-talento`:{if(!o?.ficha)return;let e=o.ficha.talentos.find(e=>e.id===i.dataset.id);if(!e)return;let t=0;if(e.escalavel){let n=Math.max(0,g.tetoPmTalento-e.custoPm),r=window.prompt(`Talento escalável (+*): quantos PM extras? (0 a ${n}, teto ${g.tetoPmTalento} PM)`,`0`);if(r===null)return;t=Math.max(0,Math.min(n,Math.trunc(Number(r)||0)))}let n=e.custoPm+t,r=o.ficha;if(r.pm.atual<n||r.pa<e.custoPa||r.par<e.custoPar){P=`Saldo insuficiente para ${e.nome} (custa ${n} PM${e.custoPa?` · ${e.custoPa} PA`:``}${e.custoPar?` · ${e.custoPar} PAr`:``}; PM ${r.pm.atual} · PA ${r.pa} · PAr ${r.par}).`,Z();return}P=``,await q(t=>{t.pm.atual-=n,t.pa-=e.custoPa,t.par-=e.custoPar}),await J(`${r.nome} usa ${e.nome} (${n} PM${t?`, +${t} escalado`:``}${e.custoPa?` · ${e.custoPa} PA`:``}${e.custoPar?` · ${e.custoPar} PAr`:``})${e.teste?` — alvo testa ${e.teste}`:``}`,`talento`);return}case`abrir-equip`:M=M===i.dataset.id?null:i.dataset.id,Z();return;case`add-equip`:{let e=i.dataset.kind,t=e===`arma`?f(`arma-leve`):e===`defesa`?f(`armadura-leve`):{id:it(`eq`),kind:`item`,nome:`Novo item`,equipado:!1,modulos:[],quantidade:1,descricao:``};e!==`item`&&(t.nome=e===`arma`?`Nova arma`:`Nova defesa`),await q(e=>e.equipamentos.push(t)),M=t.id,Z();return}case`remover-equip`:await q(e=>{e.equipamentos=e.equipamentos.filter(e=>e.id!==i.dataset.id)});return;case`equipar`:await q(e=>{let t=e.equipamentos.find(e=>e.id===i.dataset.id);t&&(t.equipado=!t.equipado)});return;case`remover-modulo`:await q(e=>{e.equipamentos.find(e=>e.id===i.dataset.id)?.modulos.splice(Number(i.dataset.idx),1)});return;case`add-modulo-custom`:{let e=U.querySelector(`#modulo-custom-${i.dataset.id}`)?.value.trim();if(!e)return;await q(t=>{let n=t.equipamentos.find(e=>e.id===i.dataset.id);n&&!n.modulos.some(t=>t.nome===e)&&n.modulos.push({nome:e,efeito:`Módulo personalizado`,personalizado:!0})});return}case`rolar-dano-equip`:{if(!o?.ficha)return;let e=o.ficha.equipamentos.find(e=>e.id===i.dataset.id);if(!e?.dadoDano)return;let t=dt(e.dadoDano,!1);await J(`${o.ficha.nome} · dano de ${e.nome} d${t.faces}: ${t.bruto}${t.pisoAplicado?` → ${t.final} (Piso de Dano)`:` = ${t.final}`}`);return}case`rolar-bloqueio-equip`:{if(!o?.ficha)return;let e=o.ficha.equipamentos.find(e=>e.id===i.dataset.id);if(!e?.dadoBloqueio)return;await J(`${o.ficha.nome} · bloqueio de ${e.nome} d${e.dadoBloqueio}: ${v(e.dadoBloqueio)} (dano sofrido = máx(1, dano − bloqueio))`);return}case`rolar-riqueza`:{if(!o?.ficha)return;let e=o.ficha,t=v(e.dadoRiqueza),n=en(e.dadoRiqueza,t),r=`${e.nome} · Dado de Riqueza d${e.dadoRiqueza}: ${t}`;t===1&&(r+=n.esgotou?e.riqueza<=1?` — recursos esgotados!`:` — perde 1 Nível de Riqueza!`:` — dado deteriora para d${n.dado}`,await q(e=>{e.dadoRiqueza=n.dado,n.esgotou&&e.riqueza>1&&--e.riqueza})),await J(r);return}case`iniciar-combate`:await $(`iniciar o combate`,e=>{e.ativo=!0,e.rodada=1,e.combatentes.forEach(e=>e.agiu=!1)}),await J(`Combate iniciado — Rodada 1, iniciativa: ${w.iniciativa===`aliados`?`Aliados`:`Ameaças`}`,`sistema`);return;case`encerrar-combate`:await $(`encerrar o combate`,e=>{e.ativo=!1,e.agindoId=null,e.alvosIds=[],e.pendente=null,e.auraMovimentoId=null}),await J(`Combate encerrado pelo mestre.`,`sistema`);return;case`aba`:z=i.dataset.valor,Z();return;case`toggle-condicao`:{if(!E)return;let e=S.find(e=>e.id===i.dataset.id);if(!e?.ficha)return;let t=i.dataset.condicao;await x.atualizarFicha(e.id,`alterar condição`,e=>{e.condicoes=e.condicoes.includes(t)?e.condicoes.filter(e=>e!==t):[...e.condicoes,t]}),await K();return}case`menu-cat`:B=i.dataset.valor,Z();return;case`menu-voltar`:B=null,Z();return;case`menu-cancelar`:B=null,H=!1,w=await x.devolverVez(),e.isAvailable&&(await e.player.deselect().catch(()=>void 0),await oe()),Z();return;case`menu-mover`:if(!L)return;H=!0,await $(`mostrar a aura de movimento`,e=>e.auraMovimentoId=L),Z();return;case`menu-cancelar-movimento`:H=!1,await $(`esconder a aura de movimento`,e=>e.auraMovimentoId=null),Z();return;case`menu-encerrar-movimento`:{if(!L||!S.find(e=>e.id===L)?.ficha)return;H=!1,await $(`encerrar o movimento`,e=>e.auraMovimentoId=null);let e=null,t=await x.atualizarFicha(L,`cobrar o movimento`,t=>{(e=ae(t.pa,t.par))&&(t.pa=e.pa,t.par=e.par)});if(!e){P=`Sem PA/PAr para mover.`,Z();return}await J(`${t.nome} se move (gasta 1 ${e.gasto}).`),await K(),await Q(L);return}case`menu-encerrar-turno`:L&&await di(L);return;case`menu-atacar`:{if(!L)return;let e=S.find(e=>e.id===L);if(!e?.ficha)return;let t=e.ficha.equipamentos.find(e=>e.id===i.dataset.id);if(!t?.dadoDano||e.ficha.pa<1){P=`Sem PA para atacar.`,Z();return}let n=(li()?.repetidas??[]).includes(`Atacar`);await ea({tipo:`ataque`,atacanteId:L,rotulo:`Atacar com ${t.nome}`,atributo:t.atributo??`FOR`,dadoDano:t.dadoDano,areaRaioQ:0,degrauBase:n?-1:0,custoPm:0});return}case`mira-cancelar`:await ta(!1);return;case`reacao-cancelar`:await ta(!0);return;case`reacao-fechar`:e.isAvailable&&await oe();return;case`reacao-escolher`:await na(i.dataset.defesa,i.dataset.id);return;case`critico-escolher`:{let e=w.pendente;e&&await na(e.defesa??`esquiva`,e.talentoReacaoId,i.dataset.valor);return}case`menu-acao`:{if(!L)return;let e=S.find(e=>e.id===L);if(!e?.ficha)return;let t=i.dataset.nome,n=h.find(e=>e.nome===t);if(!n)return;let r=structuredClone(e.ficha),a=0,o=0;if(n.tipo===`complexa`?r.pa>=2?a=2:(a=1,o=1):n.tipo===`reacao`&&r.par>=1?o=1:a=1,r.pa<a||r.par<o){P=`Sem PA/PAr para ${t}.`,Z();return}await x.atualizarFicha(L,`cobrar ${t}`,e=>{e.pa=Math.max(0,e.pa-a),e.par=Math.max(0,e.par-o)});let s=`${r.nome} usa ${t} (${[a?`${a} PA`:``,o?`${o} PAr`:``].filter(Boolean).join(` + `)})`;if(n.teste){let e=n.teste.split(` `)[0];if(d.includes(e)){let n=lt((li()?.repetidas??[]).includes(t)?-1:0,r.atributos[e],k);await ra(L,t,n.grau===`falha`||n.grau===`falha-critica`),s+=`: ${e} [${n.dados.join(`, `)}] ${G(n.modificador)} = ${n.total} vs CD ${n.cd} — ${ct[n.grau]}`}}await J(s),B=null,await K(),n.tipo!==`reacao`&&await Q(L);return}case`menu-talento`:{if(!L)return;let e=S.find(e=>e.id===L);if(!e?.ficha)return;let t=e.ficha.talentos.find(e=>e.id===i.dataset.id);if(!t)return;let n=0;if(t.escalavel){let e=Math.max(0,g.tetoPmTalento-t.custoPm),r=window.prompt(`Talento escalável (+*): quantos PM extras? (0 a ${e})`,`0`);if(r===null)return;n=Math.max(0,Math.min(e,Math.trunc(Number(r)||0)))}let r=t.custoPm+n,a=e.ficha;if(a.pm.atual<r||a.pa<t.custoPa||a.par<t.custoPar){P=`Saldo insuficiente para ${t.nome}.`,Z();return}let o=tr(t.alcance);if(t.teste||o>0){await ea({tipo:`talento`,atacanteId:L,rotulo:t.nome,atributo:t.teste||`INT`,dadoDano:nr(t),areaRaioQ:o,degrauBase:0,custoPm:r,talentoId:t.id});return}await x.atualizarFicha(L,`cobrar ${t.nome}`,e=>{e.pm.atual=Math.max(0,e.pm.atual-r),e.pa=Math.max(0,e.pa-t.custoPa),e.par=Math.max(0,e.par-t.custoPar)}),await J(`${a.nome} usa ${t.nome} (${r} PM${n?`, +${n} escalado`:``}${t.custoPa?` · ${t.custoPa} PA`:``}${t.custoPar?` · ${t.custoPar} PAr`:``})`,`talento`),B=null,await K(),await Q(L);return}case`nova-rodada`:await $(`virar a rodada`,e=>{e.rodada+=1,e.combatentes.forEach(e=>e.agiu=!1)}),await J(`Rodada ${w.rodada} — iniciativa: ${w.iniciativa===`aliados`?`Aliados`:`Ameaças`}`,`sistema`);return;case`passar-iniciativa`:await $(`passar a iniciativa`,e=>e.iniciativa=e.iniciativa===`aliados`?`ameacas`:`aliados`),await J(`Iniciativa passada para ${nt(w.iniciativa)} (Rodada ${w.rodada}).`,`sistema`);return;case`add-combatente`:{let e=S.find(e=>e.id===i.dataset.id);if(!e?.ficha)return;let t={tokenId:e.id,nome:e.ficha.nome,grupo:i.dataset.grupo,agiu:!1,chefe:i.dataset.chefe===`1`||e.ficha.categoria===`chefe`||void 0};await $(`adicionar combatente`,e=>e.combatentes.push(t));return}case`remover-combatente`:await $(`remover combatente`,e=>e.combatentes=e.combatentes.filter(e=>e.tokenId!==i.dataset.id));return;case`abrir-menu-token`:{let t=i.dataset.id;w=await x.marcarAgindo(t),Z(),e.isAvailable&&!await et(t,{menu:t})&&(P=`O menu do token não abriu; tente Agir no botão direito.`,Z());return}case`destravar-pendente`:{if(!E||!w.pendente)return;let e=w.pendente.rotulo;w=await x.limparPendente(`destravar a ação pendente`),await J(`O mestre destravou a ação pendente (${e}).`,`sistema`),Z();return}case`turno`:{let e=i.dataset.falha===`1`,t=i.dataset.id,r=w.combatentes.find(e=>e.tokenId===t),a=w.rodada;await $(`concluir o turno pelo painel`,n=>{let r=n.combatentes.find(e=>e.tokenId===t);r&&(r.agiu=!0,n.iniciativa=e?r.grupo===`aliados`?`ameacas`:`aliados`:r.grupo,n.agindoId===t&&(n.agindoId=null),n.combatentes.length&&n.combatentes.every(e=>e.agiu)&&(n.rodada+=1,n.combatentes.forEach(e=>e.agiu=!1)))}),r&&await J(n(r.nome,e,w.iniciativa,a,w.rodada),`sistema`);return}case`folego-combatente`:{let e=S.find(e=>e.id===i.dataset.id);if(!e?.ficha)return;await x.atualizarFicha(e.id,`aplicar o Fôlego de Combate`,e=>{let t=rt(e.tipo,e.categoria);Object.assign(e,ie(t.pa,t.par,e.divida)),e.bloqueiosGratisUsados=0}),await K()}}}function sa(){let e=document.activeElement;return!!e&&[`INPUT`,`TEXTAREA`,`SELECT`].includes(e.tagName)}async function ca(){Z(),x.onCombateChange(e=>{w=e,sa()||Z()}),x.onChatChange(e=>{T=e,sa()||Z()}),x.onTokensChange(()=>void K().catch(e=>console.warn(`[Degraus] recarregar tokens falhou`,e))),e.isAvailable&&!L&&!R&&e.player.onChange(e=>{let t=e.selection;t?.length===1&&S.some(e=>e.id===t[0])&&C!==t[0]&&(C=t[0],sa()||Z())});let t=await se(x);if(E=t.ehGM,V=t.grade,w=t.combate,T=t.chat,S=t.tokens,!C&&S.length&&(C=S[0].id),t.erros.length&&(console.warn(`[Degraus] carga inicial parcial:`,t.erros),P=`Parte do painel não carregou (${t.erros.join(`; `)}). Se a cena acabou de abrir, aguarde um instante.`),Z(),L&&w.ativo&&w.agindoId===L){let e=w.combatentes.find(e=>e.tokenId===L),t=S.find(e=>e.id===L);if(e&&t?.ficha&&l(t.ficha)>0&&e.sangramentoRodada!==w.rodada){let{ficha:e,eventos:n}=er(t.ficha);await x.atualizarFicha(L,`cobrar o Sangrando`,t=>Object.assign(t,e)),await $(`marcar o Sangrando cobrado na rodada`,e=>{let t=e.combatentes.find(e=>e.tokenId===L);t&&(t.sangramentoRodada=e.rodada)});for(let e of n)await J(e,`condicao`);await K()}}}async function la(){try{await ca()}catch(e){console.error(`[Degraus] falha ao abrir o painel`,e),P=`Falha ao abrir o painel: ${de(e)}`,Z()}}e.isAvailable?e.onReady(()=>void la()):la();
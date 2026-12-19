# Degraus de Dados — extensão para Owlbear Rodeo

Protótipo funcional (MVP) da extensão própria do sistema homebrew **Degraus de Dados**
(Beta v1.6, autoria de Ilbert S. Ferreira) para o Owlbear Rodeo. Sem servidor e sem custo:
a ficha mora nos metadados do token, o estado de combate nos metadados da sala e as
rolagens são anunciadas para toda a sala via broadcast + notificação.

## O que tem

Painel em pt-BR (tema dark fantasy roxo) com 4 abas:

- **Ficha** — lista os tokens da camada CHARACTER da cena; a ficha é salva nos metadados
  do item (chave `com.degrausdedados/ficha`) e acompanha o token entre cenas.
  Ancestralidade/Origem/Profissão, nível, XP, FOR/DES/INT/VON (9–14) com modificador
  (valor − 10) e CD passiva automáticos, PV/PM/PA/PAr/Dívida/Cicatrizes/Sangrando com
  botões +/−, condições, armadura/escudo, riqueza + dado, talentos e inventário editáveis.
  Token sem ficha: botão "Criar ficha" (N1 padrão) ou preset "O Invocado".
- **Escada** — por atributo, seletor de degrau −4..+4 (Desvantagem/Vantagem) mostrando os
  dados do degrau (2d4 … 2d8 base … 2d12), campo de CD, botão Rolar com dados individuais,
  total e grau (Crítico/Sucesso/Falha/Falha Crítica). A rolagem é enviada para a sala
  (broadcast + notificação) e fica no log da aba. Também: dano com Piso de Dano opcional
  (alvo único vs área), bloqueio pelo dado da armadura e Dado de Riqueza (deteriora ao
  rolar 1 e atualiza a ficha).
- **Combate** — iniciativa dinâmica por grupo (Aliados/Inimigos), estado compartilhado nos
  metadados da sala (`com.degrausdedados/combate`), sincronizado entre todos: quem já agiu,
  qual grupo tem a iniciativa, concluir turno sem falha (mantém) ou com falha (passa ao
  outro grupo), nova rodada automática quando todos agem, Fôlego de Combate por combatente
  e marcação de Chefe (com a nota da regra especial).
- **Referência** — resumo rápido da v1.6.

Extras: menu de contexto no token ("Ficha Degraus de Dados") abre a ficha daquele token;
rolagens de outros jogadores aparecem como notificação mesmo com o painel fechado
(página de fundo). **Modo demo:** fora do Owlbear, o painel roda com dados locais
(localStorage) e tokens de exemplo — dá para testar a UI sem sala.

## Rodar local

```bash
npm install
npm run dev      # http://localhost:5173 — abre em modo demo
npm test         # testes da lógica (escada, graus, piso, fôlego…)
npm run build    # gera dist/ estático (sem CDN em runtime)
npm run preview  # serve o dist/ em http://localhost:4173
```

## Instalar no Owlbear

A extensão precisa estar hospedada em HTTPS com URL estável (o `manifest.json` na raiz).
Para testar na sua sala antes de publicar, sirva o `dist/` localmente e use a URL local —
o Owlbear aceita manifest em `http://localhost:4173/manifest.json` para desenvolvimento
(no seu próprio navegador).

1. No Owlbear, abra seu perfil → **Extensions** → **+** (Add Custom Extension).
2. Cole a URL do manifest (local p/ teste ou a pública depois de hospedar) e confirme.
3. Entre na sala, abra **Extras → Extensions** e ative **Degraus de Dados**.
4. O ícone aparece no canto superior esquerdo para você e para os jogadores da sala
   (jogadores não precisam instalar nada).

> Os caminhos do manifest (`/index.html`, `/background.html`, `/icon.svg`) são relativos à
> raiz do domínio. Hospede na raiz (ex.: site de usuário do GitHub Pages, Cloudflare Pages,
> Netlify) ou ajuste os caminhos se publicar numa subpasta.

## Estrutura

```
public/manifest.json   manifesto da extensão (manifest_version 1, popover 420×640)
public/icon.svg        ícone próprio (escada + dado, roxo)
index.html             painel (action popover)
background.html        página de fundo (menu de contexto + notificações)
src/logic.ts           regras puras v1.6 (escada, graus, piso, fôlego…) — testado
src/model.ts           tipos Ficha/Combate, presets, normalização
src/store.ts           acesso ao Owlbear (SDK oficial) ou modo demo (localStorage)
src/main.ts            UI das 4 abas
src/background.ts      menu de contexto + listener de rolagens
tests/logic.test.ts    testes automatizados (node --test)
dist/                  build estático pronto para hospedar
```

## Limitações conhecidas

- Rolagens são texto/broadcast (sem dados 3D próprios; integração futura possível com Dice+).
- Metadados são visíveis para quem está na sala — não guarde segredos de mestre na ficha.
- Sem barras de PV/PM desenhadas sobre o token nesta versão (Owl Trackers cobre isso hoje);
  a ficha é a fonte da verdade dos números.
- Condições/Dívida/iniciativa são assistidas pela UI, mas as regras continuam sendo
  aplicadas pela mesa (sem automação total de combate).
- Manutenção nossa: mudanças futuras no SDK do Owlbear podem exigir ajuste.

## Próximos passos para publicar

1. Testar o manifest local na sala real (ficha num token, rolagem, combate com 2 navegadores).
2. Escolher hospedagem gratuita (GitHub Pages / Cloudflare Pages / Netlify) e publicar o `dist/`.
3. Instalar na sala pela URL pública definitiva e aposentar os presets locais do Rumble!.

## Publicar uma versão nova (cache-bust obrigatório)

O Owlbear cacheia `background_url` e `action.popover` do manifest entre
versões quando a URL não muda (na v0.3.1 a sala rodou o código da v0.3.0 por
isso). A cada release:

1. Suba `version` em `public/manifest.json` e `package.json`.
2. Suba a query `?v=NNN` (versão sem pontos) em **todas** as URLs do
   `public/manifest.json` (`icon`, `background_url`, `action.icon`,
   `action.popover`) e as constantes `VERSAO`/`VERSAO_QUERY` em
   `src/versao.ts` — o código deriva as URLs de menu/ficha/ícone preservando
   essa query.
3. `npm test && npm run build` — os assets JS/CSS do Vite já saem com hash no
   nome (`assets/main-<hash>.js`), então não precisam de query.
4. Copie `dist/` para `docs/`, publique e reinstale na sala com
   `manifest.json?v=NNN`.

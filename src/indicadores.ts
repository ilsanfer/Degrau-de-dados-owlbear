// Desenho sobre os tokens em combate: arcos PV/PM, letras A/R de PA/PAr,
// exclamação de iniciativa, ícone de alvo, ícones de condição e aura de movimento.
//
// Modelo Owl Trackers: a fonte da verdade é a ficha/estado de combate e cada
// cliente desenha os seus indicadores como itens LOCAIS (scene.local),
// anexados ao token, com id determinístico por papel. Nada é criado na cena
// compartilhada: sem órfãos, sem duplicados entre clientes, e os números de
// ameaça só existem no cliente do mestre (jogador nunca os recebe).
// Limitação do SDK: não há item de arco nativo — arco é Path poligonal
// (MOVE/LINE) aproximando a curva.
import OBR, { buildPath, buildShape, buildText, Command } from "@owlbear-rodeo/sdk";
import type { Item } from "@owlbear-rodeo/sdk";
import { COR_ARCO_PM, TipoGrade, comExclamacao, corArcoPv, idIndicador, mostrarNumeros, paParMaximos, pontosArco, pontosAura, proporcao, siglaCondicao } from "./combate-logic";
import { EstadoCombate, Ficha, INDICADOR_KEY, marcasSangrando } from "./model";

interface Desejado {
  id: string;
  chave: string;
  assinatura: string;
  construir: () => Item;
}

const OURO = "#d9b45b";

function caminhoArco(
  centro: { x: number; y: number }, raio: number, inicio: number, fim: number,
  cor: string, opacidade: number, largura: number,
) {
  const pontos = pontosArco(centro, raio, inicio, fim);
  return buildPath()
    .commands(pontos.map((p, i) => (i === 0 ? [Command.MOVE, p.x, p.y] : [Command.LINE, p.x, p.y]) as never))
    .fillOpacity(0)
    .strokeColor(cor)
    .strokeOpacity(opacidade)
    .strokeWidth(largura);
}

function textoItem(
  texto: string, centro: { x: number; y: number }, tamanho: number, cor: string, largura: number,
) {
  return buildText()
    // PLAIN é obrigatório: sem isso o SDK renderiza o richText (vazio) e o
    // texto some — causa raiz de exclamação/números invisíveis na v0.3.0.
    .textType("PLAIN")
    .plainText(texto)
    .fontFamily("Georgia, 'Times New Roman', serif")
    .fontSize(tamanho)
    .fontWeight(800)
    .textAlign("CENTER")
    .textAlignVertical("MIDDLE")
    .fillColor(cor)
    .strokeColor("#14101f")
    .strokeWidth(Math.max(2, tamanho / 7))
    .width(largura)
    .height(tamanho * 1.4)
    .position({ x: centro.x - largura / 2, y: centro.y - tamanho * 0.7 });
}

let filaSincronizacao: Promise<void> = Promise.resolve();

/** Sincroniza os indicadores locais deste cliente (serializado, sem corrida). */
export function sincronizarIndicadores(
  combate: EstadoCombate,
  fichas: Map<string, Ficha>,
  dpi: number,
  tipoGrade: TipoGrade = "SQUARE",
  ehGM = false,
): Promise<void> {
  filaSincronizacao = filaSincronizacao
    .then(() => sincronizarIndicadoresInterno(combate, fichas, dpi, tipoGrade, ehGM))
    .catch((e) => console.warn("[Degraus] sincronizar indicadores falhou", e));
  return filaSincronizacao;
}

async function sincronizarIndicadoresInterno(
  combate: EstadoCombate,
  fichas: Map<string, Ficha>,
  dpi: number,
  tipoGrade: TipoGrade,
  ehGM: boolean,
): Promise<void> {
  const desejados: Desejado[] = [];

  if (combate.ativo) {
    const exclamacoes = new Set(comExclamacao(combate));
    for (const c of combate.combatentes) {
      const ficha = fichas.get(c.tokenId);
      if (!ficha) continue;
      const bounds = await OBR.scene.items.getItemBounds([c.tokenId]).catch(() => null);
      if (!bounds) continue;
      const centro = bounds.center;
      const raio = Math.max(bounds.width, bounds.height) / 2;
      const raioArco = raio + Math.max(8, dpi * 0.07);
      const larguraArco = Math.max(4, raio * 0.1);
      const add = (papel: string, assinatura: unknown, construir: (b: ReturnType<typeof base>) => Item) => {
        const sig = JSON.stringify({ ind: 4, ...(assinatura as Record<string, unknown>) });
        const chave = `${c.tokenId}:${papel}`;
        desejados.push({
          id: idIndicador(c.tokenId, papel),
          chave,
          assinatura: sig,
          construir: () => construir(base(c.tokenId, chave, sig, papel)),
        });
      };
      const base = (tokenId: string, chave: string, assinatura: string, papel: string) => ({
        aplicar<T extends { id(v: string): T; name(n: string): T; layer(l: never): T; attachedTo(id: string): T; locked(v: boolean): T; disableHit(v: boolean): T; metadata(m: Record<string, unknown>): T; disableAttachmentBehavior(v: never[]): T }>(b: T): T {
          return b
            .id(idIndicador(tokenId, papel))
            .name("Degraus de Dados · indicador")
            .layer("ATTACHMENT" as never)
            .attachedTo(tokenId)
            .locked(true)
            .disableHit(true)
            .metadata({ [INDICADOR_KEY]: { chave, assinatura } })
            .disableAttachmentBehavior(["SCALE", "ROTATION", "COPY"] as never[]);
        },
      });

      // Aura de movimento (6 espaços) sob o token que está se movendo:
      // círculo na grade quadrada, hexágono orientado na hexagonal.
      if (combate.auraMovimentoId === c.tokenId) {
        const pts = pontosAura(centro, 6, dpi, tipoGrade);
        add("aura", { dpi, tipoGrade }, (b) => b.aplicar(buildPath()
          .commands(pts.map((p, i) => (i === 0 ? [Command.MOVE, p.x, p.y] : [Command.LINE, p.x, p.y]) as never))
          .fillColor("#8b5cf6").fillOpacity(0.07)
          .strokeColor("#8b5cf6").strokeOpacity(0.55).strokeWidth(2).strokeDash([10, 8])
          .zIndex(-10)).build());
      }

      // Arco superior PV (200°→340°) com trilho + frente proporcional
      const propPv = proporcao(ficha.pv.atual, ficha.pv.max);
      add("arco-pv-trilho", { raioArco: Math.round(raioArco), larguraArco: Math.round(larguraArco) }, (b) => b.aplicar(
        caminhoArco(centro, raioArco, 200, 340, "#5b5470", 0.35, larguraArco)).build());
      if (propPv > 0) {
        add("arco-pv", { raioArco: Math.round(raioArco), larguraArco: Math.round(larguraArco), propPv: Math.round(propPv * 50) / 50, cor: corArcoPv(propPv) },
          (b) => b.aplicar(caminhoArco(centro, raioArco, 200, 200 + 140 * propPv, corArcoPv(propPv), 0.95, larguraArco)).build());
      }
      // Arco inferior PM (20°→160°)
      const propPm = proporcao(ficha.pm.atual, ficha.pm.max);
      add("arco-pm-trilho", { raioArco: Math.round(raioArco), larguraArco: Math.round(larguraArco) }, (b) => b.aplicar(
        caminhoArco(centro, raioArco, 20, 160, "#5b5470", 0.35, larguraArco)).build());
      if (propPm > 0) {
        add("arco-pm", { raioArco: Math.round(raioArco), larguraArco: Math.round(larguraArco), propPm: Math.round(propPm * 50) / 50 },
          (b) => b.aplicar(caminhoArco(centro, raioArco, 20, 20 + 140 * propPm, COR_ARCO_PM, 0.95, larguraArco)).build());
      }

      // Números: aliados para todos; ameaças só no cliente do mestre.
      if (mostrarNumeros(c.grupo, ehGM)) {
        const fonte = Math.max(13, raio * 0.34);
        add("num-pv", { v: ficha.pv.atual, m: ficha.pv.max, fonte: Math.round(fonte) }, (b) => b.aplicar(
          textoItem(`${ficha.pv.atual}/${ficha.pv.max}`, { x: centro.x, y: centro.y - raioArco - fonte * 0.75 }, fonte, "#ffb3ba", raioArco * 2)).build());
        add("num-pm", { v: ficha.pm.atual, m: ficha.pm.max, fonte: Math.round(fonte) }, (b) => b.aplicar(
          textoItem(`${ficha.pm.atual}/${ficha.pm.max}`, { x: centro.x, y: centro.y + raioArco + fonte * 0.75 }, fonte, "#b9d2ff", raioArco * 2)).build());
      }

      // PA = letras "A" à esquerda do token; PAr = letras "R" à direita.
      // Laranja quente (combina com o roxo dark fantasy), pequenas e elegantes;
      // gastas esmaecem em vez de sumir.
      const maximos = paParMaximos(ficha.tipo, ficha.categoria);
      const fonteLetra = Math.max(15, raio * 0.42);
      const passoLetra = fonteLetra * 1.05;
      const yLetras = centro.y - ((Math.max(maximos.pa, maximos.par) - 1) * passoLetra) / 2;
      for (let i = 0; i < maximos.pa; i++) {
        const cheia = i < ficha.pa;
        add(`letra-pa-${i}`, { cheia, fonte: Math.round(fonteLetra), raioArco: Math.round(raioArco), total: maximos.pa }, (b) => b.aplicar(
          textoItem("A", { x: centro.x - raioArco - fonteLetra * 0.55, y: yLetras + i * passoLetra },
            fonteLetra, cheia ? "#f5a623" : "#574f6e", fonteLetra)).build());
      }
      for (let i = 0; i < maximos.par; i++) {
        const cheia = i < ficha.par;
        add(`letra-par-${i}`, { cheia, fonte: Math.round(fonteLetra), raioArco: Math.round(raioArco), total: maximos.par }, (b) => b.aplicar(
          textoItem("R", { x: centro.x + raioArco + fonteLetra * 0.55, y: yLetras + i * passoLetra },
            fonteLetra, cheia ? "#f5a623" : "#574f6e", fonteLetra)).build());
      }

      // Exclamação discreta de quem pode agir / está agindo
      if (exclamacoes.has(c.tokenId)) {
        const fonte = Math.max(22, raio * 0.6);
        const ex = centro.x + raioArco * 0.82;
        const ey = centro.y - raioArco - fonte * 0.45;
        add("exclamacao-fundo", { fonte: Math.round(fonte), raioArco: Math.round(raioArco) }, (b) => b.aplicar(buildShape()
          .shapeType("CIRCLE").width(fonte * 1.15).height(fonte * 1.15)
          .position({ x: ex - fonte * 0.575, y: ey - fonte * 0.575 })
          .fillColor("#1d1430").fillOpacity(0.92)
          .strokeColor(OURO).strokeOpacity(0.9).strokeWidth(2)).build());
        add("exclamacao", { fonte: Math.round(fonte), raioArco: Math.round(raioArco), agindo: combate.agindoId === c.tokenId }, (b) => b.aplicar(
          textoItem("!", { x: ex, y: ey }, fonte,
            combate.agindoId === c.tokenId ? OURO : "#f3e5bb", fonte)).build());
      }
      // Ícone de alvo
      if ((combate.alvosIds ?? []).includes(c.tokenId)) {
        const fonte = Math.max(20, raio * 0.55);
        add("alvo", { fonte: Math.round(fonte), raioArco: Math.round(raioArco) }, (b) => b.aplicar(
          textoItem("◎", { x: centro.x - raioArco * 0.82, y: centro.y - raioArco - fonte * 0.45 }, fonte, "#e05260", fonte)).build());
      }
      // Ícones pequenos de condições ativas (canto inferior esquerdo)
      [...new Set(ficha.condicoes)].slice(0, 4).forEach((condicao, i) => {
        const r = Math.max(10, raio * 0.2);
        const cx = centro.x - raioArco + r + i * r * 2.3;
        const cy = centro.y + raioArco + r * 0.4;
        add(`condicao-${condicao}`, { i, r: Math.round(r), raioArco: Math.round(raioArco), sangrando: condicao === "Sangrando" ? marcasSangrando(ficha) : 0 },
          (b) => b.aplicar(buildShape()
            .shapeType("CIRCLE").width(r * 2).height(r * 2)
            .position({ x: cx - r, y: cy - r })
            .fillColor("#241a3d").fillOpacity(0.92)
            .strokeColor("#e05260").strokeOpacity(0.85).strokeWidth(1.5)).build());
        add(`condicao-txt-${condicao}`, { i, r: Math.round(r), raioArco: Math.round(raioArco), sangrando: condicao === "Sangrando" ? marcasSangrando(ficha) : 0 },
          (b) => b.aplicar(textoItem(
            condicao === "Sangrando" && marcasSangrando(ficha) > 1 ? `Sa${marcasSangrando(ficha)}` : siglaCondicao(condicao),
            { x: cx, y: cy }, r * 0.95, "#ffd9de", r * 2)).build());
      });
    }
  }

  // Existentes são os itens LOCAIS deste cliente com a nossa metadata —
  // limpeza só por metadado nosso, nunca por nome.
  const existentes = await OBR.scene.local.getItems(
    (i) => !!(i.metadata as Record<string, unknown>)[INDICADOR_KEY],
  );
  const porId = new Map<string, Item>();
  const apagar: string[] = [];
  for (const item of existentes) {
    if (porId.has(item.id)) { apagar.push(item.id); continue; }
    porId.set(item.id, item);
  }
  const criar: Item[] = [];
  const idsDesejados = new Set(desejados.map((d) => d.id));
  for (const id of porId.keys()) {
    if (!idsDesejados.has(id)) apagar.push(id);
  }
  for (const d of desejados) {
    const atual = porId.get(d.id);
    const meta = atual ? (atual.metadata as Record<string, { assinatura: string }>)[INDICADOR_KEY] : null;
    if (atual && meta?.assinatura === d.assinatura) continue;
    if (atual) apagar.push(atual.id);
    criar.push(d.construir());
  }
  if (apagar.length) await OBR.scene.local.deleteItems([...new Set(apagar)]);
  for (let i = 0; i < criar.length; i += 100) {
    await OBR.scene.local.addItems(criar.slice(i, i + 100));
  }
}

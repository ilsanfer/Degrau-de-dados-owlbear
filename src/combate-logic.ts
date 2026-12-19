// Lógica pura do combate — sem dependência do Owlbear.
// Fluxo aprovado pelo Ilbert: falha não corta o turno, só decide para onde a
// iniciativa vai ao encerrar; movimento gasta PAr primeiro, depois PA.
import type { Combatente, EstadoCombate, Grupo } from "./model.ts";

export function grupoOposto(g: Grupo): Grupo {
  return g === "aliados" ? "ameacas" : "aliados";
}

/** Quem pode agir agora: grupo com a iniciativa e que ainda não agiu na rodada. */
export function viaveis(c: EstadoCombate): Combatente[] {
  if (!c.ativo) return [];
  return c.combatentes.filter((x) => x.grupo === c.iniciativa && !x.agiu);
}

/** Tokens que recebem exclamação: todos os viáveis, ou só quem está agindo. */
export function comExclamacao(c: EstadoCombate): string[] {
  if (!c.ativo) return [];
  if (c.agindoId) return c.combatentes.some((x) => x.tokenId === c.agindoId) ? [c.agindoId] : [];
  return viaveis(c).map((x) => x.tokenId);
}

/**
 * Destino da iniciativa ao encerrar o turno de `quem`:
 * houve falha em algum teste do turno → grupo oposto; senão o grupo mantém.
 * Se o grupo de destino não tem ninguém por agir mas o outro tem, vai para quem tem.
 */
export function destinoIniciativa(c: EstadoCombate, quem: Combatente): Grupo {
  const desejado = quem.falhou ? grupoOposto(quem.grupo) : quem.grupo;
  const temViavel = (g: Grupo) => c.combatentes.some((x) => x.grupo === g && !x.agiu && x.tokenId !== quem.tokenId);
  if (temViavel(desejado)) return desejado;
  const outro = grupoOposto(desejado);
  if (temViavel(outro)) return outro;
  return desejado;
}

/**
 * Encerra o turno de um combatente no estado (puro): marca agiu, decide a
 * iniciativa e vira a rodada quando todos agiram. Retorna novo estado.
 */
export function encerrarTurnoEstado(c: EstadoCombate, tokenId: string): EstadoCombate {
  const novo: EstadoCombate = structuredClone(c);
  const quem = novo.combatentes.find((x) => x.tokenId === tokenId);
  if (!quem) return novo;
  quem.agiu = true;
  novo.iniciativa = destinoIniciativa(novo, quem);
  quem.falhou = false;
  quem.repetidas = [];
  if (novo.agindoId === tokenId) novo.agindoId = null;
  if (novo.combatentes.length && novo.combatentes.every((x) => x.agiu)) {
    novo.rodada += 1;
    for (const x of novo.combatentes) { x.agiu = false; x.falhou = false; x.repetidas = []; }
    // nova rodada começa com o grupo que ficou com a iniciativa
  }
  return novo;
}

/** Movimento gasta PAr primeiro; sem PAr, gasta PA. Null se não tem nenhum. */
export function gastarMovimento(pa: number, par: number): { pa: number; par: number; gasto: "PAr" | "PA" } | null {
  if (par > 0) return { pa, par: par - 1, gasto: "PAr" };
  if (pa > 0) return { pa: pa - 1, par, gasto: "PA" };
  return null;
}

/**
 * Fôlego de Combate generalizado por categoria (PA/PAr máximos variam):
 * restaura descontando a Dívida na ordem PAr → PA → PA...
 */
export function aplicarFolegoMax(paMax: number, parMax: number, divida: number): { pa: number; par: number; divida: number } {
  let pa = paMax;
  let par = parMax;
  let d = Math.max(0, Math.trunc(divida) || 0);
  while (d > 0 && par > 0) { par -= 1; d -= 1; }
  while (d > 0 && pa > 0) { pa -= 1; d -= 1; }
  return { pa, par, divida: 0 };
}

/** Máximos de PA/PAr por tipo/categoria da ficha. */
export function paParMaximos(tipo: "personagem" | "ameaca", categoria?: string): { pa: number; par: number } {
  if (tipo !== "ameaca") return { pa: 2, par: 1 };
  switch (categoria) {
    case "lacaio": return { pa: 1, par: 1 };
    case "elite": return { pa: 3, par: 1 };
    case "chefe": return { pa: 2, par: 0 };
    default: return { pa: 2, par: 1 };
  }
}

export type TipoGrade = "SQUARE" | "HEX_VERTICAL" | "HEX_HORIZONTAL" | "DIMETRIC" | "ISOMETRIC";

/** Distância em espaços quadrados (Chebyshev: diagonal conta 1). */
export function distanciaQuadrados(
  a: { x: number; y: number }, b: { x: number; y: number }, dpi: number,
): number {
  if (!dpi || dpi <= 0) return 0;
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) / dpi;
}

function arredondarAxial(q: number, r: number): { q: number; r: number } {
  // Cube rounding: arredonda q/r/s mantendo q+r+s=0.
  const s = -q - r;
  let rq = Math.round(q), rr = Math.round(r);
  const rs = Math.round(s);
  const dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s);
  if (dq > dr && dq > ds) rq = -rr - rs;
  else if (dr > ds) rr = -rq - rs;
  return { q: rq, r: rr };
}

/**
 * Posição do mundo → coordenadas axiais do hexágono que a contém.
 * HEX_VERTICAL = ponta para cima, dpi = largura da célula (√3·size);
 * HEX_HORIZONTAL = ponta para a direita, dpi = altura da célula (√3·size).
 */
export function posicaoParaAxial(
  p: { x: number; y: number }, dpi: number, tipo: TipoGrade,
): { q: number; r: number } {
  const size = dpi / Math.sqrt(3);
  if (tipo === "HEX_HORIZONTAL") {
    return arredondarAxial((2 / 3 * p.x) / size, (-1 / 3 * p.x + Math.sqrt(3) / 3 * p.y) / size);
  }
  return arredondarAxial((Math.sqrt(3) / 3 * p.x - 1 / 3 * p.y) / size, (2 / 3 * p.y) / size);
}

/** Distância em espaços de grade: Chebyshev no quadrado, hexes no hexagonal. */
export function distanciaEspacos(
  a: { x: number; y: number }, b: { x: number; y: number }, dpi: number,
  tipo: TipoGrade = "SQUARE",
): number {
  if (!dpi || dpi <= 0) return 0;
  if (tipo !== "HEX_VERTICAL" && tipo !== "HEX_HORIZONTAL") return distanciaQuadrados(a, b, dpi);
  const ha = posicaoParaAxial(a, dpi, tipo);
  const hb = posicaoParaAxial(b, dpi, tipo);
  const dq = ha.q - hb.q, dr = ha.r - hb.r;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

/** Vértices da aura de movimento: círculo no quadrado, hexágono no hex. */
export function pontosAura(
  centro: { x: number; y: number }, raioEspacos: number, dpi: number, tipo: TipoGrade,
): Array<{ x: number; y: number }> {
  // Centros vizinhos distam dpi nos dois hex; +0,5 espaço inclui a célula da borda.
  const raio = (raioEspacos + 0.5) * dpi;
  if (tipo !== "HEX_VERTICAL" && tipo !== "HEX_HORIZONTAL") return pontosArco(centro, raioEspacos * dpi, 0, 360, 48);
  const inicio = tipo === "HEX_VERTICAL" ? -90 : 0; // ponta p/ cima ou p/ direita
  return Array.from({ length: 7 }, (_, i) => {
    const ang = ((inicio + i * 60) * Math.PI) / 180;
    return { x: centro.x + raio * Math.cos(ang), y: centro.y + raio * Math.sin(ang) };
  });
}

/** Alcance máximo em espaços a partir do texto da arma/talento. */
export function alcanceMaxQuadrados(alcance: string | undefined): number {
  const s = (alcance ?? "").toLowerCase();
  // Corpo a corpo tem folga de meio espaço: token encostado nem sempre tem o
  // centro exatamente a 1 célula (alinhamento livre, diagonal, token grande).
  // "Adjacente (1q)"/"1 espaço" também é corpo a corpo — nunca 1.0 exato.
  if (/adjacente|corpo a corpo|melee/.test(s)) return 1.5;
  const numero = s.match(/(\d+(?:[.,]\d+)?)\s*(?:q\b|quadrados?|espa[çc]os?|hex(?:es)?\b|c[ée]lulas?)/);
  if (numero) {
    const n = Number(numero[1].replace(",", "."));
    return n <= 1 ? 1.5 : n;
  }
  if (/longo/.test(s)) return 18;
  if (/m[ée]dio/.test(s)) return 12;
  if (/curto/.test(s)) return 6;
  // Número solto ("alcance 6") de ficha antiga/editada à mão.
  const solto = s.match(/\b(\d+)\b/);
  if (solto) {
    const n = Number(solto[1]);
    return n <= 1 ? 1.5 : n;
  }
  return 1.5;
}

export function ehCorpoACorpo(alcance: string | undefined): boolean {
  return alcanceMaxQuadrados(alcance) <= 1.5;
}

export interface PosicaoToken {
  x: number; y: number;
  /** Raio do token em espaços (0.5 = ocupa 1 espaço; 1 = ocupa 2×2). */
  raioEspacos?: number;
}

/**
 * Distância em espaços entre as BORDAS ocupadas pelos tokens, na convenção
 * do sistema (encostados = 1). Centros de tokens grandes encostados distam
 * mais de 1 célula; sem descontar o raio, o filtro escondia Atacar com o
 * alvo visualmente adjacente (sintoma v0.4.1).
 */
export function distanciaEntreTokens(
  origem: PosicaoToken, alvo: PosicaoToken, dpi: number, tipo: TipoGrade = "SQUARE",
): number {
  const centros = distanciaEspacos(origem, alvo, dpi, tipo);
  const raioOrigem = Math.max(0.5, origem.raioEspacos ?? 0.5);
  const raioAlvo = Math.max(0.5, alvo.raioEspacos ?? 0.5);
  return Math.max(0, centros - (raioOrigem + raioAlvo) + 1);
}

/**
 * Distância dentro do alcance? Corpo a corpo (máx. 1.5) já carrega a folga
 * de meio espaço; alcances maiores ganham meio espaço na borda (centro fora
 * do alinhamento perfeito). Distância inteira acima do alcance nunca entra.
 */
export function distanciaDentroDoAlcance(distancia: number, alcanceMax: number): boolean {
  return distancia <= alcanceMax + (alcanceMax > 1.5 ? 0.5 : 0);
}

/**
 * Filtro de opções por alcance: existe alvo do grupo oposto dentro do alcance?
 * Sem grade (dpi inválido/grade desligada) mostra tudo.
 */
export function opcaoDentroDoAlcance(
  alcance: string | undefined,
  origem: PosicaoToken,
  alvos: PosicaoToken[],
  dpi: number,
  temGrade: boolean,
  tipo: TipoGrade = "SQUARE",
): boolean {
  if (!temGrade || !dpi) return true;
  const max = alcanceMaxQuadrados(alcance);
  return alvos.some((alvo) => distanciaDentroDoAlcance(distanciaEntreTokens(origem, alvo, dpi, tipo), max));
}

export function proporcao(atual: number, max: number): number {
  if (!max || max <= 0) return 0;
  return Math.max(0, Math.min(1, atual / max));
}

function hexParaRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbParaHex(r: number, g: number, b: number): string {
  const p = (v: number) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0");
  return `#${p(r)}${p(g)}${p(b)}`;
}

/**
 * Cor do arco de PV: vermelho vivo acima de 50%; abaixo, escurece em
 * gradiente até um vermelho quase preto em 0% (leitura sem revelar número).
 */
export function corArcoPv(prop: number): string {
  const vivo = "#e05260";
  if (prop >= 0.5) return vivo;
  const escuro = "#3d0a10";
  const t = Math.max(0, Math.min(1, prop / 0.5)); // 0 em 0%, 1 em 50%
  const [r1, g1, b1] = hexParaRgb(escuro);
  const [r2, g2, b2] = hexParaRgb(vivo);
  return rgbParaHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

export const COR_ARCO_PM = "#4a7dd6";

/** Pontos de um arco (graus: 0 = direita, cresce no sentido horário da tela). */
export function pontosArco(
  centro: { x: number; y: number }, raio: number,
  inicioGraus: number, fimGraus: number, segmentos = 24,
): Array<{ x: number; y: number }> {
  const pontos: Array<{ x: number; y: number }> = [];
  const total = Math.max(2, Math.round(segmentos * Math.abs(fimGraus - inicioGraus) / 180));
  for (let i = 0; i <= total; i++) {
    const ang = ((inicioGraus + ((fimGraus - inicioGraus) * i) / total) * Math.PI) / 180;
    pontos.push({ x: centro.x + raio * Math.cos(ang), y: centro.y + raio * Math.sin(ang) });
  }
  return pontos;
}

/** Sigla curta de condição para o ícone no token. */
export function siglaCondicao(nome: string): string {
  const mapa: Record<string, string> = {
    "Atordoado": "At", "Caído": "Ca", "Exposto": "Ex", "Flanqueado": "Fl",
    "Fora de Combate": "FC", "Sangrando": "Sa", "Terreno Difícil": "TD",
  };
  return mapa[nome] ?? nome.slice(0, 2);
}

/** Rótulo visível do grupo (terminologia do sistema: Ameaças, nunca Inimigos). */
export function rotuloGrupo(g: Grupo): string {
  return g === "aliados" ? "Aliados" : "Ameaças";
}

/** Texto do evento de chat ao encerrar um turno. */
export function textoFimTurno(
  nome: string, falhou: boolean, iniciativa: Grupo, rodadaAntes: number, rodadaDepois: number,
): string {
  return `${nome} encerra o turno ${falhou ? "com falha" : "sem falha"} — iniciativa com ${rotuloGrupo(iniciativa)}` +
    (rodadaDepois > rodadaAntes ? ` · Rodada ${rodadaDepois} começou` : "");
}

/** Por que uma seleção em combate não abre o menu (null = deve abrir). */
export function motivoSelecaoIgnorada(c: EstadoCombate, id: string | null): string | null {
  if (!c.ativo) return "combate não ativo";
  if (c.pendente) return `ação pendente aguardando ${c.pendente.aguardando}`;
  if (!id) return "nenhum token único selecionado";
  const quem = c.combatentes.find((x) => x.tokenId === id);
  if (!quem) return "token fora dos grupos da iniciativa (ids podem ter mudado ao reusar a cena — use Agir no botão direito para inserir)";
  if (quem.agiu) return `${quem.nome} já agiu nesta rodada`;
  if (quem.grupo !== c.iniciativa) return `iniciativa está com ${rotuloGrupo(c.iniciativa)}`;
  return null;
}

/** Token sob o clique da ferramenta de combate: o mais próximo dentro do raio. */
export function tokenSobClique<T extends { tokenId: string; posicao: { x: number; y: number }; raio: number }>(
  candidatos: T[], clique: { x: number; y: number },
): T | null {
  let melhor: T | null = null;
  let menorDist = Infinity;
  for (const c of candidatos) {
    const d = Math.hypot(c.posicao.x - clique.x, c.posicao.y - clique.y);
    if (d <= Math.max(c.raio, 1) && d < menorDist) { melhor = c; menorDist = d; }
  }
  return melhor;
}

/**
 * Insere tokens (com ficha) num grupo da iniciativa, seleção múltipla inclusa.
 * Quem já está no outro grupo muda de grupo; quem já está no grupo fica.
 * Não inicia o combate — só monta os grupos.
 */
export function adicionarAoGrupo(
  c: EstadoCombate,
  entradas: Array<{ tokenId: string; nome: string; chefe?: boolean }>,
  grupo: Grupo,
): { estado: EstadoCombate; adicionados: number; movidos: number; jaEstavam: number } {
  const estado: EstadoCombate = structuredClone(c);
  let adicionados = 0, movidos = 0, jaEstavam = 0;
  for (const e of entradas) {
    const quem = estado.combatentes.find((x) => x.tokenId === e.tokenId);
    if (!quem) {
      estado.combatentes.push({ tokenId: e.tokenId, nome: e.nome, grupo, agiu: false, chefe: !!e.chefe });
      adicionados += 1;
    } else if (quem.grupo !== grupo) {
      quem.grupo = grupo;
      quem.nome = e.nome || quem.nome;
      if (e.chefe !== undefined) quem.chefe = e.chefe;
      movidos += 1;
    } else {
      jaEstavam += 1;
    }
  }
  return { estado, adicionados, movidos, jaEstavam };
}

/**
 * Remove combatentes cujo token sumiu da cena e limpa referências a eles
 * (agindo, aura, alvos, ação pendente). Puro; retorna os removidos.
 */
export function removerCombatentesAusentes(
  c: EstadoCombate, idsExistentes: ReadonlySet<string>,
): { estado: EstadoCombate; removidos: Combatente[] } {
  const removidos = c.combatentes.filter((x) => !idsExistentes.has(x.tokenId));
  if (!removidos.length) return { estado: c, removidos };
  const estado: EstadoCombate = structuredClone(c);
  const fora = new Set(removidos.map((x) => x.tokenId));
  estado.combatentes = estado.combatentes.filter((x) => !fora.has(x.tokenId));
  if (estado.agindoId && fora.has(estado.agindoId)) estado.agindoId = null;
  if (estado.auraMovimentoId && fora.has(estado.auraMovimentoId)) estado.auraMovimentoId = null;
  estado.alvosIds = (estado.alvosIds ?? []).filter((id) => !fora.has(id));
  if (estado.pendente && (fora.has(estado.pendente.atacanteId)
    || estado.pendente.alvoIds.some((id) => fora.has(id)))) {
    estado.pendente = null;
    estado.alvosIds = [];
  }
  return { estado, removidos };
}

/** Id determinístico do indicador local de um token (um por papel). */
export function idIndicador(tokenId: string, papel: string): string {
  return `com.degrausdedados.indicador.${tokenId}.${papel}`;
}

/** Números sobre o token: aliados sempre; ameaças só no cliente do mestre. */
export function mostrarNumeros(grupo: Grupo, ehGM: boolean): boolean {
  return grupo === "aliados" || ehGM;
}

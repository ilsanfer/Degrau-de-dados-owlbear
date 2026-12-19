// Fluxo de ataque puro (sem Owlbear), para o menu, a ferramenta e os testes
// compartilharem a MESMA lógica:
//
//   Atacar (arma) → pendente aguardando "mira" (sem cobrar PA)
//   → clique no alvo (ferramenta) ou botão de alvo no menu (plano B)
//   → pendente aguardando "reacao" + ícone ◎ no alvo
//   → Esquivar/Bloquear/talento/não reagir → resolução automática
//   (teste, dano e custos cobrados uma única vez, só aqui).
//
// Causa raiz v0.4.1: o menu renderizava o botão genérico "Atacar" (ação do
// catálogo) ACIMA das armas; clicar nele caía no tratador genérico, que
// gastava 1 PA e encerrava o turno sem mira/reação/rolagem. O botão
// genérico agora é só um atalho para a arma — nunca uma ação genérica.
import {
  alcanceMaxQuadrados, distanciaDentroDoAlcance, distanciaEntreTokens, opcaoDentroDoAlcance,
} from "./combate-logic.ts";
import type { PosicaoToken, TipoGrade } from "./combate-logic.ts";
import { novoId } from "./model.ts";
import type { AcaoPendente, Combatente, Equipamento, EstadoCombate, Ficha } from "./model.ts";

export interface GradeAtaque { dpi: number; temGrade: boolean; tipo: TipoGrade }

export interface DiagnosticoAtaque {
  /** Armas equipadas com algum oponente dentro do alcance. */
  armasNoAlcance: Equipamento[];
  /** Todas as armas equipadas. */
  armasEquipadas: Equipamento[];
  /** Armas guardadas (equipado: false) — menu oferece equipar. */
  armasDesequipadas: Equipamento[];
  /** Distância em espaços ao oponente mais próximo (null = sem oponente/posição). */
  distanciaMaisProxima: number | null;
  /** Por que Atacar não aparece (null = aparece). Mensagem acionável p/ o menu. */
  motivoSemAtaque: string | null;
}

/** Diagnóstico do menu: quais armas alcançam alguém e, se nenhuma, por quê. */
export function diagnosticarAtaque(
  ficha: Ficha,
  origem: PosicaoToken,
  oponentes: PosicaoToken[],
  grade: GradeAtaque,
): DiagnosticoAtaque {
  const armas = ficha.equipamentos.filter((e) => e.kind === "arma");
  const armasEquipadas = armas.filter((e) => e.equipado);
  const armasDesequipadas = armas.filter((e) => !e.equipado);
  const armasNoAlcance = armasEquipadas.filter((e) =>
    opcaoDentroDoAlcance(e.alcance, origem, oponentes, grade.dpi, grade.temGrade, grade.tipo));
  const distanciaMaisProxima = grade.temGrade && oponentes.length
    ? Math.min(...oponentes.map((o) => distanciaEntreTokens(origem, o, grade.dpi, grade.tipo)))
    : null;

  let motivoSemAtaque: string | null = null;
  if (!armasNoAlcance.length) {
    if (!armas.length) {
      motivoSemAtaque = "Sem arma na ficha — abra a ficha e adicione uma arma (Equipamentos → + Arma).";
    } else if (!armasEquipadas.length) {
      motivoSemAtaque = `Arma desequipada: ${armasDesequipadas.map((e) => e.nome).join(", ")}. Equipe para atacar.`;
    } else if (!oponentes.length) {
      motivoSemAtaque = "Nenhum oponente nos grupos da iniciativa para mirar.";
    } else if (distanciaMaisProxima !== null) {
      const alcances = armasEquipadas
        .map((e) => `${e.nome} (${e.alcance ?? "Adjacente"})`).join(", ");
      motivoSemAtaque =
        `Sem alvo no alcance: oponente mais próximo a ${formatarEspacos(distanciaMaisProxima)} espaço(s); equipado: ${alcances}. Mova-se para aproximar.`;
    } else {
      motivoSemAtaque = "Sem alvo no alcance das armas equipadas: Atacar aparece ao se mover.";
    }
  }
  return { armasNoAlcance, armasEquipadas, armasDesequipadas, distanciaMaisProxima, motivoSemAtaque };
}

export function formatarEspacos(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ",");
}

/**
 * Botão genérico "Atacar": com uma arma no alcance, ele É aquela arma;
 * com várias, pede a escolha no submenu — em nenhum caso gasta PA sozinho.
 */
export function armaDoBotaoGenerico(
  diag: DiagnosticoAtaque,
): { arma: Equipamento } | { erro: string } {
  if (diag.armasNoAlcance.length === 1) return { arma: diag.armasNoAlcance[0] };
  if (diag.armasNoAlcance.length > 1) {
    return { erro: "Escolha a arma abaixo do Atacar (cada uma abre a mira)." };
  }
  return { erro: diag.motivoSemAtaque ?? "Sem arma no alcance para atacar." };
}

/** Pendente de mira do ataque com a arma. Não cobra nada: custo é na resolução. */
export function pendenteDeAtaque(
  atacanteId: string,
  arma: Equipamento,
  repetiu: boolean,
  dono?: { donoId?: string; donoNome?: string },
): AcaoPendente {
  return {
    id: novoId("pend"), tipo: "ataque", atacanteId,
    rotulo: `Atacar com ${arma.nome}`,
    atributo: arma.atributo ?? "FOR",
    dadoDano: arma.dadoDano ?? 6,
    areaRaioQ: 0,
    degrauBase: repetiu ? -1 : 0,
    custoPm: 0, custoPa: 1,
    alcanceMaxQ: alcanceMaxQuadrados(arma.alcance),
    aguardando: "mira", alvoIds: [], resolvidos: [],
    donoId: dono?.donoId, donoNome: dono?.donoNome, criadaEm: Date.now(),
  };
}

export interface ResultadoEscolhaAlvo {
  estado: EstadoCombate;
  alvoIds: string[];
  erro: string | null;
}

/**
 * Mira → reação: valida o alvo clicado (combatente, não é o atacante,
 * dentro do alcance quando há grade/posições) e marca ◎ via alvosIds.
 * Área marca todos no raio a partir do alvo. Puro: não muta a entrada.
 */
export function escolherAlvoPendente(
  combate: EstadoCombate,
  alvoId: string,
  posicoes: Map<string, PosicaoToken>,
  grade: GradeAtaque,
): ResultadoEscolhaAlvo {
  const estado: EstadoCombate = structuredClone(combate);
  const pendente = estado.pendente;
  const falhar = (erro: string): ResultadoEscolhaAlvo => ({ estado: combate, alvoIds: [], erro });
  if (!estado.ativo || pendente?.aguardando !== "mira") {
    return falhar("Nenhuma mira em andamento.");
  }
  if (alvoId === pendente.atacanteId) {
    return falhar("O alvo não pode ser o próprio atacante — clique num oponente ou cancele.");
  }
  const alvo: Combatente | undefined = estado.combatentes.find((c) => c.tokenId === alvoId);
  if (!alvo) {
    return falhar("Esse token não está nos grupos da iniciativa — clique num combatente ou cancele.");
  }
  const atacante = estado.combatentes.find((c) => c.tokenId === pendente.atacanteId);
  if (pendente.tipo === "ataque" && atacante && alvo.grupo === atacante.grupo) {
    return falhar(`${alvo.nome} é do mesmo grupo do atacante — ataque mira o grupo oposto. Escolha outro alvo ou cancele.`);
  }
  // Alcance validado quando dá para medir; sem grade/posição, a mesa decide.
  const origem = posicoes.get(pendente.atacanteId);
  const destino = posicoes.get(alvoId);
  if (grade.temGrade && origem && destino && pendente.alcanceMaxQ !== undefined) {
    const distancia = distanciaEntreTokens(origem, destino, grade.dpi, grade.tipo);
    if (!distanciaDentroDoAlcance(distancia, pendente.alcanceMaxQ)) {
      return falhar(
        `${alvo.nome} está a ${formatarEspacos(distancia)} espaço(s), fora do alcance de ${pendente.rotulo}. Escolha outro alvo ou cancele.`,
      );
    }
  }
  let alvoIds = [alvoId];
  if (pendente.areaRaioQ > 0 && destino) {
    alvoIds = estado.combatentes
      .filter((c) => c.tokenId !== pendente.atacanteId)
      .filter((c) => {
        const pos = posicoes.get(c.tokenId);
        return pos && distanciaEntreTokens(destino, pos, grade.dpi, grade.tipo) <= pendente.areaRaioQ + 0.5;
      })
      .map((c) => c.tokenId);
    if (!alvoIds.includes(alvoId)) alvoIds.unshift(alvoId);
  }
  pendente.aguardando = "reacao";
  pendente.alvoIds = alvoIds;
  estado.alvosIds = alvoIds;
  return { estado, alvoIds, erro: null };
}

/** Cancelar a mira/reação: limpa pendente e ◎ sem cobrar custo algum. */
export function cancelarPendenteEstado(combate: EstadoCombate): EstadoCombate {
  const estado: EstadoCombate = structuredClone(combate);
  estado.pendente = null;
  estado.alvosIds = [];
  return estado;
}

/**
 * Custos do atacante, cobrados UMA vez e só na resolução (nunca ao abrir a
 * mira). Muta o clone recebido. Pendente antigo sem custoPa = ataque de 1 PA.
 */
export function cobrarCustoPendente(atacante: Ficha, pendente: AcaoPendente): void {
  if (pendente.custosCobrados) return;
  if (pendente.tipo === "ataque") {
    atacante.pa = Math.max(0, atacante.pa - (pendente.custoPa ?? 1));
    return;
  }
  const tal = atacante.talentos.find((x) => x.id === pendente.talentoId);
  atacante.pm.atual = Math.max(0, atacante.pm.atual - pendente.custoPm);
  if (tal) {
    atacante.pa = Math.max(0, atacante.pa - tal.custoPa);
    atacante.par = Math.max(0, atacante.par - tal.custoPar);
  }
}

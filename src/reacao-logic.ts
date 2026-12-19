// Diagnóstico e espera da etapa de reação (puro, sem Owlbear).
//
// Sintoma v0.4.2 (2× em sala real): mira → botão "◎ Lacaio 1" no menu
// gravava a pendente (painel Iniciativa mostrava "aguardando reação"), mas
// o popover de reação dizia "Nenhuma reação pendente." e o Fechar não
// fechava. A transição era `location.search = ?reacao=...`: recarregar o
// iframe do popover por dentro deixava a nova instância presa no
// esqueleto inicial (combatePadrao, sem pendente), sem reler os
// metadados da sala — enquanto o painel, outro iframe, via tudo certo.
//
// Correção em duas frentes: (1) a transição mira→reação é em memória, sem
// recarregar a página (ver mostrarReacao em main.ts); (2) quando o
// popover de reação abre de fora (ferramenta/Agir/painel), ele relê o
// estado fresco e espera com retry curto até a pendente ficar visível,
// em vez de concluir "nenhuma reação" na primeira leitura velha.
import type { AcaoPendente, EstadoCombate, Ficha } from "./model.ts";

export interface TokenReacao { id: string; ficha: Ficha | null }

export interface DiagnosticoReacao {
  /** true = pode mostrar Esquivar/Bloquear/talentos (ou a escolha de crítico). */
  pronta: boolean;
  /** Por que não está pronta (null quando pronta). Mensagem acionável. */
  motivo: string | null;
  pendente: AcaoPendente | null;
}

/** A reação deste token está pronta para renderizar? Se não, por quê? */
export function diagnosticarReacao(
  combate: EstadoCombate,
  reacaoTokenId: string | null,
  tokens: TokenReacao[],
): DiagnosticoReacao {
  const p = combate.pendente ?? null;
  const nao = (motivo: string): DiagnosticoReacao => ({ pronta: false, motivo, pendente: p });
  if (!reacaoTokenId) return nao("Nenhuma reação pendente.");
  if (!p) return nao("Nenhuma reação pendente.");
  if (p.aguardando === "mira") {
    return nao("◎ Mira em andamento: escolha o alvo no mapa ou no menu do atacante.");
  }
  if (!p.alvoIds.includes(reacaoTokenId)) {
    return nao("Este token não é o alvo da ação pendente.");
  }
  const alvo = tokens.find((t) => t.id === reacaoTokenId);
  if (!alvo) return nao("Token alvo não encontrado na cena.");
  if (!alvo.ficha) return nao("Token alvo sem ficha — crie a ficha para reagir.");
  const atacante = tokens.find((t) => t.id === p.atacanteId);
  if (!atacante?.ficha) return nao("Atacante sem ficha na cena.");
  return { pronta: true, motivo: null, pendente: p };
}

export interface LeituraReacao { combate: EstadoCombate; tokens: TokenReacao[] }

export interface OpcoesEsperaReacao {
  /** Leituras no total (1 = sem retry). Padrão 10. */
  tentativas?: number;
  /** Pausa entre leituras, ms. Padrão 300 (≈3 s de espera máxima). */
  esperaMs?: number;
  /** Injetável para teste; padrão setTimeout. */
  dormir?: (ms: number) => Promise<void>;
}

/**
 * Relê o estado fresco até a reação ficar pronta ou acabar as tentativas.
 * Cobre a corrida abrir-o-popover-antes-da-gravação-ficar-visível e a
 * leitura inicial velha: nunca conclui "nenhuma reação" numa leitura só.
 * Erro de leitura conta como tentativa e segue tentando; se todas
 * falharem, o erro da última leitura é propagado.
 */
export async function aguardarReacaoPronta(
  ler: () => Promise<LeituraReacao>,
  reacaoTokenId: string,
  opcoes: OpcoesEsperaReacao = {},
): Promise<LeituraReacao & { diagnostico: DiagnosticoReacao }> {
  const tentativas = Math.max(1, opcoes.tentativas ?? 10);
  const esperaMs = opcoes.esperaMs ?? 300;
  const dormir = opcoes.dormir ?? ((ms: number) => new Promise((r) => setTimeout(r, ms)));
  let ultimoErro: unknown = null;
  let ultima: (LeituraReacao & { diagnostico: DiagnosticoReacao }) | null = null;
  for (let i = 0; i < tentativas; i++) {
    if (i > 0) await dormir(esperaMs);
    try {
      const leitura = await ler();
      const diagnostico = diagnosticarReacao(leitura.combate, reacaoTokenId, leitura.tokens);
      ultima = { ...leitura, diagnostico };
      if (diagnostico.pronta) return ultima;
    } catch (e) {
      ultimoErro = e;
    }
  }
  if (ultima) return ultima;
  throw ultimoErro ?? new Error("não foi possível ler o estado da reação");
}

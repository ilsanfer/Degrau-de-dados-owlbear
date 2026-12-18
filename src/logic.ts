// Lógica pura do sistema Degraus de Dados (Beta v1.6) — sem dependência do Owlbear.

export const ESCADA: ReadonlyArray<{ degrau: number; dados: number[]; rotulo: string }> = [
  { degrau: -4, dados: [4, 4], rotulo: "2d4" },
  { degrau: -3, dados: [4, 6], rotulo: "1d4+1d6" },
  { degrau: -2, dados: [6, 6], rotulo: "2d6" },
  { degrau: -1, dados: [6, 8], rotulo: "1d6+1d8" },
  { degrau: 0, dados: [8, 8], rotulo: "2d8" },
  { degrau: 1, dados: [8, 10], rotulo: "1d8+1d10" },
  { degrau: 2, dados: [10, 10], rotulo: "2d10" },
  { degrau: 3, dados: [10, 12], rotulo: "1d10+1d12" },
  { degrau: 4, dados: [12, 12], rotulo: "2d12" },
];

export function clampDegrau(d: number): number {
  return Math.max(-4, Math.min(4, Math.trunc(d) || 0));
}

export function dadosDoDegrau(degrau: number): { dados: number[]; rotulo: string } {
  const e = ESCADA[clampDegrau(degrau) + 4];
  return { dados: [...e.dados], rotulo: e.rotulo };
}

export function modificador(valorAtributo: number): number {
  return valorAtributo - 10;
}

export type Grau = "critico" | "sucesso" | "falha" | "falha-critica";

export function grauDoTeste(total: number, cd: number): Grau {
  if (total >= cd + 4) return "critico";
  if (total >= cd) return "sucesso";
  if (total <= cd - 4) return "falha-critica";
  return "falha";
}

export const ROTULO_GRAU: Record<Grau, string> = {
  critico: "Sucesso Crítico",
  sucesso: "Sucesso",
  falha: "Falha",
  "falha-critica": "Falha Crítica",
};

export type Rng = () => number; // [0,1)

export function rolarDado(faces: number, rng: Rng = Math.random): number {
  return 1 + Math.floor(rng() * faces);
}

export interface ResultadoTeste {
  degrau: number;
  rotuloDados: string;
  dados: number[]; // resultados individuais
  modificador: number;
  total: number;
  cd: number;
  grau: Grau;
}

export function rolarTeste(
  degrau: number,
  valorAtributo: number,
  cd: number,
  rng: Rng = Math.random,
): ResultadoTeste {
  const d = clampDegrau(degrau);
  const { dados: faces, rotulo } = dadosDoDegrau(d);
  const dados = faces.map((f) => rolarDado(f, rng));
  const mod = modificador(valorAtributo);
  const total = dados.reduce((a, b) => a + b, 0) + mod;
  return { degrau: d, rotuloDados: rotulo, dados, modificador: mod, total, cd, grau: grauDoTeste(total, cd) };
}

/** Piso de Dano (alvo único): resultado abaixo da metade do dado vira a metade exata. */
export function aplicarPisoDeDano(resultado: number, faces: number): number {
  const metade = Math.floor(faces / 2);
  return resultado < metade ? metade : resultado;
}

export interface ResultadoDano {
  faces: number;
  bruto: number;
  final: number;
  pisoAplicado: boolean;
  area: boolean;
}

export function rolarDano(faces: number, area: boolean, rng: Rng = Math.random): ResultadoDano {
  const bruto = rolarDado(faces, rng);
  const final = area ? bruto : aplicarPisoDeDano(bruto, faces);
  return { faces, bruto, final, pisoAplicado: final !== bruto, area };
}

/** Dado de Riqueza: rolar 1 deteriora d8→d6→d4; 1 no d4 esgota/reduz nível. */
export function deteriorarRiqueza(dadoAtual: number, resultado: number): { dado: number; esgotou: boolean } {
  if (resultado !== 1) return { dado: dadoAtual, esgotou: false };
  if (dadoAtual > 4) return { dado: dadoAtual - 2, esgotou: false };
  return { dado: 4, esgotou: true };
}

/**
 * Fôlego de Combate + Dívida Tática: PA/PAr restauram no fim do turno ativo,
 * descontando a dívida na ordem PAr → 1º PA → 2º PA. Retorna recursos do próximo turno.
 */
export function aplicarFolego(divida: number): { pa: number; par: number; divida: number } {
  let pa = 2;
  let par = 1;
  let d = Math.max(0, Math.min(3, Math.trunc(divida) || 0));
  if (d >= 1) par = 0;
  if (d >= 2) pa = 1;
  if (d >= 3) pa = 0;
  return { pa, par, divida: 0 };
}

export function pvInicial(forca: number, destreza: number): number {
  return 15 + Math.max(0, Math.max(forca, destreza) - 10);
}

export function pmInicial(inteligencia: number, vontade: number): number {
  return 8 + Math.max(0, Math.max(inteligencia, vontade) - 10);
}

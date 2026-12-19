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

/** Teste a partir de dados já rolados (Dice+ 3D ou calculados). */
export function resultadoTesteComDados(
  degrau: number,
  valorAtributo: number,
  cd: number,
  dados: number[],
): ResultadoTeste {
  const d = clampDegrau(degrau);
  const { rotulo } = dadosDoDegrau(d);
  const mod = modificador(valorAtributo);
  const total = dados.reduce((a, b) => a + b, 0) + mod;
  return { degrau: d, rotuloDados: rotulo, dados: [...dados], modificador: mod, total, cd, grau: grauDoTeste(total, cd) };
}

export function rolarTeste(
  degrau: number,
  valorAtributo: number,
  cd: number,
  rng: Rng = Math.random,
): ResultadoTeste {
  const { dados: faces } = dadosDoDegrau(degrau);
  return resultadoTesteComDados(degrau, valorAtributo, cd, faces.map((f) => rolarDado(f, rng)));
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

/** Dano a partir de um dado já rolado (Dice+ 3D ou calculado). */
export function resultadoDanoComBruto(faces: number, area: boolean, bruto: number): ResultadoDano {
  const final = area ? bruto : aplicarPisoDeDano(bruto, faces);
  return { faces, bruto, final, pisoAplicado: final !== bruto, area };
}

export function rolarDano(faces: number, area: boolean, rng: Rng = Math.random): ResultadoDano {
  return resultadoDanoComBruto(faces, area, rolarDado(faces, rng));
}

/** Dado de Riqueza: rolar 1 deteriora d8→d6→d4; 1 no d4 esgota/reduz nível. */
export function deteriorarRiqueza(dadoAtual: number, resultado: number): { dado: number; esgotou: boolean } {
  if (resultado !== 1) return { dado: dadoAtual, esgotou: false };
  if (dadoAtual > 4) return { dado: dadoAtual - 2, esgotou: false };
  return { dado: 4, esgotou: true };
}


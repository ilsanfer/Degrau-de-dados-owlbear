// Cache-bust permanente (v0.3.3): o Owlbear cacheia background_url e
// action.popover do manifest entre versões quando a URL não muda — o reteste
// da v0.3.1 rodou o código da v0.3.0 por isso. Toda URL de página/ícone da
// extensão carrega ?v=<versão sem pontos>; SUBIR esta constante (e as queries
// do public/manifest.json) a cada release. Assets JS/CSS do Vite já têm hash
// no nome, então não precisam de query.
export const VERSAO = "0.3.3";
export const VERSAO_QUERY = "033";
export const URL_PUBLICADA = "https://ilsanfer.github.io/Degrau-de-dados-owlbear/index.html";

/** Acrescenta ?v=033 (preservando um v já presente) e parâmetros extras. */
export function comVersao(url: string, params?: Record<string, string>): string {
  const u = new URL(url);
  if (!u.searchParams.has("v")) u.searchParams.set("v", VERSAO_QUERY);
  for (const [k, v] of Object.entries(params ?? {})) u.searchParams.set(k, v);
  return u.toString();
}

/**
 * URL de uma página da extensão derivada da página atual, preservando a
 * query de versão (?v=033) que veio do manifest. Base estranha
 * (about:srcdoc/blob) cai para a URL publicada versionada.
 */
export function urlPagina(pagina: string, params?: Record<string, string>): string {
  try {
    const u = new URL(pagina, document.baseURI);
    if (u.protocol === "https:" || u.protocol === "http:") {
      const vAtual = new URLSearchParams(location.search).get("v");
      if (vAtual) u.searchParams.set("v", vAtual);
      return comVersao(u.toString(), params);
    }
  } catch { /* cai para a publicada */ }
  const publicada = new URL(pagina, URL_PUBLICADA);
  return comVersao(publicada.toString(), params);
}

/** Query string para navegar na própria página sem perder o ?v=. */
export function buscaComVersao(params: Record<string, string>): string {
  const atual = new URLSearchParams(location.search);
  const nova = new URLSearchParams(params);
  nova.set("v", atual.get("v") ?? VERSAO_QUERY);
  return `?${nova.toString()}`;
}

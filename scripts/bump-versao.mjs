// Bump de versão em um comando: atualiza package.json, public/manifest.json
// (version + query ?v=NNN em todas as URLs) e src/versao.ts de uma vez.
// Uso: npm run bump -- 0.4.0
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const versao = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(versao ?? "")) {
  console.error("Uso: npm run bump -- X.Y.Z");
  process.exit(1);
}
const query = versao.replaceAll(".", "");

function editarJson(caminho, mut) {
  const dados = JSON.parse(readFileSync(caminho, "utf8"));
  mut(dados);
  writeFileSync(caminho, JSON.stringify(dados, null, 2) + "\n");
}

editarJson(join(raiz, "package.json"), (pkg) => { pkg.version = versao; });
editarJson(join(raiz, "public/manifest.json"), (manifest) => {
  manifest.version = versao;
  const comQuery = (url) => url.replace(/\?v=[^&]*/, `?v=${query}`);
  manifest.icon = comQuery(manifest.icon);
  manifest.background_url = comQuery(manifest.background_url);
  manifest.action.icon = comQuery(manifest.action.icon);
  manifest.action.popover = comQuery(manifest.action.popover);
});

const versaoTs = join(raiz, "src/versao.ts");
writeFileSync(versaoTs, readFileSync(versaoTs, "utf8")
  .replace(/export const VERSAO = "[^"]*";/, `export const VERSAO = "${versao}";`)
  .replace(/export const VERSAO_QUERY = "[^"]*";/, `export const VERSAO_QUERY = "${query}";`));

console.log(`Versão ${versao} (?v=${query}) aplicada em package.json, public/manifest.json e src/versao.ts.`);

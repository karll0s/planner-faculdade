import { Capacitor } from "@capacitor/core";

// Aviso de atualização do app Android (APK via Capacitor).
//
// Como funciona: o workflow que compila o APK injeta no build o
// número da execução do GitHub Actions (VITE_APP_BUILD) e grava o
// mesmo número nas notas da release fixa "android", numa linha
// "build: N". Ao abrir, o app consulta a release na API do GitHub e
// compara: se o build publicado for maior que o instalado, mostra o
// banner "Nova versão disponível".
//
// Comparar números de build (e não datas) evita o falso positivo de
// comparar o updated_at do asset — que é sempre depois da compilação
// — com a data em que o APK foi gerado.
//
// Na web/PWA nada disso roda: sem checagem, sem banner. Qualquer
// falha (sem rede, API fora do ar, notas sem a linha "build:") é
// silenciosa — atualização é um aviso, nunca um erro na tela.

export const URL_DOWNLOAD_APK =
  "https://github.com/karll0s/planner-universitario/releases/download/android/planner-universitario.apk";

const URL_API_RELEASE =
  "https://api.github.com/repos/karll0s/planner-universitario/releases/tags/android";

// Uma checagem por abertura, reaproveitando o resultado por algumas
// horas para não bater na API a cada troca de tela/reabertura rápida.
const CACHE_VALIDADE_MS = 6 * 60 * 60 * 1000;
const CHAVE_CACHE = "planner:checagem-atualizacao";
const CHAVE_DISPENSADO = "planner:atualizacao-dispensada";

// Extrai o número de build das notas da release (linha "build: 123").
// Retorna null se a linha não existir (release antiga, por exemplo).
export function extrairBuildDasNotas(notas) {
  if (typeof notas !== "string") return null;
  const encontrado = notas.match(/^build:\s*(\d+)\s*$/im);
  return encontrado ? Number(encontrado[1]) : null;
}

// Extrai a versão (ex.: "1.1.0") do título ou das notas da release,
// só para mostrar no banner. Retorna null se não achar.
export function extrairVersaoDaRelease(release) {
  const textos = [release?.name, release?.body];
  for (const texto of textos) {
    if (typeof texto !== "string") continue;
    const encontrado = texto.match(/v(\d+\.\d+\.\d+)/);
    if (encontrado) return encontrado[1];
  }
  return null;
}

// Só há atualização se o build publicado for estritamente maior que
// o instalado. Builds iguais/menores ou valores inválidos: nada.
export function temAtualizacao(buildInstalado, buildPublicado) {
  return (
    Number.isInteger(buildInstalado) &&
    Number.isInteger(buildPublicado) &&
    buildPublicado > buildInstalado
  );
}

function lerLocalStorage(chave) {
  try {
    return window.localStorage.getItem(chave);
  } catch {
    return null;
  }
}

function gravarLocalStorage(chave, valor) {
  try {
    window.localStorage.setItem(chave, valor);
  } catch {
    // Sem armazenamento (modo restrito etc.): segue sem cache/dispensa.
  }
}

// Dispensa o aviso daquele build específico; builds futuros voltam a
// avisar normalmente.
export function dispensarAtualizacao(build) {
  gravarLocalStorage(CHAVE_DISPENSADO, String(build));
}

function foiDispensada(build) {
  return Number(lerLocalStorage(CHAVE_DISPENSADO)) === build;
}

async function buscarReleaseMaisRecente() {
  const cacheBruto = lerLocalStorage(CHAVE_CACHE);
  if (cacheBruto) {
    try {
      const cache = JSON.parse(cacheBruto);
      if (
        Number.isInteger(cache.build) &&
        Date.now() - cache.em < CACHE_VALIDADE_MS
      ) {
        return { build: cache.build, versao: cache.versao ?? null };
      }
    } catch {
      // Cache corrompido: ignora e busca de novo.
    }
  }

  const controlador = new AbortController();
  const timer = setTimeout(() => controlador.abort(), 8000);
  try {
    const resposta = await fetch(URL_API_RELEASE, {
      headers: { Accept: "application/vnd.github+json" },
      signal: controlador.signal,
    });
    if (!resposta.ok) return null;

    const release = await resposta.json();
    const build = extrairBuildDasNotas(release.body);
    if (build === null) return null;

    const resultado = {
      build,
      versao: extrairVersaoDaRelease(release),
    };
    gravarLocalStorage(
      CHAVE_CACHE,
      JSON.stringify({ ...resultado, em: Date.now() }),
    );
    return resultado;
  } finally {
    clearTimeout(timer);
  }
}

// Retorna { build, versao } se houver APK mais novo para baixar, ou
// null em qualquer outro caso (web, build local sem número, sem
// rede, já atualizado, aviso dispensado...). Nunca lança erro.
export async function verificarAtualizacao() {
  try {
    if (!Capacitor.isNativePlatform()) return null;

    const buildInstalado = Number(import.meta.env.VITE_APP_BUILD);
    if (!Number.isInteger(buildInstalado) || buildInstalado <= 0) {
      return null;
    }

    const publicado = await buscarReleaseMaisRecente();
    if (!publicado) return null;
    if (!temAtualizacao(buildInstalado, publicado.build)) return null;
    if (foiDispensada(publicado.build)) return null;

    return publicado;
  } catch {
    return null;
  }
}

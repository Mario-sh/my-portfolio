/**
 * Fonction Vercel : GET /api/github-contributions
 *
 * Renvoie le graphe de contributions GitHub de Mario, lu sur la page publique
 * https://github.com/users/<user>/contributions (celle qu'affiche le profil GitHub) :
 * aucune clé d'API.
 *
 * Le CDN de Vercel garde la réponse 12 h : GitHub n'est donc interrogé qu'environ deux fois
 * par jour, quel que soit le nombre de visiteurs. Le site affiche d'abord les données du
 * dernier build, puis les remplace par celles-ci si elles sont plus récentes
 * (src/sections/GitHubActivity.tsx).
 *
 * Ce fichier sert aussi au build (tools/github-plugin.ts) et au serveur local (`pnpm dev`,
 * `pnpm preview`) : il ne doit importer aucun autre fichier du projet.
 */

export const GITHUB_USER = "Mario-sh";
export const CONTRIBUTIONS_API = "/api/github-contributions";

export type ContributionDay = { date: string; count: number; level: number };
export type Contributions = { user: string; total: number; days: ContributionDay[]; fetchedAt: string };

const CACHE_OK = "public, max-age=3600, s-maxage=43200, stale-while-revalidate=86400";
const CACHE_ERROR = "public, max-age=60, s-maxage=600"; // GitHub en panne : on ne le relance pas à chaque visite

export const parseContributions = (html: string, user: string): Contributions | null => {
  const days = new Map<string, ContributionDay>();
  const dateById = new Map<string, string>();

  for (const [tag] of html.matchAll(/<td\b[^>]*ContributionCalendar-day[^>]*>/g)) {
    const date = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(tag)?.[1];
    if (!date) continue;
    const id = /\bid="([^"]+)"/.exec(tag)?.[1];
    const level = Number(/data-level="(\d)"/.exec(tag)?.[1] ?? 0);
    days.set(date, { date, count: 0, level });
    if (id) dateById.set(id, date);
  }

  // Le nombre exact de contributions est dans l'infobulle associée à chaque case.
  for (const [, id, text] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const date = dateById.get(id);
    const n = /^\s*([\d,]+)\s+contribution/.exec(text);
    if (date && n) days.get(date)!.count = Number(n[1].replace(/,/g, ""));
  }

  if (days.size < 300) return null; // page inattendue : on ne publie pas un graphe à moitié vide

  const sorted = [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
  return {
    user,
    total: sorted.reduce((sum, d) => sum + d.count, 0),
    days: sorted,
    fetchedAt: new Date().toISOString(),
  };
};

export const fetchContributions = async (user: string): Promise<Contributions> => {
  const res = await fetch(`https://github.com/users/${encodeURIComponent(user)}/contributions`, {
    headers: { "User-Agent": "portfolio", Accept: "text/html" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = parseContributions(await res.text(), user);
  if (!data) throw new Error("format de page inattendu");
  return data;
};

/** Vérifie qu'une réponse a bien la forme attendue avant de l'afficher. */
export const isContributions = (value: unknown): value is Contributions => {
  const v = value as Partial<Contributions> | null;
  return (
    !!v &&
    typeof v.user === "string" &&
    typeof v.total === "number" &&
    typeof v.fetchedAt === "string" &&
    Array.isArray(v.days) &&
    v.days.length >= 300 &&
    v.days.every((d) => typeof d?.date === "string" && typeof d.count === "number" && typeof d.level === "number")
  );
};

export const contributionsResponse = async (): Promise<Response> => {
  try {
    return Response.json(await fetchContributions(GITHUB_USER), { headers: { "Cache-Control": CACHE_OK } });
  } catch (error) {
    return Response.json(
      { error: `GitHub indisponible (${(error as Error).message})` },
      { status: 502, headers: { "Cache-Control": CACHE_ERROR } }
    );
  }
};

export default {
  fetch: contributionsResponse,
};

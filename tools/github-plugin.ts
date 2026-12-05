import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Plugin } from "vite";

/**
 * Graphe de contributions GitHub, récupéré au moment du build (aucune clé d'API, aucun appel
 * depuis le navigateur du visiteur).
 *
 * Source : la page publique https://github.com/users/<user>/contributions, celle qu'affiche
 * le profil GitHub. Si GitHub ne répond pas pendant le build, on se rabat sur l'instantané
 * versionné (tools/github-contributions.snapshot.json) ; sans instantané, la section est masquée.
 *
 * Les données sont donc à jour à chaque déploiement (chaque push sur Vercel).
 */

const VIRTUAL_ID = "virtual:github-contributions";
const RESOLVED_ID = "\0" + VIRTUAL_ID;

export type ContributionDay = { date: string; count: number; level: number };
export type Contributions = { user: string; total: number; days: ContributionDay[]; fetchedAt: string };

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

const fetchContributions = async (user: string) => {
  const res = await fetch(`https://github.com/users/${encodeURIComponent(user)}/contributions`, {
    headers: { "User-Agent": "portfolio-build", Accept: "text/html" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = parseContributions(await res.text(), user);
  if (!data) throw new Error("format de page inattendu");
  return data;
};

const readSnapshot = async (file: string, user: string): Promise<Contributions | null> => {
  try {
    const data = JSON.parse(await readFile(file, "utf8")) as Contributions;
    return data.user === user ? data : null;
  } catch {
    return null;
  }
};

export default function githubContributions(user: string): Plugin {
  let pending: Promise<Contributions | null> | undefined;
  let snapshotFile = "";

  const load = () =>
    (pending ??= fetchContributions(user).catch(async (error: Error) => {
      const snapshot = await readSnapshot(snapshotFile, user);
      console.warn(
        `[github] contributions de ${user} indisponibles (${error.message}) : ${
          snapshot ? `instantané du ${snapshot.fetchedAt.slice(0, 10)} utilisé` : "section masquée"
        }.`
      );
      return snapshot;
    }));

  return {
    name: "github-contributions",
    configResolved(config) {
      snapshotFile = path.resolve(config.root, "tools/github-contributions.snapshot.json");
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
    async load(id) {
      if (id !== RESOLVED_ID) return;
      return `export default ${JSON.stringify(await load())};`;
    },
  };
}

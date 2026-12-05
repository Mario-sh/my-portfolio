import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Connect, Plugin } from "vite";
import {
  CONTRIBUTIONS_API,
  contributionsResponse,
  fetchContributions,
  GITHUB_USER,
  type Contributions,
} from "../api/github-contributions.ts";

/**
 * Graphe de contributions GitHub.
 *
 * - au build : les données sont récupérées une première fois et intégrées au site
 *   (`virtual:github-contributions`), pour que le graphe s'affiche tout de suite. Si GitHub ne
 *   répond pas, on se rabat sur l'instantané versionné (tools/github-contributions.snapshot.json) ;
 *   sans instantané, la section est masquée.
 * - en ligne : le site les rafraîchit ensuite via la fonction Vercel /api/github-contributions
 *   (api/github-contributions.ts), pour rester à jour entre deux déploiements.
 * - en local (`pnpm dev`, `pnpm preview`) : la même fonction est servie par Vite.
 */

const VIRTUAL_ID = "virtual:github-contributions";
const RESOLVED_ID = "\0" + VIRTUAL_ID;


const readSnapshot = async (file: string, user: string): Promise<Contributions | null> => {
  try {
    const data = JSON.parse(await readFile(file, "utf8")) as Contributions;
    return data.user === user ? data : null;
  } catch {
    return null;
  }
};

/** Sert la fonction Vercel en local, pour que le site se comporte comme en ligne. */
const serveApi = (middlewares: Connect.Server) => {
  middlewares.use(CONTRIBUTIONS_API, async (_req, res) => {
    const response = await contributionsResponse();
    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.end(await response.text());
  });
};

export default function githubContributions(user = GITHUB_USER): Plugin {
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
    configureServer(server) {
      serveApi(server.middlewares);
    },
    configurePreviewServer(server) {
      serveApi(server.middlewares);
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

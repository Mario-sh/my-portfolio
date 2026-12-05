import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import type { Plugin, ResolvedConfig } from "vite";
import { normalizeCertificate, parseFrontmatter, PREVIEW_FILE, type CertificateMeta } from "../src/certificates/meta.ts";
import { SITE_NAME, SITE_URL, sitemapEntry, withMeta, writeFile } from "./blog-plugin.ts";

/**
 * Plugin Vite des certificats (content/certificats/<slug>/index.md + le PDF dans le même dossier).
 *
 * - le PDF est converti en image (apercu.jpg, enregistrée à côté du PDF) : le certificat s'affiche
 *   directement sur le site, sans téléchargement. En dev, l'aperçu est (re)fait dès que le PDF
 *   change ; au build, seulement s'il manque. Garde apercu.jpg dans git avec le PDF.
 * - `index.md?certificate` → la fiche du certificat (titre, organisme, date…)
 * - au build : une page HTML par certificat avec ses balises Open Graph (l'aperçu sert d'image
 *   de partage sur LinkedIn / WhatsApp) + sitemap.
 */

const RENDER_WIDTH = 2400; // rendu du PDF, avant réduction (texte net)
const PREVIEW_WIDTH = 1600;

const toPosix = (p: string) => p.replace(/\\/g, "/");

type Entry = { meta: CertificateMeta; dir: string; warnings: string[] };

export default function certificatesPlugin(): Plugin {
  let config: ResolvedConfig;
  let contentDir = "";
  // aperçu (chemin absolu posix) → fichier émis dans dist
  const emittedPreviews = new Map<string, string>();

  const readEntry = (dir: string): Entry => {
    const { data } = parseFrontmatter(fs.readFileSync(path.join(dir, "index.md"), "utf8"));
    const { meta, warnings } = normalizeCertificate(path.basename(dir), data);
    if (!fs.existsSync(path.join(dir, meta.pdf))) {
      warnings.push(`PDF introuvable : ${meta.pdf} (vérifie le nom exact, majuscules comprises)`);
    }
    return { meta, dir, warnings };
  };

  const listEntries = (): Entry[] => {
    if (!fs.existsSync(contentDir)) return [];
    return fs
      .readdirSync(contentDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && fs.existsSync(path.join(contentDir, d.name, "index.md")))
      .map((d) => readEntry(path.join(contentDir, d.name)));
  };

  /** Crée l'aperçu d'un certificat. `force` : le refaire même s'il existe (PDF modifié en dev). */
  const ensurePreview = async (entry: Entry, force: boolean) => {
    const pdfFile = path.join(entry.dir, entry.meta.pdf);
    const previewFile = path.join(entry.dir, PREVIEW_FILE);
    if (!fs.existsSync(pdfFile)) return;

    const exists = fs.existsSync(previewFile);
    const outdated = exists && fs.statSync(pdfFile).mtimeMs > fs.statSync(previewFile).mtimeMs;
    if (exists && !(force && outdated)) return;

    try {
      await renderPdfPreview(config.root, pdfFile, previewFile);
      config.logger.info(`[certificats] aperçu généré : content/certificats/${entry.meta.slug}/${PREVIEW_FILE}`);
    } catch (err) {
      config.logger.warn(
        `[certificats] ${entry.meta.slug} : aperçu impossible (${(err as Error).message}). ` +
          "Le certificat sera affiché en PDF intégré."
      );
    }
  };

  return {
    name: "portfolio-certificates",
    enforce: "pre",

    configResolved(resolved) {
      config = resolved;
      contentDir = toPosix(path.resolve(resolved.root, "content/certificats"));
    },

    async buildStart() {
      const isDev = config.command === "serve";
      for (const entry of listEntries()) await ensurePreview(entry, isDev);
    },

    configureServer(server) {
      // Un PDF ajouté ou remplacé pendant que le serveur tourne : on refait son aperçu.
      const onPdf = (file: string) => {
        const abs = toPosix(file);
        if (!abs.startsWith(contentDir + "/") || !/\.pdf$/i.test(abs)) return;
        const dir = path.join(contentDir, abs.slice(contentDir.length + 1).split("/")[0]);
        if (fs.existsSync(path.join(dir, "index.md"))) void ensurePreview(readEntry(dir), true);
      };
      server.watcher.on("add", onPdf);
      server.watcher.on("change", onPdf);
    },

    async load(id) {
      const [rawFile, query = ""] = id.split("?");
      const file = toPosix(rawFile);
      if (!file.startsWith(contentDir + "/") || !file.endsWith("/index.md")) return null;
      if (!new URLSearchParams(query).has("certificate")) return null;

      const dir = path.dirname(rawFile);
      this.addWatchFile(rawFile);
      const entry = readEntry(dir);
      for (const w of entry.warnings) this.warn(`[certificats] ${entry.meta.slug}/index.md : ${w}`);

      // Dimensions de l'aperçu : l'image garde sa place pendant le chargement.
      const previewFile = path.join(dir, PREVIEW_FILE);
      if (fs.existsSync(previewFile)) {
        this.addWatchFile(previewFile);
        const size = await imageSize(previewFile);
        if (size) entry.meta.previewSize = size;
      }

      return { code: `export default ${JSON.stringify(entry.meta)};`, moduleType: "js" };
    },

    generateBundle(_options, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type !== "asset") continue;
        for (const original of output.originalFileNames ?? []) {
          const abs = toPosix(path.resolve(config.root, original));
          if (abs.startsWith(contentDir + "/") && abs.endsWith("/" + PREVIEW_FILE)) {
            emittedPreviews.set(abs, output.fileName);
          }
        }
      }
    },

    // Après le plugin du blog, qui écrit lui aussi dans sitemap.xml.
    writeBundle: {
      order: "post",
      sequential: true,
      async handler() {
        const outDir = path.resolve(config.root, config.build.outDir);
        const indexPath = path.join(outDir, "index.html");
        if (!fs.existsSync(indexPath)) return;
        const template = fs.readFileSync(indexPath, "utf8");

        const entries = listEntries();
        for (const { meta, dir } of entries) {
          const preview = emittedPreviews.get(toPosix(path.join(dir, PREVIEW_FILE)));
          const previewSize = preview ? await imageSize(path.join(dir, PREVIEW_FILE)) : undefined;
          const url = `${SITE_URL}/certificats/${meta.slug}`;
          const title = `${meta.kind} — ${meta.title}`;

          writeFile(
            path.join(outDir, "certificats", meta.slug, "index.html"),
            withMeta(template, {
              title: `${title} — ${SITE_NAME}`,
              description: meta.description ?? `${title}, délivré par ${meta.issuer}.`,
              url,
              lang: "fr",
              type: "website",
              image: preview ? `${SITE_URL}/${preview}` : undefined,
              imageSize: previewSize,
              imageAlt: `${title} (${meta.issuer})`,
            })
          );
        }

        const sitemapPath = path.join(outDir, "sitemap.xml");
        if (entries.length > 0 && fs.existsSync(sitemapPath)) {
          const urls = entries
            .map(({ meta }) => sitemapEntry(`${SITE_URL}/certificats/${meta.slug}`, meta.date, "0.4"))
            .join("");
          fs.writeFileSync(sitemapPath, fs.readFileSync(sitemapPath, "utf8").replace("</urlset>", `${urls}</urlset>`));
        }

        if (entries.length > 0) config.logger.info(`[certificats] ${entries.length} certificat(s) publié(s).`);
      },
    },
  };
}

const imageSize = async (file: string) => {
  try {
    const sharp = (await import("sharp")).default;
    const { width, height } = await sharp(file).metadata();
    return width && height ? { width, height } : undefined;
  } catch {
    return undefined;
  }
};

/** Première page du PDF → JPEG de 1600 px de large (pdf.js pour le rendu, sharp pour la compression). */
const renderPdfPreview = async (root: string, pdfFile: string, outFile: string) => {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const sharp = (await import("sharp")).default;
  const pdfjsDir = path.dirname(createRequire(path.join(root, "package.json")).resolve("pdfjs-dist/package.json"));

  const task = pdfjs.getDocument({
    data: new Uint8Array(fs.readFileSync(pdfFile)),
    standardFontDataUrl: toPosix(path.join(pdfjsDir, "standard_fonts")) + "/",
    cMapUrl: toPosix(path.join(pdfjsDir, "cmaps")) + "/",
    cMapPacked: true,
    verbosity: 0,
  });

  try {
    const doc = await task.promise;
    const page = await doc.getPage(1);
    const viewport = page.getViewport({ scale: RENDER_WIDTH / page.getViewport({ scale: 1 }).width });

    // pdf.js fournit lui-même un canvas côté Node (@napi-rs/canvas).
    const factory = (doc as unknown as {
      canvasFactory: { create: (w: number, h: number) => { canvas: { toBuffer: (mime: string) => Buffer } } };
    }).canvasFactory;
    const { canvas } = factory.create(Math.round(viewport.width), Math.round(viewport.height));
    await page.render({ canvas, viewport } as unknown as Parameters<typeof page.render>[0]).promise;

    await sharp(canvas.toBuffer("image/png"))
      .flatten({ background: "#ffffff" })
      .resize({ width: PREVIEW_WIDTH, withoutEnlargement: true })
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(outFile);
  } finally {
    await task.destroy();
  }
};

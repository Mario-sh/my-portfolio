import fs from "node:fs";
import path from "node:path";
import type { Plugin, ResolvedConfig } from "vite";
import { normalizeMeta, parseFrontmatter, type PostMeta } from "../src/blog/meta.ts";

/**
 * Plugin Vite du blog (content/blog/<slug>/index.md + photos dans le même dossier).
 *
 * - `index.md?frontmatter` → métadonnées seules (pour les listes, sans embarquer le texte des articles)
 * - `index.md?body`        → texte de l'article, chargé à la demande
 * - au build : les brouillons (draft: true) et leurs photos ne sont pas publiés
 * - au build : photos redimensionnées/compressées, métadonnées EXIF (GPS compris) supprimées
 * - au build : une page HTML par article avec ses propres balises title / Open Graph, pour que
 *   le partage sur LinkedIn / X affiche le bon titre et la bonne image ; + sitemap.
 */

export const SITE_URL = "https://mariolokossou.com";
export const SITE_NAME = "Mario Lokossou";
const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/og.jpg`;
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)$/i;
const OPTIMIZABLE_EXT = /\.(jpe?g|png|webp)$/i;
const MAX_IMAGE_SIZE = 1600;

type Post = { meta: PostMeta; dir: string; warnings: string[] };

const toPosix = (p: string) => p.replace(/\\/g, "/");

export const escapeAttr = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const readPost = (dir: string): Post => {
  const { data, body } = parseFrontmatter(fs.readFileSync(path.join(dir, "index.md"), "utf8"));
  const { meta, warnings } = normalizeMeta(path.basename(dir), data, body);
  return { meta, dir, warnings };
};

export default function blogPlugin(): Plugin {
  let config: ResolvedConfig;
  let contentDir = "";
  // fichier source (chemin absolu posix) → nom du fichier émis dans dist (ex. assets/pitch-Ab12Cd.jpg)
  const emittedAssets = new Map<string, string>();

  const listPosts = (): Post[] => {
    if (!fs.existsSync(contentDir)) return [];
    return fs
      .readdirSync(contentDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && fs.existsSync(path.join(contentDir, d.name, "index.md")))
      .map((d) => readPost(path.join(contentDir, d.name)));
  };

  const postDirOf = (file: string) => {
    const rel = toPosix(file).slice(contentDir.length + 1);
    return path.join(contentDir, rel.split("/")[0]);
  };

  return {
    name: "portfolio-blog",
    enforce: "pre",

    configResolved(resolved) {
      config = resolved;
      contentDir = toPosix(path.resolve(resolved.root, "content/blog"));
    },

    load(id) {
      const [rawFile, query = ""] = id.split("?");
      const file = toPosix(rawFile);
      if (!file.startsWith(contentDir + "/")) return null;

      const params = new URLSearchParams(query);
      const isBuild = config.command === "build";

      if (file.endsWith("/index.md") && (params.has("frontmatter") || params.has("body"))) {
        this.addWatchFile(rawFile);
        const { data, body } = parseFrontmatter(fs.readFileSync(rawFile, "utf8"));
        const { meta, warnings } = normalizeMeta(path.basename(path.dirname(rawFile)), data, body);
        const hidden = isBuild && meta.draft;

        if (params.has("frontmatter")) {
          if (!hidden) warnings.push(...findMissingImages(path.dirname(rawFile), body, meta.cover));
          for (const w of warnings) this.warn(`[blog] ${meta.slug}/index.md : ${w}`);
          return { code: `export default ${JSON.stringify(hidden ? null : meta)};`, moduleType: "js" };
        }
        return { code: `export default ${JSON.stringify(hidden ? "" : body)};`, moduleType: "js" };
      }

      // Les photos d'un brouillon ne partent pas en production.
      if (isBuild && IMAGE_EXT.test(file)) {
        const dir = postDirOf(file);
        if (fs.existsSync(path.join(dir, "index.md")) && readPost(dir).meta.draft) {
          return { code: `export default "";`, moduleType: "js" };
        }
      }

      return null;
    },

    generateBundle(_options, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type !== "asset") continue;
        for (const original of output.originalFileNames ?? []) {
          const abs = toPosix(path.resolve(config.root, original));
          if (abs.startsWith(contentDir + "/")) emittedAssets.set(abs, output.fileName);
        }
      }
    },

    async writeBundle() {
      const outDir = path.resolve(config.root, config.build.outDir);
      const sizes = await optimizeImages(outDir, [...new Set(emittedAssets.values())], (msg) => this.warn(msg));

      const posts = listPosts()
        .filter((p) => !p.meta.draft)
        .sort((a, b) => b.meta.date.localeCompare(a.meta.date));

      const indexPath = path.join(outDir, "index.html");
      if (!fs.existsSync(indexPath)) return;
      const template = fs.readFileSync(indexPath, "utf8");

      // Page liste
      writeFile(
        path.join(outDir, "blog", "index.html"),
        withMeta(template, {
          title: `Blog — ${SITE_NAME}`,
          description:
            "Aventures de dev (hackathons, coulisses de projets) et écrits techniques de Mario Lokossou, étudiant en ingénierie logicielle.",
          url: `${SITE_URL}/blog`,
          lang: "fr",
          type: "website",
        })
      );

      // Une page par article
      for (const { meta, dir } of posts) {
        let image = DEFAULT_OG_IMAGE;
        let imageSize: { width: number; height: number } | undefined = { width: 1200, height: 630 };

        if (meta.cover) {
          if (/^https?:\/\//.test(meta.cover)) {
            image = meta.cover;
            imageSize = undefined;
          } else if (meta.cover.startsWith("/")) {
            image = SITE_URL + meta.cover;
            imageSize = undefined;
          } else {
            const fileName = emittedAssets.get(toPosix(path.resolve(dir, meta.cover)));
            if (fileName) {
              image = `${SITE_URL}/${fileName}`;
              imageSize = sizes.get(fileName);
            } else {
              this.warn(`[blog] ${meta.slug} : image de couverture introuvable (${meta.cover}) — vérifie le nom du fichier (majuscules comprises)`);
            }
          }
        }

        const url = `${SITE_URL}/blog/${meta.slug}`;
        const jsonLd = {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: meta.title,
          description: meta.excerpt,
          datePublished: meta.date,
          dateModified: meta.updated ?? meta.date,
          inLanguage: meta.lang,
          image,
          url,
          mainEntityOfPage: url,
          keywords: meta.tags.join(", "),
          author: { "@type": "Person", name: SITE_NAME, url: `${SITE_URL}/` },
        };

        writeFile(
          path.join(outDir, "blog", meta.slug, "index.html"),
          withMeta(template, {
            title: `${meta.title} — ${SITE_NAME}`,
            description: meta.excerpt || meta.title,
            url,
            lang: meta.lang,
            type: "article",
            image,
            imageSize,
            imageAlt: meta.coverAlt ?? meta.title,
            publishedTime: meta.date,
            modifiedTime: meta.updated,
            tags: meta.tags,
            jsonLd,
          })
        );
      }

      // Un slug inconnu (/blog/xxx) tombe sur cette page : l'appli affiche alors sa page 404.
      writeFile(path.join(outDir, "404.html"), template);

      // Sitemap
      const sitemapPath = path.join(outDir, "sitemap.xml");
      if (posts.length > 0 && fs.existsSync(sitemapPath)) {
        const latest = posts[0]?.meta;
        const entries = [
          sitemapEntry(`${SITE_URL}/blog`, latest ? latest.updated ?? latest.date : undefined, "0.7"),
          ...posts.map(({ meta }) => sitemapEntry(`${SITE_URL}/blog/${meta.slug}`, meta.updated ?? meta.date, "0.6")),
        ].join("");
        const sitemap = fs.readFileSync(sitemapPath, "utf8").replace("</urlset>", `${entries}</urlset>`);
        fs.writeFileSync(sitemapPath, sitemap);
      }

      config.logger.info(`\n[blog] ${posts.length} article(s) publié(s), pages de partage générées.`);
    },
  };
}

/** Liste les fichiers d'un dossier d'article (chemins relatifs posix, casse exacte). */
const listFiles = (dir: string, prefix = ""): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? listFiles(path.join(dir, d.name), `${prefix}${d.name}/`) : [`${prefix}${d.name}`]
  );

/**
 * Images référencées dans l'article mais absentes du dossier. La casse est comparée exactement :
 * Windows accepte "Photo.JPG" pour "photo.jpg", mais pas le serveur de production.
 */
const findMissingImages = (dir: string, body: string, cover?: string): string[] => {
  const files = new Set(listFiles(dir));
  const refs = [...body.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)].map((m) => m[1]);
  if (cover) refs.push(cover);

  return refs
    .filter((ref) => !/^(https?:)?\/\//.test(ref) && !ref.startsWith("/") && !ref.startsWith("data:"))
    .filter((ref) => {
      let rel = ref;
      try {
        rel = decodeURI(ref);
      } catch {
        // chemin non encodé
      }
      return !files.has(rel.replace(/^\.\//, ""));
    })
    .map((ref) => `image introuvable : ${ref} (vérifie le nom exact, majuscules comprises)`);
};

export const writeFile = (file: string, content: string) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};

export const sitemapEntry = (loc: string, lastmod: string | undefined, priority: string) =>
  `  <url>\n    <loc>${loc}</loc>\n${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ""}    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`;

type PageMeta = {
  title: string;
  description: string;
  url: string;
  lang: "fr" | "en";
  type: "website" | "article";
  image?: string;
  imageSize?: { width: number; height: number };
  imageAlt?: string;
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
  jsonLd?: object;
};

const setMeta = (html: string, attr: "name" | "property", key: string, value: string) => {
  const tag = `<meta ${attr}="${key}" content="${escapeAttr(value)}" />`;
  const re = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`);
  return re.test(html) ? html.replace(re, () => tag) : html.replace("</head>", () => `  ${tag}\n</head>`);
};

const removeMeta = (html: string, attr: "name" | "property", key: string) =>
  html.replace(new RegExp(`\\s*<meta\\s+${attr}="${key}"[^>]*>`), "");

export const withMeta = (template: string, page: PageMeta) => {
  let html = template
    .replace(/<html lang="[^"]*"/, `<html lang="${page.lang}"`)
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeAttr(page.title)}</title>`)
    .replace(/<link rel="canonical" href="[^"]*"/, () => `<link rel="canonical" href="${page.url}"`);

  html = setMeta(html, "name", "description", page.description);
  html = setMeta(html, "property", "og:type", page.type);
  html = setMeta(html, "property", "og:locale", page.lang === "en" ? "en_US" : "fr_FR");
  html = setMeta(html, "property", "og:title", page.title);
  html = setMeta(html, "property", "og:description", page.description);
  html = setMeta(html, "property", "og:url", page.url);
  html = setMeta(html, "name", "twitter:title", page.title);
  html = setMeta(html, "name", "twitter:description", page.description);

  if (page.image) {
    html = setMeta(html, "property", "og:image", page.image);
    html = setMeta(html, "name", "twitter:image", page.image);
    if (page.imageSize) {
      html = setMeta(html, "property", "og:image:width", String(page.imageSize.width));
      html = setMeta(html, "property", "og:image:height", String(page.imageSize.height));
    } else {
      html = removeMeta(html, "property", "og:image:width");
      html = removeMeta(html, "property", "og:image:height");
    }
    if (page.imageAlt) html = setMeta(html, "property", "og:image:alt", page.imageAlt);
  }

  if (page.type === "article") {
    if (page.publishedTime) html = setMeta(html, "property", "article:published_time", page.publishedTime);
    if (page.modifiedTime) html = setMeta(html, "property", "article:modified_time", page.modifiedTime);
    html = setMeta(html, "property", "article:author", SITE_NAME);
    for (const tag of page.tags ?? []) {
      html = html.replace("</head>", () => `  <meta property="article:tag" content="${escapeAttr(tag)}" />\n</head>`);
    }
  }

  if (page.jsonLd) {
    const json = JSON.stringify(page.jsonLd, null, 2).replace(/</g, "\\u003c");
    html = html.replace("</head>", () => `  <script type="application/ld+json">\n${json}\n  </script>\n</head>`);
  }

  return html;
};

/**
 * Redimensionne (1600 px max), compresse et retire les métadonnées EXIF (dont la position GPS
 * des photos de téléphone) des images du blog, directement dans dist/. Les originaux dans
 * content/blog ne sont jamais modifiés. Renvoie les dimensions finales (pour og:image).
 */
const optimizeImages = async (
  outDir: string,
  fileNames: string[],
  warn: (msg: string) => void
): Promise<Map<string, { width: number; height: number }>> => {
  const sizes = new Map<string, { width: number; height: number }>();
  const targets = fileNames.filter((f) => OPTIMIZABLE_EXT.test(f));
  if (!targets.length) return sizes;

  let sharp: typeof import("sharp").default;
  try {
    sharp = (await import("sharp")).default;
  } catch {
    warn("[blog] sharp indisponible : les photos du blog sont publiées sans optimisation.");
    return sizes;
  }

  let before = 0;
  let after = 0;
  for (const fileName of targets) {
    const file = path.join(outDir, fileName);
    if (!fs.existsSync(file)) continue;
    try {
      const input = fs.readFileSync(file);
      let pipeline = sharp(input, { failOn: "none" })
        .rotate()
        .resize({ width: MAX_IMAGE_SIZE, height: MAX_IMAGE_SIZE, fit: "inside", withoutEnlargement: true });

      if (/\.jpe?g$/i.test(fileName)) pipeline = pipeline.jpeg({ quality: 80, mozjpeg: true });
      else if (/\.png$/i.test(fileName)) pipeline = pipeline.png({ compressionLevel: 9 });
      else pipeline = pipeline.webp({ quality: 80 });

      const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
      fs.writeFileSync(file, data);
      sizes.set(fileName, { width: info.width, height: info.height });
      before += input.length;
      after += data.length;
    } catch (err) {
      warn(`[blog] impossible d'optimiser ${fileName} : ${(err as Error).message}`);
    }
  }

  const mb = (n: number) => (n / 1024 / 1024).toFixed(1);
  console.log(`[blog] ${targets.length} photo(s) optimisée(s) : ${mb(before)} Mo → ${mb(after)} Mo`);
  return sizes;
};

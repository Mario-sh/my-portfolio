// Partagé entre le navigateur et le plugin Vite (tools/blog-plugin.ts) : aucune dépendance,
// aucune API Node ni DOM ici.

export type PostCategory = "aventure" | "writing";

export type PostMeta = {
  slug: string;
  title: string;
  /** AAAA-MM-JJ */
  date: string;
  /** AAAA-MM-JJ, si l'article a été mis à jour après publication */
  updated?: string;
  category: PostCategory;
  lang: "fr" | "en";
  excerpt: string;
  /** Chemin tel qu'écrit dans le frontmatter, ex. "./cover.jpg" */
  cover?: string;
  coverAlt?: string;
  tags: string[];
  draft: boolean;
  readingMinutes: number;
};

type FrontmatterValue = string | boolean | string[];

/**
 * Lit un frontmatter YAML simple (clé: valeur, listes [a, b] ou "- a", booléens, commentaires #).
 * Volontairement minimal : pas besoin d'une lib YAML complète pour quelques champs.
 */
export const parseFrontmatter = (source: string): { data: Record<string, FrontmatterValue>; body: string } => {
  const text = source.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  const match = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text);
  if (!match) return { data: {}, body: text };

  const data: Record<string, FrontmatterValue> = {};
  let listKey: string | null = null;

  for (const rawLine of match[1].split("\n")) {
    if (!rawLine.trim() || rawLine.trim().startsWith("#")) continue;

    const item = /^\s+-\s+(.*)$/.exec(rawLine);
    if (item && listKey) {
      (data[listKey] as string[]).push(unquote(stripComment(item[1])));
      continue;
    }

    const pair = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(rawLine);
    if (!pair) continue;
    const [, key, rawValue] = pair;
    const value = stripComment(rawValue);
    listKey = null;

    if (value === "") {
      data[key] = [];
      listKey = key;
    } else if (value.startsWith("[") && value.endsWith("]")) {
      data[key] = value
        .slice(1, -1)
        .split(",")
        .map((v) => unquote(v.trim()))
        .filter(Boolean);
    } else if (value === "true" || value === "false") {
      data[key] = value === "true";
    } else {
      data[key] = unquote(value);
    }
  }

  return { data, body: text.slice(match[0].length) };
};

const stripComment = (value: string) => {
  const v = value.trim();
  if (v.startsWith('"') || v.startsWith("'")) return v;
  // Un commentaire commence par " #" ; "C#" ou une URL avec ancre ne sont pas coupés.
  return v.replace(/\s+#.*$/, "").trim();
};

const unquote = (value: string) => {
  const v = value.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1);
  }
  return v;
};

const CATEGORY_ALIASES: Record<string, PostCategory> = {
  aventure: "aventure",
  aventures: "aventure",
  adventure: "aventure",
  adventures: "aventure",
  writing: "writing",
  ecrit: "writing",
  ecrits: "writing",
  "écrit": "writing",
  "écrits": "writing",
  tech: "writing",
  article: "writing",
};

const asString = (v: FrontmatterValue | undefined) => (typeof v === "string" ? v : "");

export const countReadingMinutes = (body: string) => {
  // ~200 mots/min pour le texte ; un bloc de code se lit plus lentement, on compte ses lignes.
  let codeLines = 0;
  const prose = body.replace(/```[\s\S]*?```/g, (code) => {
    codeLines += code.split("\n").length;
    return " ";
  });
  const words = prose
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200 + codeLines / 40));
};

/**
 * Transforme le frontmatter brut en métadonnées propres, et renvoie la liste des problèmes
 * trouvés (affichés dans le terminal au build / en dev, pour repérer une faute de frappe).
 */
export const normalizeMeta = (
  slug: string,
  data: Record<string, FrontmatterValue>,
  body: string
): { meta: PostMeta; warnings: string[] } => {
  const warnings: string[] = [];

  const title = asString(data.title).trim();
  if (!title) warnings.push(`"title" manquant`);

  let date = asString(data.date).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    warnings.push(`"date" doit être au format AAAA-MM-JJ (reçu : "${date}")`);
    date = date || "1970-01-01";
  }

  const updated = asString(data.updated).trim();

  const rawCategory = asString(data.category).trim().toLowerCase();
  let category = CATEGORY_ALIASES[rawCategory];
  if (!category) {
    warnings.push(`"category" doit être "aventure" ou "writing" (reçu : "${rawCategory}") ; "aventure" utilisé par défaut`);
    category = "aventure";
  }

  const rawLang = asString(data.lang).trim().toLowerCase();
  const lang = rawLang === "en" ? "en" : "fr";
  if (rawLang && rawLang !== "fr" && rawLang !== "en") warnings.push(`"lang" doit être "fr" ou "en"`);

  const tags = Array.isArray(data.tags) ? data.tags : asString(data.tags) ? [asString(data.tags)] : [];

  const meta: PostMeta = {
    slug,
    title: title || slug,
    date,
    ...(/^\d{4}-\d{2}-\d{2}$/.test(updated) ? { updated } : {}),
    category,
    lang,
    excerpt: asString(data.excerpt).trim(),
    ...(asString(data.cover) ? { cover: asString(data.cover).trim() } : {}),
    ...(asString(data.coverAlt) ? { coverAlt: asString(data.coverAlt).trim() } : {}),
    tags,
    draft: data.draft === true,
    readingMinutes: countReadingMinutes(body),
  };

  return { meta, warnings };
};

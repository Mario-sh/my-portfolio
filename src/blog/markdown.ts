import { Marked, type Tokens } from "marked";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import c from "highlight.js/lib/languages/c";
import cpp from "highlight.js/lib/languages/cpp";
import css from "highlight.js/lib/languages/css";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import java from "highlight.js/lib/languages/java";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import php from "highlight.js/lib/languages/php";
import python from "highlight.js/lib/languages/python";
import sql from "highlight.js/lib/languages/sql";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";

// Seuls les langages utiles sont chargés (le pack complet de highlight.js pèse ~1 Mo).
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("c", c);
hljs.registerLanguage("cpp", cpp);
hljs.registerLanguage("css", css);
hljs.registerLanguage("dockerfile", dockerfile);
hljs.registerLanguage("java", java);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("json", json);
hljs.registerLanguage("php", php);
hljs.registerLanguage("python", python);
hljs.registerLanguage("sql", sql);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("xml", xml);
hljs.registerLanguage("yaml", yaml);
hljs.registerAliases(["jsx"], { languageName: "javascript" });
hljs.registerAliases(["tsx"], { languageName: "typescript" });
hljs.registerAliases(["shell", "sh", "zsh", "console", "terminal"], { languageName: "bash" });
hljs.registerAliases(["html", "svg"], { languageName: "xml" });

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// marked échappe le texte (l'apostrophe devient &#39;) : on le remet en clair pour le sommaire et les ancres.
const decodeEntities = (s: string) =>
  s.replace(/&(#\d+|#x[0-9a-f]+|amp|lt|gt|quot|apos|nbsp);/gi, (_, code: string) => {
    const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
    if (code[0] !== "#") return named[code.toLowerCase()];
    const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return String.fromCodePoint(n);
  });

export const slugifyHeading = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export type RenderedPost = { html: string; headings: { id: string; text: string; depth: number }[] };

/**
 * Markdown → HTML pour un article.
 * - images relatives résolues vers leur URL (photos du dossier de l'article)
 * - une image seule = figure avec légende (texte alternatif ou titre) ;
 *   plusieurs images collées dans un même paragraphe = galerie
 * - titres avec ancre, liens externes dans un nouvel onglet, code coloré + bouton copier
 */
export const renderPostMarkdown = (
  markdown: string,
  resolveAsset: (src: string) => string | undefined,
  labels: { copy: string }
): RenderedPost => {
  const headings: RenderedPost["headings"] = [];
  const usedIds = new Map<string, number>();

  const imageHtml = (token: Tokens.Image, inGallery: boolean) => {
    const src = resolveAsset(token.href);
    const caption = token.title || token.text;
    if (!src) {
      return `<span class="post-missing-image">Image introuvable : ${escapeHtml(token.href)}</span>`;
    }
    const img = `<img src="${escapeHtml(src)}" alt="${escapeHtml(token.text)}" loading="lazy" decoding="async" data-zoomable />`;
    return `<figure class="${inGallery ? "post-gallery-item" : "post-figure"}">${img}${
      caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""
    }</figure>`;
  };

  const marked = new Marked({ gfm: true, breaks: false });

  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const level = Math.min(Math.max(depth, 2), 4); // le h1 est le titre de la page
        const inner = this.parser.parseInline(tokens);
        const text = decodeEntities(inner.replace(/<[^>]+>/g, ""));
        const base = slugifyHeading(text) || "section";
        const n = usedIds.get(base) ?? 0;
        usedIds.set(base, n + 1);
        const id = n ? `${base}-${n}` : base;
        headings.push({ id, text, depth: level });
        return `<h${level} id="${id}"><a href="#${id}" class="post-anchor" aria-hidden="true" tabindex="-1">#</a>${inner}</h${level}>\n`;
      },

      paragraph({ tokens }) {
        const images = tokens.filter((t): t is Tokens.Image => t.type === "image");
        const onlyImages =
          images.length > 0 &&
          tokens.every((t) => t.type === "image" || (t.type === "text" && !t.raw.trim()) || t.type === "br");

        if (onlyImages && images.length === 1) return imageHtml(images[0], false) + "\n";
        if (onlyImages) {
          const cols = images.length === 2 || images.length === 4 ? 2 : 3;
          return `<div class="post-gallery" data-cols="${cols}">${images.map((img) => imageHtml(img, true)).join("")}</div>\n`;
        }
        return `<p>${this.parser.parseInline(tokens)}</p>\n`;
      },

      image(token) {
        // image au milieu d'une phrase
        const src = resolveAsset(token.href);
        if (!src) return escapeHtml(token.text);
        return `<img src="${escapeHtml(src)}" alt="${escapeHtml(token.text)}" loading="lazy" decoding="async" class="post-inline-image" data-zoomable />`;
      },

      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        const external = /^https?:\/\//.test(href);
        return `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ""}${
          external ? ' target="_blank" rel="noopener noreferrer"' : ""
        }>${inner}</a>`;
      },

      code({ text, lang }) {
        const language = (lang ?? "").trim().split(/\s+/)[0].toLowerCase();
        const known = language && hljs.getLanguage(language);
        const highlighted = known ? hljs.highlight(text, { language }).value : escapeHtml(text);
        return `<div class="post-code"><div class="post-code-head"><span>${escapeHtml(language || "code")}</span><button type="button" data-copy-code>${escapeHtml(labels.copy)}</button></div><pre><code class="hljs">${highlighted}</code></pre></div>\n`;
      },

      table(token) {
        // tableau large : défilement horizontal sur mobile plutôt que de casser la page
        const header = token.header
          .map((cell, i) => `<th${token.align[i] ? ` style="text-align:${token.align[i]}"` : ""}>${this.parser.parseInline(cell.tokens)}</th>`)
          .join("");
        const rows = token.rows
          .map(
            (row) =>
              `<tr>${row
                .map((cell, i) => `<td${token.align[i] ? ` style="text-align:${token.align[i]}"` : ""}>${this.parser.parseInline(cell.tokens)}</td>`)
                .join("")}</tr>`
          )
          .join("");
        return `<div class="post-table"><table><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table></div>\n`;
      },
    },
  });

  const html = marked.parse(markdown, { async: false }) as string;
  return { html, headings };
};

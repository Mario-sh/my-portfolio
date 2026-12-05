import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, Download, FileText, Maximize2 } from "lucide-react";
import { certificateText, getCertificate } from "../certificates/certificates";
import { formatPostDate, getPost, postPath } from "../blog/posts";
import Lightbox from "../components/blog/Lightbox";
import CopyButton from "../components/CopyButton";
import { personalInfo } from "../data/userData";
import { useLanguage } from "../i18n/LanguageContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import NotFound from "./NotFound";

/** Un certificat affiché comme une page : l'image d'abord, le PDF à ouvrir ou télécharger à côté. */
const Certificate = () => {
  const { slug } = useParams();
  const certificate = getCertificate(slug);
  const { t, lang } = useLanguage();
  const [zoom, setZoom] = useState<number | null>(null);

  const text = certificate ? certificateText(certificate, lang) : null;
  useDocumentTitle(text ? `${text.kind} — ${text.title} — ${personalInfo.name}` : undefined);

  if (!certificate || !text) return <NotFound />;

  const story = getPost(certificate.story);
  const alt = `${text.kind} — ${text.title} (${certificate.issuer})`;
  const downloadName = `${personalInfo.name.replace(/\s+/g, "-")}-certificat-${certificate.slug}.pdf`;
  const issued = t.certificates.issuedBy
    .replace("{issuer}", certificate.issuer)
    .replace("{date}", formatPostDate(certificate.date, lang));

  return (
    <section className="relative z-10 pt-28 md:pt-32 pb-16 md:pb-20">
      <motion.article
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="page"
      >
        <Link
          to="/#about"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft size={16} aria-hidden />
          {t.certificates.back}
        </Link>

        <header className="mt-6 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">{text.title}</h1>
          <p className="mt-3 text-base text-muted">
            <span className="font-semibold text-foreground">{text.kind}</span> · {issued}
          </p>
          {text.description && (
            <p className="mt-4 text-base md:text-lg text-muted leading-relaxed">{text.description}</p>
          )}
        </header>

        <div className="mt-6 flex flex-wrap gap-2">
          {certificate.pdfUrl && (
            <>
              <a href={certificate.pdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                <FileText size={15} aria-hidden />
                {t.certificates.openPdf}
              </a>
              <a href={certificate.pdfUrl} download={downloadName} className="btn btn-secondary btn-sm">
                <Download size={15} aria-hidden />
                {t.certificates.download}
              </a>
            </>
          )}
          {story && (
            <Link to={postPath(story.slug, lang)} className="btn btn-secondary btn-sm">
              <BookOpen size={15} aria-hidden />
              {t.blog.readStory}
            </Link>
          )}
          <CopyButton
            value={typeof window !== "undefined" ? window.location.href : ""}
            label={t.certificates.copyLink}
            copiedLabel={t.contact.copied}
            className="btn btn-secondary btn-sm"
          />
        </div>

        <figure className="mt-8">
          {certificate.previewUrl ? (
            <>
              <button
                type="button"
                onClick={() => setZoom(0)}
                aria-label={t.certificates.zoom}
                className="group relative block w-full rounded-2xl border border-border bg-card p-2 sm:p-3 cursor-zoom-in"
              >
                <img
                  src={certificate.previewUrl}
                  alt={alt}
                  width={certificate.previewSize?.width}
                  height={certificate.previewSize?.height}
                  className="block w-full h-auto rounded-xl"
                />
                <span
                  aria-hidden
                  className="absolute top-4 right-4 sm:top-5 sm:right-5 grid place-items-center w-9 h-9 rounded-lg border border-border bg-card text-foreground opacity-90 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 size={16} />
                </span>
              </button>
            </>
          ) : certificate.pdfUrl ? (
            // Pas d'aperçu (génération impossible) : le PDF intégré, avec un lien en secours.
            <object
              data={certificate.pdfUrl}
              type="application/pdf"
              aria-label={alt}
              className="block w-full aspect-[1.414] rounded-2xl border border-border bg-card"
            >
              <p className="p-6 text-muted">
                {t.certificates.noPreview}{" "}
                <a href={certificate.pdfUrl} className="font-semibold text-primary underline underline-offset-4">
                  {t.certificates.openPdf}
                </a>
              </p>
            </object>
          ) : null}
        </figure>
      </motion.article>

      {certificate.previewUrl && (
        <Lightbox
          images={[{ src: certificate.previewUrl, alt }]}
          index={zoom}
          onChange={setZoom}
          closeLabel={t.blog.close}
        />
      )}
    </section>
  );
};

export default Certificate;

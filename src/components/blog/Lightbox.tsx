import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export type LightboxImage = { src: string; alt: string; caption?: string };

type Props = {
  images: LightboxImage[];
  index: number | null;
  onChange: (index: number | null) => void;
  closeLabel: string;
};

/**
 * Affichage plein écran des photos d'un article (clic pour ouvrir, flèches / Échap au clavier).
 * Rendu dans <body> pour passer au-dessus de la barre de navigation fixe.
 */
const Lightbox = ({ images, index, onChange, closeLabel }: Props) => {
  const open = index !== null && images[index] !== undefined;
  const count = images.length;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChange(null);
      if (e.key === "ArrowRight" && count > 1) onChange(((index ?? 0) + 1) % count);
      if (e.key === "ArrowLeft" && count > 1) onChange(((index ?? 0) - 1 + count) % count);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, index, count, onChange]);

  const current = open ? images[index!] : null;

  return createPortal(
    <AnimatePresence>
      {current && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-10"
          onClick={() => onChange(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            onClick={() => onChange(null)}
            className="absolute top-4 right-4 p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
            aria-label={closeLabel}
          >
            <X size={22} />
          </button>

          <motion.img
            key={current.src}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            src={current.src}
            alt={current.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[80vh] max-w-full rounded-xl object-contain shadow-2xl"
          />

          {(current.caption || count > 1) && (
            <div className="mt-4 flex items-center gap-4 text-white/80 text-sm max-w-2xl text-center" onClick={(e) => e.stopPropagation()}>
              {current.caption && <span>{current.caption}</span>}
              {count > 1 && <span className="font-mono text-xs text-white/50 shrink-0">{index! + 1} / {count}</span>}
            </div>
          )}

          {count > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onChange((index! - 1 + count) % count);
                }}
                className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
                aria-label="←"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onChange((index! + 1) % count);
                }}
                className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
                aria-label="→"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default Lightbox;

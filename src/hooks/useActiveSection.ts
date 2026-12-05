import { useEffect, useState } from "react";

/**
 * Section de la page actuellement à l'écran (la dernière dont le haut a passé
 * les 40 % de la fenêtre). Les identifiants doivent être dans l'ordre de la page.
 */
export const useActiveSection = (ids: readonly string[], enabled = true) => {
  const [active, setActive] = useState<string>(ids[0]);
  const key = ids.join(",");

  useEffect(() => {
    if (!enabled) return;
    const update = () => {
      const line = window.scrollY + window.innerHeight * 0.4;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top + window.scrollY <= line) current = id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  return active;
};

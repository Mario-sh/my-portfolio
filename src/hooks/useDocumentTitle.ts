import { useEffect } from "react";

/** Change le titre de l'onglet tant que la page est affichée, puis remet le précédent. */
export const useDocumentTitle = (title: string | undefined) => {
  useEffect(() => {
    if (!title) return;
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);
};

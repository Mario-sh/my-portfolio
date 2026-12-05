import { lazy, Suspense, useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import BottomNavBar from "./components/BottomNavBar";
import ErrorBoundary from "./components/ErrorBoundary";
import TerminalMode from "./terminal/TerminalMode";
import Hero from "./sections/Hero";
import GitHubActivity from "./sections/GitHubActivity";
import LatestPosts from "./sections/LatestPosts";
import About from "./pages/About";
import Skills from "./pages/Skills";
import Projects from "./pages/Projects";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import { useTheme } from "./hooks/useTheme";
import { useLanguage } from "./i18n/LanguageContext";

import { ArrowLeft } from "lucide-react";
import { Routes, Route, Link, Navigate, useLocation } from "react-router-dom";

// Pages du blog chargées à la demande : le rendu Markdown et la coloration de code
// ne pèsent pas sur la page d'accueil.
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Certificate = lazy(() => import("./pages/Certificate"));

const PageFallback = () => <div className="min-h-screen" />;

const App = () => {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const { pathname, hash } = useLocation();

  // Changement de page : on repart du haut, sauf lien vers une section de l'accueil
  // (ex. « Contact » depuis /projects) : on y descend une fois l'accueil affiché.
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    if (pathname !== "/") return; // les articles du blog gèrent leurs propres ancres
    const timer = window.setTimeout(() => {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: "smooth" });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  // Le mode terminal ne dure que le temps de la visite : un visiteur qui l'ouvre par erreur
  // retrouve le site normal la fois suivante.
  const [terminalMode, setTerminalMode] = useState(() => {
    if (typeof window === "undefined") return false;
    localStorage.removeItem("terminal-mode"); // ancienne mémorisation permanente
    return sessionStorage.getItem("terminal-mode") === "true";
  });

  const handleTerminalToggle = (value: boolean) => {
    setTerminalMode(value);
    sessionStorage.setItem("terminal-mode", String(value));
  };

  return (
    <div className="w-full min-h-screen bg-background text-foreground relative">
      <Navbar
        terminalMode={terminalMode}
        setTerminalMode={handleTerminalToggle}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      <ErrorBoundary>
        {!terminalMode ? (
          <main className="w-full">
            <Routes>
              <Route
                path="/"
                element={
                  <>
                    <Hero />
                    <Projects limit={4} />
                    <GitHubActivity />
                    <LatestPosts />
                    <About />
                    <Skills />
                    <Contact />
                    <Footer withDock />
                    <BottomNavBar />
                  </>
                }
              />
              <Route
                path="/projects"
                element={
                  <>
                    <Projects asPage />
                    <div className="page pb-20">
                      <Link to="/" className="btn btn-secondary">
                        <ArrowLeft size={17} aria-hidden />
                        {t.nav.backHome}
                      </Link>
                    </div>
                    <Footer />
                  </>
                }
              />
              <Route
                path="/blog"
                element={
                  <Suspense fallback={<PageFallback />}>
                    <Blog />
                    <Footer />
                  </Suspense>
                }
              />
              {/* Même page pour la version originale et la traduction anglaise d'un article */}
              {["/blog/:slug", "/en/blog/:slug"].map((path) => (
                <Route
                  key={path}
                  path={path}
                  element={
                    <Suspense fallback={<PageFallback />}>
                      <BlogPost />
                      <Footer />
                    </Suspense>
                  }
                />
              ))}
              <Route
                path="/certificats/:slug"
                element={
                  <Suspense fallback={<PageFallback />}>
                    <Certificate />
                    <Footer />
                  </Suspense>
                }
              />
              <Route path="/writing" element={<Navigate to="/blog?type=writing" replace />} />
              <Route path="/aventures" element={<Navigate to="/blog?type=aventure" replace />} />
              <Route
                path="*"
                element={
                  <>
                    <NotFound />
                    <Footer />
                  </>
                }
              />
            </Routes>
          </main>
        ) : (
          <TerminalMode setTerminalMode={handleTerminalToggle} />
        )}
      </ErrorBoundary>
    </div>
  );
};

export default App;

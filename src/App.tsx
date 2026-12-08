import { useState, useEffect } from 'react';
import type { RealEstateDB } from './types/realEstateTypes';
import { sessionStore } from './services/sessionStore';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { UnitsGrid } from './components/UnitsGrid';
import { VideoShowcase } from './components/VideoShowcase';
import { RepPortfolio } from './components/RepPortfolio';
import { DeveloperBenefits } from './components/DeveloperBenefits';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';
import { ScrollAnimatedSection } from './components/ScrollAnimatedSection';
import { NotFoundPage } from './components/NotFoundPage';

function App() {
  const [db, setDb] = useState<RealEstateDB>(() => sessionStore.getRealEstateData());
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [isAdmin, setIsAdmin] = useState<boolean>(() => sessionStore.isAdminAuthenticated());

  // Client-side theme state defaulting to system theme
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('site_theme');
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return systemPrefersDark ? 'dark' : 'light';
  });

  // Sync window path on popstate
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Listen to session store updates across windows/components
  useEffect(() => {
    const handleDbUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<RealEstateDB>;
      if (customEvent.detail) {
        setDb(customEvent.detail);
      } else {
        setDb(sessionStore.getRealEstateData());
      }
    };
    window.addEventListener('aura_db_updated', handleDbUpdate);
    return () => window.removeEventListener('aura_db_updated', handleDbUpdate);
  }, []);

  const navigate = (path: string, hash?: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path + (hash || ''));
      setCurrentPath(path);
    } else if (hash) {
      window.history.pushState(null, '', path + hash);
    }

    if (hash) {
      setTimeout(() => {
        const element = document.querySelector(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  };

  // Sync window title with db values
  useEffect(() => {
    if (db.siteInfo?.title) {
      document.title = db.siteInfo.title;
    }
  }, [db.siteInfo?.title]);

  // Sync HTML theme class with theme state
  useEffect(() => {
    const themeClass = theme === 'light' ? 'theme-light' : 'theme-dark';
    document.documentElement.className = themeClass;
  }, [theme]);

  // Sync custom design tokens (font shadow color, logo gradient start & end) with document root
  useEffect(() => {
    const root = document.documentElement;
    if (db.siteInfo) {
      const shadowColor = db.siteInfo.shadowColor || '#fbbf24';
      const logoStart = db.siteInfo.logoGradientStart || '#ffffff';
      const logoEnd = db.siteInfo.logoGradientEnd || '#94a3b8';

      root.style.setProperty('--font-shadow-color', shadowColor);
      root.style.setProperty('--logo-gradient-start', logoStart);
      root.style.setProperty('--logo-gradient-end', logoEnd);
    }
  }, [db.siteInfo?.shadowColor, db.siteInfo?.logoGradientStart, db.siteInfo?.logoGradientEnd]);

  // Listen to system preference changes if no manual override is saved
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem('site_theme')) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('site_theme', next);
      return next;
    });
  };

  const handleSaveDb = (newDb: RealEstateDB) => {
    sessionStore.saveRealEstateData(newDb);
    setDb(newDb);
  };

  const handleAuthenticate = async (passcode: string): Promise<boolean> => {
    const success = sessionStore.authenticateAdmin(passcode);
    if (success) {
      setIsAdmin(true);
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    sessionStore.setAdminAuthenticated(false);
    setIsAdmin(false);
    navigate('/');
  };

  const isHome = currentPath === '/' || currentPath === '/home';
  const isAdminPage = currentPath === '/admin';

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        siteInfo={db.siteInfo}
        currentPath={currentPath}
        onNavigate={navigate}
        isAdmin={isAdmin}
        logout={handleLogout}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {isHome ? (
        <main className="flex-grow">
          <ScrollAnimatedSection id="hero">
            <Hero
              siteInfo={db.siteInfo}
              backgroundImage={db.backgroundImage}
              theme={theme}
            />
          </ScrollAnimatedSection>

          <ScrollAnimatedSection id="units">
            <UnitsGrid
              units={db.units}
              siteInfo={db.siteInfo}
            />
          </ScrollAnimatedSection>

          <ScrollAnimatedSection id="videos">
            <VideoShowcase
              videos={db.videos}
            />
          </ScrollAnimatedSection>

          <ScrollAnimatedSection id="agent">
            <RepPortfolio
              portfolio={db.repPortfolio}
            />
          </ScrollAnimatedSection>

          <ScrollAnimatedSection id="developer">
            <DeveloperBenefits
              developerInfo={db.developerInfo}
            />
          </ScrollAnimatedSection>

          <ScrollAnimatedSection id="contact">
            <Footer
              siteInfo={db.siteInfo}
              onNavigate={navigate}
            />
          </ScrollAnimatedSection>
        </main>
      ) : isAdminPage ? (
        <main className="flex-grow">
          <AdminPanel
            db={db}
            onSaveDb={handleSaveDb}
            isAdmin={isAdmin}
            onAuthenticate={handleAuthenticate}
            onLogout={handleLogout}
          />
        </main>
      ) : (
        <main className="flex-grow">
          <NotFoundPage onNavigate={navigate} />
        </main>
      )}
    </div>
  );
}

export default App;

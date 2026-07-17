import { useState, useEffect } from 'react';
import type { RealEstateDB } from './db/dbTypes';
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

const EMPTY_DB: RealEstateDB = {
  backgroundImage: '',
  siteInfo: {
    logoText: '',
    title: 'Loading...',
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
    workingHours: '',
    tagline: '',
    theme: 'dark',
  },
  units: [],
  videos: [],
  repPortfolio: {
    name: '',
    title: '',
    bio: '',
    photoUrl: '',
    phone: '',
    whatsapp: '',
    email: '',
    experienceYears: 0,
    unitsSold: 0,
    activeListingsCount: 0,
    achievements: [],
  },
  developerInfo: {
    companyName: '',
    description: '',
    benefits: [],
  },
};

function App() {
  const [db, setDb] = useState<RealEstateDB>(EMPTY_DB);
  const [dbError, setDbError] = useState<{ message: string; details?: string } | null>(null);
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return sessionStorage.getItem('aura_is_admin') === 'true';
  });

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

  // Load database on mount
  useEffect(() => {
    fetch('/api/db')
      .then(async (res) => {
        let data;
        try {
          data = await res.json();
        } catch (jsonErr) {
          setDbError({
            message: `Server returned status ${res.status}`,
            details: `Could not parse JSON response from backend. Status: ${res.statusText || res.status}`
          });
          return;
        }

        if (!res.ok) {
          setDbError({
            message: data.message || data.error || 'Server encountered an error fetching database settings.',
            details: data.details || `HTTP Status: ${res.status}`
          });
        } else {
          setDb(data);
          setDbError(null);
        }
      })
      .catch((err) => {
        console.error('Error fetching database:', err);
        setDbError({
          message: 'Network error connecting to the API server.',
          details: err.message || String(err)
        });
      });
  }, []);

  // Sync window title with db values
  useEffect(() => {
    if (db.siteInfo.title && !dbError) {
      document.title = db.siteInfo.title;
    }
  }, [db.siteInfo.title, dbError]);

  // Sync HTML theme class with theme state
  useEffect(() => {
    const themeClass = theme === 'light' ? 'theme-light' : 'theme-dark';
    document.documentElement.className = themeClass;
    localStorage.setItem('site_theme', theme);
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
  }, [db.siteInfo.shadowColor, db.siteInfo.logoGradientStart, db.siteInfo.logoGradientEnd]);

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
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleSaveDb = async (newDb: RealEstateDB) => {
    try {
      const res = await fetch('/api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDb),
      });
      if (res.ok) {
        setDb(newDb);
      } else {
        alert('Failed to save to PostgreSQL database.');
      }
    } catch (err) {
      console.error('Save error:', err);
      alert('Network error saving database.');
    }
  };

  const handleAuthenticate = async (passcode: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (data.success) {
        setIsAdmin(true);
        sessionStorage.setItem('aura_is_admin', 'true');
        return true;
      }
      return false;
    } catch (err) {
      console.error('Auth error:', err);
      return false;
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('aura_is_admin');
    navigate('/');
  };

  if (dbError) {
    return (
      <div className="min-h-screen bg-[#0a0e17] flex items-center justify-center p-6 text-white font-sans">
        <div className="w-full max-w-[550px] rounded-[24px] p-8 border border-red-500/20 bg-[#121824]/80 backdrop-blur-xl shadow-2xl flex flex-col gap-6 glass-panel">
          <div className="flex items-center gap-3.5 text-red-500">
            <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 flex-shrink-0">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold">Database Connection Refused</h2>
              <p className="text-xs text-slate-400">PostgreSQL connection failed</p>
            </div>
          </div>

          <div className="text-sm text-slate-300 flex flex-col gap-2">
            <p>{dbError.message}</p>
            {dbError.details && (
              <pre className="p-4 bg-black/40 rounded-xl text-xs text-red-400 overflow-x-auto max-h-40 border border-white/5">
                {dbError.details}
              </pre>
            )}
          </div>

          <div className="border-t border-white/5 pt-5 text-sm text-slate-400 flex flex-col gap-3">
            <p className="font-semibold text-white">How to fix this:</p>
            <ol className="list-decimal pl-5 flex flex-col gap-1.5">
              <li>Check that your local **PostgreSQL** server is started.</li>
              <li>Ensure you have created the target database or that credentials in the <code className="px-1.5 py-0.5 rounded bg-white/5 font-mono text-xs text-slate-200">.env</code> file are correct.</li>
              <li>Verify host and port configurations (default is <code className="px-1.5 py-0.5 rounded bg-white/5 font-mono text-xs text-slate-200">localhost:5432</code>).</li>
            </ol>
          </div>

          <button
            onClick={() => window.location.reload()}
            className="w-full py-3 btn btn-primary mt-2"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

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

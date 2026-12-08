import React, { useRef, useEffect } from 'react';
import type { SiteInfo } from '../types/realEstateTypes';
import { ArrowDown } from 'lucide-react';

interface HeroProps {
  siteInfo: SiteInfo;
  backgroundImage: string;
  theme: 'light' | 'dark';
}

export const Hero: React.FC<HeroProps> = ({ siteInfo, backgroundImage, theme }) => {
  const scrollIntervalRef = useRef<number | null>(null);
  const justStoppedRef = useRef<boolean>(false);
  const stopScrollListenerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      if (scrollIntervalRef.current) {
        cancelAnimationFrame(scrollIntervalRef.current);
      }
      if (stopScrollListenerRef.current) {
        window.removeEventListener('click', stopScrollListenerRef.current, { capture: true });
        stopScrollListenerRef.current = null;
      }
    };
  }, []);

  const handleScrollToUnits = () => {
    const unitsSection = document.querySelector('#units');
    if (unitsSection) {
      unitsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const stopScroll = () => {
    if (scrollIntervalRef.current) {
      cancelAnimationFrame(scrollIntervalRef.current);
      scrollIntervalRef.current = null;
      justStoppedRef.current = true;
      setTimeout(() => {
        justStoppedRef.current = false;
      }, 50);
    }
    if (stopScrollListenerRef.current) {
      window.removeEventListener('click', stopScrollListenerRef.current, { capture: true });
      stopScrollListenerRef.current = null;
    }
  };

  const handleExploreClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (justStoppedRef.current) {
      return;
    }

    if (scrollIntervalRef.current) {
      stopScroll();
      return;
    }

    const scrollSpeed = 1.2; // Smooth slow scroll speed
    const step = () => {
      const prevY = window.scrollY;
      window.scrollBy(0, scrollSpeed);
      if (window.scrollY === prevY || window.innerHeight + window.scrollY >= document.documentElement.scrollHeight) {
        stopScroll();
      } else {
        scrollIntervalRef.current = requestAnimationFrame(step);
      }
    };
    scrollIntervalRef.current = requestAnimationFrame(step);

    const stopScrollClick = () => {
      stopScroll();
    };
    stopScrollListenerRef.current = stopScrollClick;
    window.addEventListener('click', stopScrollClick, { capture: true });
  };

  const isGradient = backgroundImage.startsWith('linear-gradient') || backgroundImage.startsWith('radial-gradient');
  const isLight = theme === 'light';
  const bgStyle = isGradient
    ? { background: backgroundImage }
    : {
      backgroundImage: isLight
        ? `linear-gradient(rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.2)), url("${backgroundImage}")`
        : `linear-gradient(rgba(10, 14, 23, 0.1), rgba(10, 14, 23, 0.2)), url("${backgroundImage}")`
    };

  return (
    <section
      style={bgStyle}
      className="relative min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat bg-fixed py-32 px-6 text-center"
    >
      {/* Decorative radial lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(16,185,129,0.08)_0%,transparent_70%)] pointer-events-none"></div>

      <div className="max-w-[850px] flex flex-col items-center z-10 animate-fade-in">
        <h1 className="text-4xl sm:text-5xl md:text-[64px] text-white leading-[1.1] mb-5 tracking-tight drop-shadow-[0_4px_20px_rgba(0,0,0,0.4)] serif-font hero-title">
          {siteInfo.title}
        </h1>
        <p className="text-lg sm:text-xl text-slate-300 mb-10 max-w-[650px] font-normal drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)] hero-tagline">
          {siteInfo.tagline}
        </p>

        <div className="p-8 rounded-3xl max-w-[550px] w-full text-left glass-panel">
          <h3 className="text-xl font-semibold mb-2.5 text-white">Begin Your Journey</h3>
          <p className="text-sm md:text-base text-slate-400 mb-6">
            Explore our architectural portfolio or connect with our lead broker to identify your perfect property.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button onClick={handleScrollToUnits} className="btn btn-primary flex-1 cursor-pointer">
              View Available Units
            </button>
            <a href="#contact" className="btn btn-secondary flex-1">
              Contact Representative
            </a>
          </div>
        </div>

        <div className="relative w-28 h-28 flex items-center justify-center mt-12 group cursor-pointer" onClick={handleExploreClick}>
          {/* Glass Heart Background */}
          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full transition-all duration-300 group-hover:scale-110">
            <path 
              d="M 50, 90 C 40, 80, 5, 60, 5, 35 C 5, 15, 20, 5, 35, 5 C 45, 5, 50, 10, 50, 15 C 50, 10, 55, 5, 65, 5 C 80, 5, 95, 15, 95, 35 C 95, 60, 60, 80, 50, 90 Z" 
              className="heart-path"
              strokeWidth="1.5"
              style={{
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
              }}
            />
          </svg>

          {/* Interactive Button */}
          <button className="relative z-10 bg-transparent border-none text-slate-400 group-hover:text-white flex flex-col items-center gap-1.5 text-[11px] font-medium transition-colors hero-explore p-4 w-full h-full justify-center mt-[-8px] cursor-pointer">
            <span className="tracking-wider uppercase text-[10px] font-bold">Explore</span>
            <ArrowDown size={14} className="animate-bounce" />
          </button>
        </div>
      </div>
    </section>
  );
};

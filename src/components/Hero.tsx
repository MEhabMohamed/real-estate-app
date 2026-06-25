import React, { useRef, useEffect } from 'react';
import type { SiteInfo } from '../db/dbTypes';
import { ArrowDown } from 'lucide-react';

interface HeroProps {
  siteInfo: SiteInfo;
  backgroundImage: string;
}

export const Hero: React.FC<HeroProps> = ({ siteInfo, backgroundImage }) => {
  const scrollIntervalRef = useRef<number | null>(null);
  const justStoppedRef = useRef<boolean>(false);

  useEffect(() => {
    return () => {
      if (scrollIntervalRef.current) {
        cancelAnimationFrame(scrollIntervalRef.current);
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
    window.removeEventListener('click', stopScrollClick, { capture: true });
  };

  const stopScrollClick = () => {
    stopScroll();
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

    window.addEventListener('click', stopScrollClick, { capture: true });
  };

  const isGradient = backgroundImage.startsWith('linear-gradient') || backgroundImage.startsWith('radial-gradient');
  const bgStyle = isGradient
    ? { background: backgroundImage }
    : { backgroundImage: `linear-gradient(rgba(10, 14, 23, 0.4), rgba(10, 14, 23, 0.85)), url("${backgroundImage}")` };

  return (
    <section
      style={bgStyle}
      className="relative min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat bg-fixed py-32 px-6 text-center"
    >
      {/* Decorative radial lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(16,185,129,0.08)_0%,transparent_70%)] pointer-events-none"></div>

      <div className="max-w-[850px] flex flex-col items-center z-10 animate-fade-in">
        <h1 className="text-4xl sm:text-5xl md:text-[64px] text-white leading-[1.1] mb-5 tracking-tight drop-shadow-[0_4px_20px_rgba(0,0,0,0.4)] serif-font">
          {siteInfo.title}
        </h1>
        <p className="text-lg sm:text-xl text-slate-300 mb-10 max-w-[650px] font-normal drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)]">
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

        <button onClick={handleExploreClick} className="mt-16 bg-transparent border-none text-slate-400 cursor-pointer flex flex-col items-center gap-2 text-sm font-medium transition-colors hover:text-white">
          <span className="tracking-wider">Explore Properties</span>
          <ArrowDown size={18} className="animate-bounce" />
        </button>
      </div>
    </section>
  );
};

import React from 'react';
import { Home, ShieldAlert } from 'lucide-react';

interface NotFoundPageProps {
  onNavigate: (path: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#0a0e17] flex items-center justify-center p-6 text-white font-sans relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-[#10b981]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] bg-amber-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-[500px] text-center rounded-[24px] p-8 md:p-12 border border-white/8 bg-[#121824]/60 backdrop-blur-xl shadow-2xl flex flex-col items-center gap-6 glass-panel animate-fade-in relative z-10">
        <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 text-red-500">
          <ShieldAlert size={40} />
        </div>
        
        <div>
          <h1 className="text-6xl md:text-7xl font-bold tracking-wider font-serif bg-gradient-to-r from-red-400 to-amber-500 bg-clip-text text-transparent mb-2">404</h1>
          <h2 className="text-xl md:text-2xl font-semibold text-white">Residence Not Found</h2>
          <p className="text-sm text-slate-400 mt-3 leading-relaxed">
            The page you are looking for does not exist or has been relocated to another address in our architectural portfolio.
          </p>
        </div>

        <button 
          onClick={() => onNavigate('/')} 
          className="w-full py-3 btn btn-primary flex items-center justify-center gap-2 cursor-pointer mt-4"
        >
          <Home size={16} />
          <span>Return to Homepage</span>
        </button>
      </div>
    </div>
  );
};

import React from 'react';
import type { DeveloperInfo } from '../types/realEstateTypes';
import { Shield, Award, Coins, Clock, CheckCircle } from 'lucide-react';

interface DeveloperBenefitsProps {
  developerInfo: DeveloperInfo;
}

export const DeveloperBenefits: React.FC<DeveloperBenefitsProps> = ({ developerInfo }) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Shield': return <Shield size={24} className="text-[#10b981]" />;
      case 'Award': return <Award size={24} className="text-[#10b981]" />;
      case 'Coins': return <Coins size={24} className="text-[#10b981]" />;
      case 'Clock': return <Clock size={24} className="text-[#10b981]" />;
      default: return <CheckCircle size={24} className="text-[#10b981]" />;
    }
  };

  return (
    <section className="py-24 bg-[#0a0e17] relative overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center mb-16">
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-[#10b981] tracking-[0.1em] uppercase">Developer Focus</span>
            <h2 className="text-4xl text-white leading-tight font-serif">Why Deal With {developerInfo.companyName}</h2>
          </div>
          <p className="text-sm md:text-base text-slate-400 leading-relaxed">{developerInfo.description}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {developerInfo.benefits.map((benefit) => (
            <div key={benefit.id} className="p-8 rounded-3xl border border-white/8 bg-[#121824]/70 backdrop-blur-xl shadow-2xl flex flex-col gap-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#10b981]/30 glass-panel animate-fade-in">
              <div className="w-12 h-12 rounded-xl bg-[#10b981]/10 flex items-center justify-center border border-[#10b981]/20">
                {getIcon(benefit.iconName)}
              </div>
              <h3 className="text-lg text-white font-semibold">{benefit.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{benefit.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

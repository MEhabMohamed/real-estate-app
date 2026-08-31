import React from 'react';
import type { RepresentativePortfolio } from '../types/realEstateTypes';
import { Phone, MessageSquare, Mail, Award, CheckCircle } from 'lucide-react';

interface RepPortfolioProps {
  portfolio: RepresentativePortfolio;
}

export const RepPortfolio: React.FC<RepPortfolioProps> = ({ portfolio }) => {
  return (
    <section className="py-24 bg-gradient-to-b from-[#121824] to-[#0a0e17]">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl text-white font-serif mb-4">Why Deal With Me</h2>
          <p className="text-sm md:text-base text-slate-400 max-w-[600px] mx-auto">
            Partner with an industry expert committed to transparency, high-value negotiations, and exceptional assets.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.8fr] gap-10 lg:gap-15 p-6 md:p-12 rounded-3xl border border-white/8 shadow-2xl glass-panel animate-fade-in">
          {/* Representative Image and Core details */}
          <div className="flex flex-col gap-8">
            <div className="relative w-full pb-[120%] rounded-2xl overflow-hidden">
              <img src={portfolio.photoUrl} alt={portfolio.name} className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 border border-white/10 rounded-2xl pointer-events-none" />
            </div>

            <div className="p-5 rounded-2xl border border-white/8 glass-panel">
              <h4 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Direct Inquiries</h4>
              <div className="flex flex-col gap-3">
                <a href={`tel:${portfolio.phone}`} className="flex items-center gap-3 text-slate-400 no-underline text-sm font-medium transition-colors hover:text-[#10b981]">
                  <Phone size={16} className="text-[#10b981]" />
                  <span>{portfolio.phone}</span>
                </a>
                <a
                  href={`https://wa.me/${portfolio.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 text-slate-400 no-underline text-sm font-medium transition-colors hover:text-[#10b981]"
                >
                  <MessageSquare size={16} className="text-[#10b981]" />
                  <span>WhatsApp Chat</span>
                </a>
                <a href={`mailto:${portfolio.email}`} className="flex items-center gap-3 text-slate-400 no-underline text-sm font-medium transition-colors hover:text-[#10b981]">
                  <Mail size={16} className="text-[#10b981]" />
                  <span>{portfolio.email}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Representative Details & Portfolio Stats */}
          <div className="flex flex-col justify-center">
            <div className="mb-6">
              <h3 className="text-3xl text-white font-bold mb-1.5">{portfolio.name}</h3>
              <p className="text-sm text-[#10b981] font-semibold tracking-wider uppercase">{portfolio.title}</p>
            </div>

            <p className="text-base text-slate-400 leading-relaxed mb-8">{portfolio.bio}</p>

            {/* Performance Stats */}
            <div className="flex flex-wrap justify-center gap-4 mb-10 performance-stats">
              <div className="p-4 rounded-2xl text-center border border-white/5 glass-panel">
                <span className="block text-2xl md:text-3xl font-bold text-white mb-1">{portfolio.experienceYears}+</span>
                <span className="text-[10px] md:text-xs text-slate-500 font-semibold uppercase">Years Experience</span>
              </div>
              <div className="p-4 rounded-2xl text-center border border-white/5 glass-panel">
                <span className="block text-2xl md:text-3xl font-bold text-white mb-1">EGP {(portfolio.unitsSold * 1.4).toFixed(0)}M+</span>
                <span className="text-[10px] md:text-xs text-slate-500 font-semibold uppercase">Volume Closed</span>
              </div>
              <div className="p-4 rounded-2xl text-center border border-white/5 glass-panel">
                <span className="block text-2xl md:text-3xl font-bold text-white mb-1">{portfolio.activeListingsCount}</span>
                <span className="text-[10px] md:text-xs text-slate-500 font-semibold uppercase">Active Listings</span>
              </div>
            </div>

            {/* Achievements */}
            <div className="border-t border-white/6 pt-8">
              <h4 className="flex items-center gap-2 text-base text-white mb-4 font-semibold">
                <Award size={18} className="text-[#fbbf24]" />
                <span>Selected Honors & Accreditations</span>
              </h4>
              <ul className="list-none flex flex-col gap-2.5">
                {portfolio.achievements.map((ach, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-slate-400 text-sm">
                    <CheckCircle size={16} className="text-[#10b981] mt-0.5 flex-shrink-0" />
                    <span>{ach}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

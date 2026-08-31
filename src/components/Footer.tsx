import React from 'react';
import type { SiteInfo } from '../types/realEstateTypes';
import { Building2, Phone, Mail, MapPin, Clock } from 'lucide-react';

interface FooterProps {
  siteInfo: SiteInfo;
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ siteInfo, onNavigate }) => {
  return (
    <footer className="pt-20 pb-10 bg-[#121824] border-t border-white/8 rounded-none glass-panel">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr] gap-10 mb-15">
          {/* Company branding and tagline */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <Building2 size={24} className="text-[#10b981]" />
              <span 
                className="text-xl font-extrabold tracking-widest bg-clip-text text-transparent"
                style={{
                  backgroundImage: `linear-gradient(to right, ${siteInfo.logoGradientStart || '#ffffff'}, ${siteInfo.logoGradientEnd || '#94a3b8'})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {siteInfo.logoText}
              </span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed max-w-[300px]">{siteInfo.tagline}</p>
          </div>

          {/* Contact Details */}
          <div className="flex flex-col gap-5">
            <h4 className="text-[15px] font-semibold text-white uppercase tracking-wider">Get In Touch</h4>
            <div className="flex flex-col gap-3.5">
              <div className="flex items-start gap-3">
                <Phone size={16} className="mt-1 flex-shrink-0 text-[#10b981]" />
                <a href={`tel:${siteInfo.phone}`} className="text-sm text-slate-400 no-underline transition-colors hover:text-[#10b981]">{siteInfo.phone}</a>
              </div>
              <div className="flex items-start gap-3">
                <Mail size={16} className="mt-1 flex-shrink-0 text-[#10b981]" />
                <a href={`mailto:${siteInfo.email}`} className="text-sm text-slate-400 no-underline transition-colors hover:text-[#10b981]">{siteInfo.email}</a>
              </div>
              <div className="flex items-start gap-3">
                <MapPin size={16} className="mt-1 flex-shrink-0 text-[#10b981]" />
                <span className="text-sm text-slate-400 leading-relaxed">{siteInfo.address}</span>
              </div>
            </div>
          </div>

          {/* Working Hours */}
          <div className="flex flex-col gap-5">
            <h4 className="text-[15px] font-semibold text-white uppercase tracking-wider">Working Hours</h4>
            <div className="flex items-start gap-3">
              <Clock size={16} className="mt-1 flex-shrink-0 text-[#10b981]" />
              <span className="text-sm text-slate-400 leading-relaxed">{siteInfo.workingHours}</span>
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div className="flex flex-col sm:flex-row justify-between items-center pt-8 border-t border-white/5 mt-10 gap-5 text-center sm:text-left">
          <p className="text-xs md:text-sm text-slate-500">
            For more information, visit our <a href={siteInfo.websiteLink || "https://www.southparkstudios.com"} target="_blank" className="text-[#10b981]">website</a>
          </p>
          <div className="flex items-center gap-3">
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/admin');
              }}
              className="text-xs md:text-sm text-slate-500 no-underline transition-colors hover:text-white"
            >
              Admin Portal
            </a>
            <span className="text-white/5">|</span>
            <span className="text-xs md:text-sm text-slate-500">Private Client Office</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

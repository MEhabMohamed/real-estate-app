import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { PropertyUnit, SiteInfo } from '../db/dbTypes';
import { UnitCard } from './UnitCard';
import { Search, SlidersHorizontal, Send, X, Check, MessageSquare, MessageCircle } from 'lucide-react';

interface UnitsGridProps {
  units: PropertyUnit[];
  siteInfo: SiteInfo;
}

export const UnitsGrid: React.FC<UnitsGridProps> = ({ units, siteInfo }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('featured');

  // Inquiry Modal State
  const [inquireUnit, setInquireUnit] = useState<PropertyUnit | null>(null);
  const [inquiryForm, setInquiryForm] = useState({ name: '', email: '', phone: '', note: '' });
  const [inquiryOption, setInquiryOption] = useState<'inbox' | 'whatsapp'>('inbox');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [hasWhatsApp, setHasWhatsApp] = useState(false);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (inquireUnit) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [inquireUnit]);

  const filteredUnits = useMemo(() => {
    return units
      .filter((unit) => {
        const matchesSearch =
          unit.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          unit.location.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = selectedType === 'all' || unit.type === selectedType;
        const matchesStatus = selectedStatus === 'all' || unit.status === selectedStatus;
        return matchesSearch && matchesType && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'size') return b.areaSqMt - a.areaSqMt;
        return 0; // 'featured' keeps original order
      });
  }, [units, searchTerm, selectedType, selectedStatus, sortBy]);

  const handleInquireSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');
    setSubmitSuccess(false);

    if (inquiryOption === 'inbox') {
      if (hasWhatsApp) {
        const clean = inquiryForm.phone.replace(/[\s\-\(\)]/g, '');
        const e164Regex = /^\+?[1-9]\d{6,14}$/;
        if (!e164Regex.test(clean)) {
          setSubmitError('This number is not a current whatsapp number');
          setIsSubmitting(false);
          return;
        }
      }

      try {
        const response = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            propertyId: inquireUnit?.id,
            propertyTitle: inquireUnit?.title,
            propertyImage: inquireUnit?.imageUrl,
            propertyPrice: inquireUnit?.price,
            customerName: inquiryForm.name,
            customerEmail: inquiryForm.email,
            customerPhone: inquiryForm.phone,
            customerMessage: inquiryForm.note,
            hasWhatsApp
          })
        });

        const data = await response.json();
        if (response.ok && data.success) {
          setSubmitSuccess(true);
          setTimeout(() => {
            setInquiryForm({ name: '', email: '', phone: '', note: '' });
            setInquireUnit(null);
            setSubmitSuccess(false);
            setIsSubmitting(false);
          }, 2500);
        } else {
          setSubmitError(data.error || 'Failed to send inquiry.');
          setIsSubmitting(false);
        }
      } catch (err) {
        console.error('Error submitting inquiry:', err);
        setSubmitError('Network error submitting inquiry.');
        setIsSubmitting(false);
      }
    } else {
      setSubmitSuccess(true);
      setTimeout(() => {
        const messageText = `I am inquiring about: "${inquireUnit?.title || ''}" unit.\nMy inquiry is: "${inquiryForm.note}".`;
        const whatsappText = encodeURIComponent(messageText);
        // Clean number to only contain digits
        const rawNumber = siteInfo.whatsapp || siteInfo.phone || '15557891024';
        const cleanNumber = rawNumber.replace(/\D/g, '');

        window.open(`https://wa.me/${cleanNumber}?text=${whatsappText}`, '_blank');

        setInquiryForm({ name: '', email: '', phone: '', note: '' });
        setInquireUnit(null);
        setSubmitSuccess(false);
        setIsSubmitting(false);
      }, 1500);
    }
  };

  return (
    <section className="py-24 bg-gradient-to-b from-[#0a0e17] to-[#121824]">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl text-white font-serif mb-4">Featured Residences</h2>
          <p className="text-sm md:text-base text-slate-400 max-w-[600px] mx-auto">
            Explore our curated catalog of luxury estates, modern penthouses, and bespoke townhomes.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-5 p-4 md:p-6 rounded-2xl mb-10 flex-wrap glass-panel">
          <div className="relative flex-grow w-full md:max-w-[500px] min-w-[280px]">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" />
            <input
              type="text"
              placeholder="Search by residence name or neighborhood..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0a0e17]/70 border border-white/8 text-white text-sm outline-none focus:border-[#10b981] transition-colors"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center w-full md:w-auto flex-wrap">
            <div className="flex items-center gap-2 bg-[#0a0e17]/70 border border-white/8 rounded-xl px-3 py-2 flex-grow sm:flex-grow-0">
              <SlidersHorizontal size={14} className="text-[#10b981]" />
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="bg-transparent border-none text-slate-200 text-sm outline-none cursor-pointer w-full bg-[#0a0e17]/70 sm:bg-transparent [&>option]:bg-[#0a0e17] [&>option]:text-white"
              >
                <option value="all">All Types</option>
                <option value="villa">Villas</option>
                <option value="apartment">Apartments</option>
                <option value="penthouse">Penthouses</option>
                <option value="townhouse">Townhouses</option>
              </select>
            </div>

            <div className="flex items-center gap-2 bg-[#0a0e17]/70 border border-white/8 rounded-xl px-3 py-2 flex-grow sm:flex-grow-0">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-transparent border-none text-slate-200 text-sm outline-none cursor-pointer w-full bg-[#0a0e17]/70 sm:bg-transparent [&>option]:bg-[#0a0e17] [&>option]:text-white"
              >
                <option value="all">All Statuses</option>
                <option value="available">Available Only</option>
                <option value="sold">Sold</option>
              </select>
            </div>

            <div className="flex items-center gap-2 bg-[#0a0e17]/70 border border-white/8 rounded-xl px-3 py-2 flex-grow sm:flex-grow-0">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent border-none text-slate-200 text-sm outline-none cursor-pointer w-full bg-[#0a0e17]/70 sm:bg-transparent [&>option]:bg-[#0a0e17] [&>option]:text-white"
              >
                <option value="featured">Featured Listings</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="size">Size: Large to Small</option>
              </select>
            </div>
          </div>
        </div>

        {/* Units Grid */}
        {filteredUnits.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredUnits.map((unit) => (
              <UnitCard
                key={unit.id}
                unit={unit}
                onInquire={(u) => {
                  setInquireUnit(u);
                  setInquiryOption('inbox');
                  setSubmitSuccess(false);
                  setSubmitError('');
                  setHasWhatsApp(false);
                }}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center rounded-3xl max-w-[500px] mx-auto glass-panel animate-fade-in">
            <SlidersHorizontal size={40} className="text-slate-500" />
            <h3 className="text-xl mt-4 mb-2 text-white font-semibold">No Properties Found</h3>
            <p className="text-sm text-slate-400 mb-6">
              We couldn't find any listings matching your search or filters. Try adjusting your settings.
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedType('all');
                setSelectedStatus('all');
                setSortBy('featured');
              }}
              className="btn btn-secondary"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {/* Inquiry Modal */}
      {inquireUnit && createPortal(
        <div
          className="fixed inset-0 bg-[#0a0e17]/85 backdrop-blur-sm flex items-start justify-center z-[100] p-3 md:p-6 overflow-y-auto overscroll-contain"
          onClick={(e) => { if (e.target === e.currentTarget) setInquireUnit(null); }}
        >
          <div className="w-full max-w-[580px] rounded-3xl overflow-hidden border border-white/8 glass-panel animate-fade-in flex flex-col mt-4 h-[calc(100dvh-32px)] md:h-auto md:max-h-[calc(100dvh-32px)]">
            <div className="flex justify-between items-center px-4 sm:px-6 py-4 sm:py-5 border-b border-white/6 shrink-0">
              <h3 className="text-xl text-white font-serif">Property Inquiry</h3>
              <button onClick={() => setInquireUnit(null)} className="bg-transparent border-none text-slate-400 cursor-pointer transition-colors hover:text-white">
                <X size={20} />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain flex-1 min-h-0">
              <div className="flex gap-4 items-center p-3 bg-[#0a0e17]/40 border border-white/4 rounded-2xl mb-6">
                <img src={inquireUnit.imageUrl} alt={inquireUnit.title} className="w-20 h-20 rounded-xl object-cover" />
                <div>
                  <h4 className="text-base font-semibold text-white">{inquireUnit.title}</h4>
                  <p className="text-xs text-slate-400">{inquireUnit.location}</p>
                  <p className="text-base font-bold text-[#10b981] mt-1">
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: 'EGP',
                      maximumFractionDigits: 0
                    }).format(inquireUnit.price)}
                  </p>
                </div>
              </div>

              {/* Inquiry Option Selector */}
              {!submitSuccess && (
                <div className="flex bg-[#0f172a]/60 p-1 border border-white/5 rounded-xl mb-6">
                  <button
                    type="button"
                    onClick={() => {
                      setInquiryOption('inbox');
                      setSubmitError('');
                    }}
                    className={`flex-grow py-2.5 text-xs font-semibold rounded-lg border-none cursor-pointer flex items-center justify-center gap-2 transition-all duration-200 ${inquiryOption === 'inbox'
                      ? 'bg-[#10b981] text-white shadow-lg font-bold'
                      : 'bg-transparent text-slate-400 hover:text-slate-200'
                      }`}
                  >
                    <MessageSquare size={14} style={{
                      marginLeft: 5
                    }} />
                    <span>Send Inquiry Message</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInquiryOption('whatsapp');
                      setSubmitError('');
                    }}
                    className={`flex-grow py-2.5 text-xs font-semibold rounded-lg border-none cursor-pointer flex items-center justify-center gap-2 transition-all duration-200 ${inquiryOption === 'whatsapp'
                      ? 'bg-[#10b981] text-white shadow-lg font-bold'
                      : 'bg-transparent text-slate-400 hover:text-slate-200'
                      }`}
                  >
                    <MessageCircle size={14} style={{
                      marginLeft: 5
                    }} />
                    <span>Contact via WhatsApp</span>
                  </button>
                </div>
              )}

              {submitSuccess ? (
                <div className="flex flex-col items-center py-10 text-center animate-fade-in">
                  <div className="w-16 h-16 rounded-full bg-[#10b981]/10 border border-[#10b981] flex items-center justify-center mb-5">
                    <Check size={32} className="text-[#10b981]" />
                  </div>
                  {inquiryOption === 'inbox' ? (
                    <>
                      <h4 className="text-lg font-semibold text-white mb-2">Inquiry Submitted Successfully!</h4>
                      <p className="text-sm text-slate-400 max-w-[340px] leading-relaxed">
                        Thank you. Your message has been received in our database. Our sales representative will contact you shortly.
                      </p>
                    </>
                  ) : (
                    <>
                      <h4 className="text-lg font-semibold text-white mb-2">Redirecting to WhatsApp...</h4>
                      <p className="text-sm text-slate-400 max-w-[340px] leading-relaxed">
                        Opening a direct chat link with the WhatsApp number listed in our site information.
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <form onSubmit={handleInquireSubmit} className="flex flex-col gap-4">
                  {inquiryOption === 'inbox' ? (
                    <>
                      <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input
                          type="text"
                          required
                          placeholder="Enter your name"
                          value={inquiryForm.name}
                          onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                          className="form-control"
                        />
                      </div>

                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Email Address</label>
                          <input
                            type="email"
                            required
                            placeholder="your@email.com"
                            value={inquiryForm.email}
                            onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                            className="form-control"
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Phone Number</label>
                          <input
                            type="tel"
                            required
                            placeholder="+1 (555) 000-0000"
                            value={inquiryForm.phone}
                            onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                            className="form-control"
                          />
                          <div className="flex items-center gap-2 mt-2">
                            <input
                              type="checkbox"
                              id="hasWhatsApp"
                              checked={hasWhatsApp}
                              onChange={(e) => {
                                setHasWhatsApp(e.target.checked);
                                setSubmitError('');
                              }}
                              className="w-4 h-4 rounded border-white/10 bg-[#0f172a]/60 text-[#10b981] focus:ring-0 focus:ring-offset-0 cursor-pointer accent-[#10b981]"
                            />
                            <label htmlFor="hasWhatsApp" className="text-xs text-slate-400 select-none cursor-pointer">
                              This number is registered on WhatsApp
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Inquiry Message</label>
                        <textarea
                          rows={3}
                          placeholder="I would like to schedule a private tour or request further details..."
                          value={inquiryForm.note}
                          onChange={(e) => setInquiryForm({ ...inquiryForm, note: e.target.value })}
                          className="form-control resize-none"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="form-group">
                      <label className="form-label">Message</label>
                      <textarea
                        rows={4}
                        required
                        placeholder="Enter your message to send via WhatsApp..."
                        value={inquiryForm.note}
                        onChange={(e) => setInquiryForm({ ...inquiryForm, note: e.target.value })}
                        className="form-control resize-none"
                      />
                    </div>
                  )}

                  {submitError && (
                    <p className="text-[#ef4444] text-xs font-semibold text-center mb-1">{submitError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-3 w-full btn btn-primary flex items-center justify-center gap-2 mb-2"
                  >
                    <Send size={16} />
                    <span>
                      {isSubmitting
                        ? 'Sending...'
                        : inquiryOption === 'inbox'
                          ? 'Submit Inquiry Message'
                          : 'Open WhatsApp Chat'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
};

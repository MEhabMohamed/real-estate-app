import React from 'react';
import { Bed, Bath, Ruler, MapPin, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import type { PropertyUnit } from '../types/realEstateTypes';

interface UnitCardProps {
  unit: PropertyUnit;
  isAdminView?: boolean;
  onDelete?: (id: string) => void;
  onInquire?: (unit: PropertyUnit) => void;
}

export const UnitCard: React.FC<UnitCardProps> = ({
  unit,
  isAdminView = false,
  onDelete,
  onInquire
}) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0
    }).format(price);
  };

  const isSold = unit.status === 'sold';

  return (
    <div className="rounded-[20px] overflow-hidden flex flex-col h-full border border-white/8 glass-panel animate-fade-in group hover:border-[#10b981]/30 transition-all duration-300">
      <div className="relative h-[240px] overflow-hidden">
        <img src={unit.imageUrl} alt={unit.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e17]/60 to-transparent pointer-events-none" />
        
        {/* Status Badge */}
        <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-full text-white text-[11px] font-bold tracking-wider shadow-lg ${
          isSold ? 'bg-red-500/90 shadow-red-500/30' : 'bg-emerald-500/90 shadow-emerald-500/30'
        }`}>
          {isSold ? (
            <div className="flex items-center gap-1">
              <AlertCircle size={14} />
              <span>SOLD</span>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <CheckCircle2 size={14} />
              <span>AVAILABLE</span>
            </div>
          )}
        </div>

        {/* Type Badge */}
        <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-[#0a0e17]/85 border border-white/10 text-slate-400 text-[11px] font-semibold tracking-wider">
          {unit.type.toUpperCase()}
        </div>
      </div>

      <div className="p-6 flex flex-col flex-grow">
        <div className="mb-2">
          <span className="text-2xl font-bold text-[#10b981]">{formatPrice(unit.price)}</span>
        </div>
        
        <h3 className="text-xl text-white mb-2 font-semibold leading-tight">{unit.title}</h3>
        
        <div className="flex items-center gap-1.5 mb-4">
          <MapPin size={16} className="text-slate-500" />
          <span className="text-sm text-slate-400">{unit.location}</span>
        </div>

        <p className="text-sm text-slate-500 leading-normal mb-5 flex-grow line-clamp-3">{unit.description}</p>

        {/* Specs Row */}
        <div className="flex justify-between pt-4 border-t border-white/5 mb-5">
          <div className="flex items-center gap-1.5">
            <Bed size={16} className="text-[#10b981]" />
            <span className="text-[13px] text-slate-400 font-medium">{unit.bedrooms} Beds</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath size={16} className="text-[#10b981]" />
            <span className="text-[13px] text-slate-400 font-medium">{unit.bathrooms} Baths</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Ruler size={16} className="text-[#10b981]" />
            <span className="text-[13px] text-slate-400 font-medium">{unit.areaSqMt.toLocaleString()} SqMt</span>
          </div>
        </div>

        {/* Action Button */}
        {isAdminView ? (
          onDelete && (
            <button
              onClick={() => onDelete(unit.id)}
              className="w-full py-3 text-sm flex items-center justify-center gap-2 btn btn-danger"
            >
              <Trash2 size={16} />
              <span>Delete Unit</span>
            </button>
          )
        ) : (
          onInquire && (
            <button
              onClick={() => onInquire(unit)}
              className="w-full py-3 text-sm btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSold}
            >
              {isSold ? 'Listing Sold' : 'Inquire Property'}
            </button>
          )
        )}
      </div>
    </div>
  );
};

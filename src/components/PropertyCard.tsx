import React, { useState } from 'react';
import { Property } from '../types';
import { Heart, ChevronLeft, ChevronRight, Bed, Bath, Move } from 'lucide-react';

interface PropertyCardProps {
  key?: string;
  property: Property;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onViewDetails: (property: Property) => void;
}

export default function PropertyCard({ property, isFavorite, onToggleFavorite, onViewDetails }: PropertyCardProps) {
  const [currentImgIndex, setCurrentImgIndex] = useState(0);

  const formatPrice = (price: number, status: string) => {
    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(price);
    return status === 'rent' ? `${formatted}/mo` : formatted;
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImgIndex((prev) => (prev + 1) % property.images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImgIndex((prev) => (prev - 1 + property.images.length) % property.images.length);
  };

  return (
    <article 
      id={`property-card-${property.id}`}
      className="group bg-white/40 backdrop-blur-md rounded-3xl overflow-hidden border border-white/50 shadow-xs/50 hover:bg-white/60 hover:shadow-xl hover:scale-[1.01] hover:border-white/70 transition-all duration-300 flex flex-col cursor-pointer"
      onClick={() => onViewDetails(property)}
    >
      {/* Dynamic Image Carriage Slider */}
      <div className="relative aspect-4/3 overflow-hidden bg-stone-100">
        <img
          src={property.images[currentImgIndex]}
          alt={property.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
        />

        {/* Overlay Badges */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between pointer-events-none">
          <span className="bg-stone-950/85 backdrop-blur-md text-white text-[10px] font-sans font-bold tracking-wider uppercase px-3 py-1.5 rounded-full pointer-events-auto">
            {property.type === 'villa' ? 'Estates Villa' : property.type}
          </span>
          <button
            id={`fav-btn-${property.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(property.id);
            }}
            className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-300 pointer-events-auto ${
              isFavorite 
                ? 'bg-amber-600/90 text-white hover:bg-amber-700' 
                : 'bg-white/80 text-stone-800 hover:bg-white hover:scale-105'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Interactive Slide Controls (Visible on Card Hover) */}
        {property.images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/75 backdrop-blur-xs text-stone-900 border border-stone-200/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-white"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/75 backdrop-blur-xs text-stone-900 border border-stone-200/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-white"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Indicator dots */}
        <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-1.5 pointer-events-none">
          {property.images.map((_, idx) => (
            <span
              key={idx}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                idx === currentImgIndex ? 'bg-white w-3' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Card Content Sheet */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Prices & Status Badge */}
          <div className="flex items-baseline justify-between gap-2 mb-2">
            <h3 className="text-xl font-display font-semibold tracking-tight text-stone-900">
              {formatPrice(property.price, property.status)}
            </h3>
            <span className={`text-[9px] uppercase tracking-widest font-bold px-2.5 py-1 rounded ${
              property.status === 'buy' ? 'bg-stone-950 text-white' : 'bg-stone-100 text-stone-800 border border-stone-200'
            }`}>
              For {property.status === 'buy' ? 'Sale' : 'Rent'}
            </span>
          </div>

          <h4 className="font-display font-medium text-base text-stone-800 mb-1 group-hover:text-stone-950 line-clamp-1">
            {property.title}
          </h4>
          <p className="text-stone-500 text-xs mb-4 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />
            {property.address}
          </p>
        </div>

        {/* Home Specs Metrics */}
        <div className="pt-4 border-t border-stone-100 flex items-center justify-between text-stone-600">
          <div className="flex items-center gap-1.5">
            <Bed className="w-4 h-4 text-stone-500" />
            <span className="text-xs font-semibold whitespace-nowrap">
              {property.bedrooms} Bed{property.bedrooms > 1 && 's'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="w-4 h-4 text-stone-500" />
            <span className="text-xs font-semibold whitespace-nowrap">
              {property.bathrooms} Bath{property.bathrooms > 1 && 's'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Move className="w-4 h-4 text-stone-500" />
            <span className="text-xs font-semibold whitespace-nowrap">
              {property.area.toLocaleString()} sqft
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

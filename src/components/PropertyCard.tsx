import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Property } from '../types';
import { useApp } from '../context/AppContext';
import { 
  Bed, 
  Bath, 
  Maximize, 
  Car, 
  Heart, 
  ChevronLeft, 
  ChevronRight, 
  MapPin, 
  ArrowRight 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PropertyCardProps {
  property: Property;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const { toggleSaveProperty, isSaved } = useApp();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [hovered, setHovered] = useState(false);

  const saved = isSaved(property.id);

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev + 1) % property.images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev - 1 + property.images.length) % property.images.length);
  };

  const formatPrice = (price: number, purpose: string) => {
    let formatted = '';
    if (price >= 10000000) {
      formatted = `₹${(price / 10000000).toFixed(2)} Cr`;
    } else if (price >= 100000) {
      formatted = `₹${(price / 100000).toFixed(2)} Lakh`;
    } else {
      formatted = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
      }).format(price);
    }
    return purpose === 'Rent' ? `${formatted}/mo` : formatted;
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.3 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950/60 shadow-sm transition-all hover:shadow-xl hover:shadow-amber-500/5 hover:-translate-y-1 h-full"
    >
      {/* Image Slider */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-900 shrink-0">
        <img
          src={property.images[currentImageIndex]}
          alt={property.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Carousel Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />

        {/* Image Controls (Visible on Hover / Always on Touch) */}
        {property.images.length > 1 && (
          <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button
              onClick={prevImage}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm hover:bg-black transition-all shadow-md cursor-pointer border border-zinc-800"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextImage}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm hover:bg-black transition-all shadow-md cursor-pointer border border-zinc-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-4 left-4 flex gap-2">
          <span className={`rounded-full px-3.5 py-1 text-2xs font-bold uppercase tracking-wider text-white shadow-sm ${
            property.purpose === 'Buy' 
              ? 'bg-amber-500 text-black font-extrabold' 
              : 'bg-emerald-600 text-white'
          }`}>
            For {property.purpose === 'Buy' ? 'Sale' : 'Rent'}
          </span>
          <span className="rounded-full bg-black/60 px-3.5 py-1 text-2xs font-bold uppercase tracking-wider text-white backdrop-blur-sm shadow-sm border border-zinc-800/40">
            {property.type}
          </span>
        </div>

        {/* Favorite Save Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            toggleSaveProperty(property.id);
          }}
          className="absolute top-4 right-4 flex h-9.5 w-9.5 items-center justify-center rounded-full bg-black/70 text-zinc-300 hover:text-rose-500 backdrop-blur-sm transition-all shadow-md border border-zinc-800 active:scale-95 cursor-pointer z-10"
        >
          <Heart 
            className={`w-5 h-5 transition-transform duration-300 ${
              saved ? 'fill-rose-500 text-rose-500 scale-110' : 'text-zinc-300 hover:scale-105'
            }`} 
          />
        </button>

        {/* Image Slider Dots */}
        {property.images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            {property.images.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  currentImageIndex === i ? 'w-4 bg-white' : 'w-1.5 bg-white/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Property Details Grid (Glassmorphism inspired clean container) */}
      <div className="flex flex-1 flex-col p-5">
        
        {/* Price & Title */}
        <div className="mb-2">
          <span className="text-xl font-bold tracking-tight text-white font-display">
            {formatPrice(property.price, property.purpose)}
          </span>
          <h3 className="text-sm font-bold tracking-tight text-zinc-100 mt-1 line-clamp-1 hover:text-amber-500">
            <Link to={`/properties/${property.id}`}>{property.title}</Link>
          </h3>
        </div>

        {/* Location Address */}
        <div className="flex items-center gap-1 text-zinc-400 mb-3.5">
          <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="text-xs truncate">{property.address}, {property.city}</span>
        </div>

        {/* Short Description */}
        <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2 mb-4">
          {property.description}
        </p>

        {/* Key Amenities Indicators */}
        <div className="mt-auto pt-4 border-t border-zinc-900 grid grid-cols-4 gap-2 text-center text-zinc-400">
          <div className="flex flex-col items-center justify-center">
            <div className="flex items-center gap-1 text-zinc-200 font-semibold text-xs">
              <Bed className="w-3.5 h-3.5 text-zinc-500" />
              <span>{property.bedrooms || '-'}</span>
            </div>
            <span className="text-[10px] text-zinc-500 mt-0.5">Beds</span>
          </div>

          <div className="flex flex-col items-center justify-center">
            <div className="flex items-center gap-1 text-zinc-200 font-semibold text-xs">
              <Bath className="w-3.5 h-3.5 text-zinc-500" />
              <span>{property.bathrooms || '-'}</span>
            </div>
            <span className="text-[10px] text-zinc-500 mt-0.5">Baths</span>
          </div>

          <div className="flex flex-col items-center justify-center">
            <div className="flex items-center gap-1 text-zinc-200 font-semibold text-xs">
              <Maximize className="w-3.5 h-3.5 text-zinc-500" />
              <span>{property.area}</span>
            </div>
            <span className="text-[10px] text-zinc-500 mt-0.5">Sq.Ft</span>
          </div>

          <div className="flex flex-col items-center justify-center">
            <div className="flex items-center justify-center text-zinc-200 font-semibold text-xs">
              <Car className="w-3.5 h-3.5 text-zinc-500 mr-1" />
              <span>{property.parking ? 'Yes' : 'No'}</span>
            </div>
            <span className="text-[10px] text-zinc-500 mt-0.5">Parking</span>
          </div>
        </div>

        {/* Actions Button */}
        <div className="mt-5">
          <Link
            to={`/properties/${property.id}`}
            className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-zinc-900/60 hover:bg-amber-500 border border-zinc-800 hover:border-transparent px-4 py-2.5 text-xs font-bold text-zinc-300 hover:text-black transition-all shadow-sm active:scale-[0.99] group/btn cursor-pointer"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5" />
          </Link>
        </div>

      </div>
    </motion.div>
  );
};

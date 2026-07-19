import React, { useState, useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PropertyCard } from '../components/PropertyCard';
import { SkeletonCard } from '../components/SkeletonCard';
import { PropertyType, ListingType, FurnishingStatus } from '../types';
import { 
  SlidersHorizontal, 
  MapPin, 
  X, 
  RefreshCcw, 
  Home as HomeIcon, 
  Coins, 
  ArrowUpDown, 
  Check, 
  Layers 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Properties: React.FC = () => {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { properties } = useApp();

  // Loading state simulation for smooth skeleton UX
  const [loading, setLoading] = useState(false);

  // Determine initial purpose based on path or search query
  const defaultPurpose: ListingType = location.pathname.includes('/rent') ? 'Rent' : 'Buy';

  // Core Filter States
  const [purpose, setPurpose] = useState<ListingType>(defaultPurpose);
  const [type, setType] = useState<string>('all');
  const [city, setCity] = useState<string>('all');
  const [state, setState] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<number>(150000000);
  const [bedrooms, setBedrooms] = useState<string>('all');
  const [bathrooms, setBathrooms] = useState<string>('all');
  const [furnished, setFurnished] = useState<string>('all');
  const [parking, setParking] = useState<boolean | 'all'>('all');
  const [minArea, setMinArea] = useState<number>(0);
  const [maxArea, setMaxArea] = useState<number>(15000);
  const [sortBy, setSortBy] = useState<string>('newest');

  // Sync state with URL Search Parameters (e.g., from Hero Search)
  useEffect(() => {
    // Determine path base
    const currentPathPurpose: ListingType = location.pathname.includes('/rent') ? 'Rent' : 'Buy';
    setPurpose(currentPathPurpose);

    const typeParam = searchParams.get('type');
    const cityParam = searchParams.get('city');
    const budgetParam = searchParams.get('budget');

    if (typeParam) setType(typeParam);
    if (cityParam) setCity(cityParam);
    if (budgetParam) {
      setMaxPrice(Number(budgetParam));
    } else {
      setMaxPrice(currentPathPurpose === 'Rent' ? 500000 : 150000000);
    }

    // Simulated short loading on mount or path change
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, [location.pathname, searchParams]);

  // Handle active filter trigger (Simulates real-time load)
  const triggerLoading = () => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 400);
  };

  const handleResetFilters = () => {
    setType('all');
    setCity('all');
    setState('all');
    setMaxPrice(purpose === 'Rent' ? 500000 : 150000000);
    setBedrooms('all');
    setBathrooms('all');
    setFurnished('all');
    setParking('all');
    setMinArea(0);
    setMaxArea(15000);
    setSortBy('newest');
    setSearchParams({});
    triggerLoading();
  };

  // Filter and Sort properties
  const filteredProperties = properties
    .filter((p) => {
      // 1. Purpose Buy/Rent
      if (p.purpose !== purpose) return false;
      
      // 2. Property Type
      if (type !== 'all' && p.type !== type) return false;
      
      // 3. City
      if (city !== 'all' && p.city.toLowerCase() !== city.toLowerCase()) return false;
      
      // 4. State
      if (state !== 'all' && p.state.toLowerCase() !== state.toLowerCase()) return false;
      
      // 5. Max Price
      if (p.price > maxPrice) return false;
      
      // 6. Bedrooms
      if (bedrooms !== 'all') {
        if (bedrooms === '4+') {
          if (p.bedrooms < 4) return false;
        } else {
          if (p.bedrooms !== parseInt(bedrooms)) return false;
        }
      }

      // 7. Bathrooms
      if (bathrooms !== 'all') {
        if (bathrooms === '3+') {
          if (p.bathrooms < 3) return false;
        } else {
          if (Math.floor(p.bathrooms) !== parseInt(bathrooms)) return false;
        }
      }

      // 8. Furnished status
      if (furnished !== 'all' && p.furnished !== furnished) return false;

      // 9. Parking
      if (parking !== 'all') {
        if (parking === true && !p.parking) return false;
        if (parking === false && p.parking) return false;
      }

      // 10. Area Range
      if (p.area < minArea || p.area > maxArea) return false;

      return true;
    })
    .sort((a, b) => {
      // Sorting functions
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'area-desc') return b.area - a.area;
      // Default: Newest listings
      return new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime();
    });

  const activeFilterTags = [];
  if (type !== 'all') activeFilterTags.push({ label: `Type: ${type}`, clear: () => { setType('all'); triggerLoading(); } });
  if (city !== 'all') activeFilterTags.push({ label: `City: ${city}`, clear: () => { setCity('all'); triggerLoading(); } });
  if (bedrooms !== 'all') activeFilterTags.push({ label: `Beds: ${bedrooms}`, clear: () => { setBedrooms('all'); triggerLoading(); } });
  if (bathrooms !== 'all') activeFilterTags.push({ label: `Baths: ${bathrooms}`, clear: () => { setBathrooms('all'); triggerLoading(); } });
  if (furnished !== 'all') activeFilterTags.push({ label: furnished, clear: () => { setFurnished('all'); triggerLoading(); } });
  if (parking !== 'all') activeFilterTags.push({ label: parking ? 'Has Parking' : 'No Parking', clear: () => { setParking('all'); triggerLoading(); } });
  if (maxPrice < (purpose === 'Rent' ? 500000 : 150000000)) {
    let priceLabel = '';
    if (maxPrice >= 10000000) {
      priceLabel = `₹${(maxPrice / 10000000).toFixed(1)} Cr`;
    } else if (maxPrice >= 100000) {
      priceLabel = `₹${(maxPrice / 100000).toFixed(1)} Lakh`;
    } else {
      priceLabel = `₹${maxPrice.toLocaleString('en-IN')}`;
    }
    activeFilterTags.push({
      label: `Max Price: ${priceLabel}`,
      clear: () => { setMaxPrice(purpose === 'Rent' ? 500000 : 150000000); triggerLoading(); }
    });
  }

  return (
    <div className="bg-[#050505] text-zinc-100 min-h-screen py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-8 border-b border-zinc-900 gap-4">
          <div>
            <span className="text-2xs font-extrabold uppercase text-amber-500 tracking-widest">REAL ESTATE HUB</span>
            <h1 className="text-2xl font-black text-white tracking-tight sm:text-3xl mt-1 font-display uppercase">
              Premium Properties For {purpose === 'Buy' ? 'Sale' : 'Rent'}
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Explore {filteredProperties.length} verified listings tailored to your preferences.
            </p>
          </div>

          {/* Quick sorting controls */}
          <div className="flex items-center gap-3.5 shrink-0 self-end md:self-auto">
            <span className="text-xs text-zinc-400 font-medium flex items-center gap-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-500" />
              Sort by:
            </span>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                triggerLoading();
              }}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option className="bg-zinc-950 text-zinc-300" value="newest">Newest Listings</option>
              <option className="bg-zinc-950 text-zinc-300" value="price-asc">Price (Low to High)</option>
              <option className="bg-zinc-950 text-zinc-300" value="price-desc">Price (High to Low)</option>
              <option className="bg-zinc-950 text-zinc-300" value="area-desc">Area (Largest Sq.Ft)</option>
            </select>
          </div>
        </div>

        {/* Outer Bento layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          
          {/* LEFT SIDE: ADVANCED FILTER PANEL */}
          <aside className="lg:col-span-1 bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm space-y-6 lg:sticky lg:top-24 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-900">
              <span className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2 font-display">
                <SlidersHorizontal className="w-4 h-4 text-amber-500" />
                Advanced Filters
              </span>
              <button
                onClick={handleResetFilters}
                className="text-[10px] text-zinc-500 hover:text-amber-500 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RefreshCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            <div className="space-y-4 text-left">
              
              {/* Type selector */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Property Type</label>
                <select
                  value={type}
                  onChange={(e) => { setType(e.target.value); triggerLoading(); }}
                  className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                >
                  <option className="bg-zinc-950 text-zinc-300" value="all">Any Type</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Apartment">Apartment</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Villa">Villa</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Independent House">Independent House</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Commercial">Commercial</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Plot">Plot</option>
                </select>
              </div>

              {/* City selector */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">City Location</label>
                <select
                  value={city}
                  onChange={(e) => { setCity(e.target.value); triggerLoading(); }}
                  className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                >
                  <option className="bg-zinc-950 text-zinc-300" value="all">Any City</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Mumbai">Mumbai</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Bengaluru">Bengaluru</option>
                  <option className="bg-zinc-950 text-zinc-300" value="New Delhi">New Delhi</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Lonavala">Lonavala</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Hyderabad">Hyderabad</option>
                </select>
              </div>

              {/* Budget slider/select */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  <span>Max Budget</span>
                  <span className="text-amber-500 normal-case font-bold text-xs">
                    {maxPrice >= (purpose === 'Rent' ? 500000 : 150000000) ? 'No Max' : (
                      maxPrice >= 10000000 ? `₹${(maxPrice / 10000000).toFixed(1)} Cr` : (
                        maxPrice >= 100000 ? `₹${(maxPrice / 100000).toFixed(1)} Lakh` : `₹${maxPrice.toLocaleString('en-IN')}`
                      )
                    )}
                  </span>
                </div>
                <input
                  type="range"
                  min={purpose === 'Rent' ? 10000 : 1000000}
                  max={purpose === 'Rent' ? 500000 : 150000000}
                  step={purpose === 'Rent' ? 5000 : 1000000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                  onMouseUp={triggerLoading}
                  onTouchEnd={triggerLoading}
                  className="w-full accent-amber-500 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Bedrooms Grid select */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Bedrooms</label>
                <div className="grid grid-cols-5 gap-1">
                  {['all', '1', '2', '3', '4+'].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => { setBedrooms(num); triggerLoading(); }}
                      className={`text-2xs font-bold py-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                        bedrooms === num 
                          ? 'bg-amber-500 border-transparent text-black font-extrabold shadow-sm shadow-amber-500/20' 
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-white'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bathrooms Grid select */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Bathrooms</label>
                <div className="grid grid-cols-4 gap-1">
                  {['all', '1', '2', '3+'].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => { setBathrooms(num); triggerLoading(); }}
                      className={`text-2xs font-bold py-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                        bathrooms === num 
                          ? 'bg-amber-500 border-transparent text-black font-extrabold shadow-sm shadow-amber-500/20' 
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-white'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              {/* Furnishing Status */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Furnishing</label>
                <select
                  value={furnished}
                  onChange={(e) => { setFurnished(e.target.value); triggerLoading(); }}
                  className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                >
                  <option className="bg-zinc-950 text-zinc-300" value="all">Any Status</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Furnished">Furnished</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Semi-Furnished">Semi-Furnished</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Unfurnished">Unfurnished</option>
                </select>
              </div>

              {/* Parking filter */}
              <div className="pt-2 border-t border-zinc-900 flex items-center justify-between">
                <label htmlFor="parking-toggle" className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 cursor-pointer">
                  Require Private Parking
                </label>
                <button
                  type="button"
                  id="parking-toggle"
                  onClick={() => {
                    setParking(prev => prev === 'all' ? true : prev === true ? false : 'all');
                    triggerLoading();
                  }}
                  className={`w-10 h-6 flex items-center rounded-full p-1 transition-all duration-300 cursor-pointer ${
                    parking === 'all' ? 'bg-zinc-800' : parking === true ? 'bg-amber-500' : 'bg-rose-500'
                  }`}
                >
                  <div 
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-all duration-300 ${
                      parking === 'all' ? 'translate-x-0' : parking === true ? 'translate-x-4' : 'translate-x-0'
                    }`} 
                  />
                </button>
              </div>
              <div className="text-[9px] text-zinc-500 italic">
                Status: {parking === 'all' ? 'Ignore' : parking === true ? 'Must have parking' : 'No parking'}
              </div>

              {/* Area size fields */}
              <div className="space-y-2 pt-2 border-t border-zinc-900">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Area Size (Sq.Ft)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min sq.ft"
                    value={minArea || ''}
                    onChange={(e) => { setMinArea(Math.max(0, parseInt(e.target.value) || 0)); }}
                    onBlur={triggerLoading}
                    className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-3 py-2 text-xs font-semibold text-zinc-250 focus:outline-none focus:border-amber-500"
                  />
                  <input
                    type="number"
                    placeholder="Max sq.ft"
                    value={maxArea || ''}
                    onChange={(e) => { setMaxArea(Math.max(0, parseInt(e.target.value) || 15000)); }}
                    onBlur={triggerLoading}
                    className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-3 py-2 text-xs font-semibold text-zinc-250 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

            </div>
          </aside>

          {/* RIGHT SIDE: PROPERTY LISTING & RESULTS PANEL */}
          <main className="lg:col-span-3 space-y-6">
            
            {/* Active filters display tags */}
            {activeFilterTags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 p-4 bg-zinc-950/40 border border-zinc-850 rounded-2xl">
                <span className="text-[10px] font-bold uppercase text-zinc-500">Active:</span>
                {activeFilterTags.map((tag, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 text-2xs font-semibold text-amber-500 hover:bg-amber-500/20 transition-colors"
                  >
                    {tag.label}
                    <button onClick={tag.clear} className="text-amber-500 hover:text-amber-400 cursor-pointer">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <button
                  onClick={handleResetFilters}
                  className="text-[10px] font-bold text-zinc-400 hover:text-zinc-200 underline ml-auto cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Properties Grid wrapper */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : filteredProperties.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 px-4 bg-zinc-950/40 border border-zinc-850 rounded-3xl text-center"
              >
                <div className="p-4 bg-zinc-900 text-zinc-500 rounded-full mb-4">
                  <X className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-bold text-white tracking-tight">No properties found</h3>
                <p className="text-xs text-zinc-400 mt-1.5 max-w-sm mx-auto leading-relaxed">
                  We couldn't find any listings matching your search coordinates. Try relaxing your budget constraints, parking requirements, or beds criteria.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 px-6 py-2.5 text-xs font-bold text-black shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  <RefreshCcw className="w-3.5 h-3.5" />
                  <span>Reset All Filters</span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                <AnimatePresence mode="popLayout">
                  {filteredProperties.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}

          </main>

        </div>

      </div>
    </div>
  );
};

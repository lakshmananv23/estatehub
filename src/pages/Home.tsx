import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PropertyCard } from '../components/PropertyCard';
import { initialTestimonials } from '../data/propertiesData';
import { 
  Search, 
  MapPin, 
  Home as HomeIcon, 
  Coins, 
  TrendingUp, 
  ShieldCheck, 
  Users, 
  Award, 
  ArrowRight, 
  ChevronRight,
  Sparkles,
  Layers,
  CheckCircle2,
  Building
} from 'lucide-react';
import { motion } from 'motion/react';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { properties, addNotification } = useApp();

  // Search parameters in Hero
  const [purpose, setPurpose] = useState<'Buy' | 'Rent'>('Buy');
  const [type, setType] = useState<string>('all');
  const [city, setCity] = useState<string>('all');
  const [budget, setBudget] = useState<string>('all');

  const [newsEmail, setNewsEmail] = useState('');

  const featuredProperties = properties.filter(p => p.featured).slice(0, 3);
  const latestProperties = properties.filter(p => p.latest).slice(0, 3);

  // Hardcoded popular cities
  const popularCities = [
    { name: 'Mumbai', count: '4 Coastal Estates', img: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=400&q=80' },
    { name: 'Bengaluru', count: '12 Tech Hub Villas', img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=400&q=80' },
    { name: 'New Delhi', count: '8 Heritage Townhouses', img: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=400&q=80' },
    { name: 'Lonavala', count: '6 Hill Estates', img: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80' }
  ];

  // Hardcoded categories
  const categories = [
    { name: 'Apartment', icon: <Building className="w-5 h-5 text-amber-500" />, desc: 'Modern high-rises' },
    { name: 'Villa', icon: <Sparkles className="w-5 h-5 text-amber-500" />, desc: 'Elite private estates' },
    { name: 'Independent House', icon: <HomeIcon className="w-5 h-5 text-amber-500" />, desc: 'Spacious family homes' },
    { name: 'Commercial', icon: <Layers className="w-5 h-5 text-amber-500" />, desc: 'Productive offices' },
    { name: 'Plot', icon: <MapPin className="w-5 h-5 text-amber-500" />, desc: 'Ready-to-build land' }
  ];

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const route = purpose === 'Buy' ? '/buy' : '/rent';
    const params = new URLSearchParams();
    if (type !== 'all') params.append('type', type);
    if (city !== 'all') params.append('city', city);
    if (budget !== 'all') params.append('budget', budget);
    
    navigate(`${route}?${params.toString()}`);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsEmail) return;
    addNotification(
      'Joined Newsletter!',
      `You have successfully joined the EstateHub VIP newsletter. We'll send you listings at ${newsEmail}.`,
      'success'
    );
    setNewsEmail('');
  };

  return (
    <div className="flex flex-col bg-[#050505] text-zinc-100 overflow-x-hidden">
      
      {/* 1. HERO SECTION WITH SEARCH BAR */}
      <section className="relative min-h-[85vh] flex items-center justify-center bg-[#050505] px-4 sm:px-6 lg:px-8 py-20 overflow-hidden">
        {/* Abstract Background Artwork */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1920&q=80"
            alt="EstateHub Hero Background"
            className="w-full h-full object-cover opacity-15 filter brightness-[0.35] contrast-125 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/95 to-transparent" />
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
          <div className="bottom-10 right-1/4 w-96 h-96 bg-amber-600/5 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 w-full max-w-5xl text-center space-y-10">
          
          {/* Taglines */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-4 py-1.5 text-xs font-bold text-amber-500 border border-amber-500/20 backdrop-blur-sm mx-auto"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>THE ULTIMATE REAL ESTATE EXPERIENCE</span>
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-none font-display uppercase"
            >
              Discover Your Sovereign <br />
              <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent">
                Living Spaces
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mx-auto max-w-2xl text-xs sm:text-sm text-zinc-400 leading-relaxed font-medium"
            >
              Over 10,000 premium luxury properties curated across America's most prestigious avenues, apartments, and plots. Handcrafted by master developers.
            </motion.p>
          </div>

          {/* Search Box Engine (Tabs & Forms) */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="w-full max-w-4xl mx-auto rounded-3xl border border-zinc-800 bg-zinc-950/70 p-4 backdrop-blur-md shadow-2xl"
          >
            {/* Purpose Selector Tabs */}
            <div className="flex gap-2 mb-4 justify-start">
              <button
                type="button"
                onClick={() => setPurpose('Buy')}
                className={`rounded-xl px-5 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                  purpose === 'Buy'
                    ? 'bg-amber-500 text-black shadow-md'
                    : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                Buy Properties
              </button>
              <button
                type="button"
                onClick={() => setPurpose('Rent')}
                className={`rounded-xl px-5 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                  purpose === 'Rent'
                    ? 'bg-amber-500 text-black shadow-md'
                    : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                Rent Properties
              </button>
            </div>

            {/* Main Form Fields */}
            <form onSubmit={handleHeroSearch} className="grid grid-cols-1 md:grid-cols-4 gap-3">
              
              {/* Type */}
              <div className="flex flex-col rounded-2xl bg-zinc-900/60 border border-zinc-800 px-4 py-2 text-left hover:bg-zinc-800/80 transition-colors">
                <label className="text-[10px] uppercase font-bold tracking-wider text-amber-500 flex items-center gap-1.5 mb-1">
                  <HomeIcon className="w-3.5 h-3.5" />
                  <span>Property Type</span>
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="bg-transparent text-white text-xs font-semibold focus:outline-none w-full cursor-pointer"
                >
                  <option className="bg-zinc-950 text-zinc-300" value="all">Any Type</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Apartment">Apartment</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Villa">Villa</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Independent House">Independent House</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Commercial">Commercial</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Plot">Plot</option>
                </select>
              </div>

              {/* City */}
              <div className="flex flex-col rounded-2xl bg-zinc-900/60 border border-zinc-800 px-4 py-2 text-left hover:bg-zinc-800/80 transition-colors">
                <label className="text-[10px] uppercase font-bold tracking-wider text-amber-500 flex items-center gap-1.5 mb-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Popular City</span>
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="bg-transparent text-white text-xs font-semibold focus:outline-none w-full cursor-pointer"
                >
                  <option className="bg-zinc-950 text-zinc-300" value="all">Any City</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Mumbai">Mumbai</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Bengaluru">Bengaluru</option>
                  <option className="bg-zinc-950 text-zinc-300" value="New Delhi">New Delhi</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Lonavala">Lonavala</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Hyderabad">Hyderabad</option>
                </select>
              </div>

              {/* Budget */}
              <div className="flex flex-col rounded-2xl bg-zinc-900/60 border border-zinc-800 px-4 py-2 text-left hover:bg-zinc-800/80 transition-colors">
                <label className="text-[10px] uppercase font-bold tracking-wider text-amber-500 flex items-center gap-1.5 mb-1">
                  <Coins className="w-3.5 h-3.5" />
                  <span>Max Budget</span>
                </label>
                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="bg-transparent text-white text-xs font-semibold focus:outline-none w-full cursor-pointer"
                >
                  <option className="bg-zinc-950 text-zinc-300" value="all">No Max</option>
                  <option className="bg-zinc-950 text-zinc-300" value="100000">₹1 Lakh Max</option>
                  <option className="bg-zinc-950 text-zinc-300" value="5000000">₹50 Lakh Max</option>
                  <option className="bg-zinc-950 text-zinc-300" value="10000000">₹1 Crore Max</option>
                  <option className="bg-zinc-950 text-zinc-300" value="50000000">₹5 Crore Max</option>
                  <option className="bg-zinc-950 text-zinc-300" value="150000000">₹15 Crore Max</option>
                </select>
              </div>

              {/* Search Button */}
              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-sm py-4 transition-all shadow-lg shadow-amber-500/20 active:scale-95 cursor-pointer hover:shadow-xl hover:scale-[1.01]"
              >
                <Search className="w-4 h-4" />
                <span>Search Properties</span>
              </button>

            </form>
          </motion.div>

        </div>
      </section>

      {/* 2. PROPERTY CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-2xs font-extrabold uppercase text-amber-500 tracking-wider">PRESETS EXPLORER</span>
          <h2 className="text-2xl font-black text-white tracking-tight sm:text-3xl font-display uppercase">Search By Categories</h2>
          <p className="text-xs text-zinc-400 leading-relaxed">Filter active luxury listings instantly by property class descriptors.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {categories.map((cat, index) => (
            <Link
              key={index}
              to={`/buy?type=${cat.name}`}
              className="flex flex-col items-center justify-center p-6 bg-zinc-950/40 border border-zinc-850 rounded-3xl text-center hover:shadow-xl hover:shadow-amber-500/5 hover:border-amber-500/30 transition-all group cursor-pointer"
            >
              <div className="p-3 bg-zinc-900 group-hover:bg-amber-500/15 group-hover:text-amber-500 rounded-2xl mb-4 transition-colors text-zinc-300">
                {cat.icon}
              </div>
              <h3 className="text-xs font-bold text-zinc-100 uppercase tracking-tight">{cat.name}</h3>
              <p className="text-[10px] text-zinc-500 mt-1">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. FEATURED PROPERTIES */}
      <section className="bg-[#0a0a0c]/40 py-16 border-y border-zinc-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10 gap-4">
            <div className="space-y-2">
              <span className="text-2xs font-extrabold uppercase text-amber-500 tracking-wider">PREMIUM SELECTION</span>
              <h2 className="text-2xl font-black text-white tracking-tight sm:text-3xl font-display uppercase">Our Featured Properties</h2>
              <p className="text-xs text-zinc-400">Handpicked masterpieces offering unparalleled layouts, design, and locations.</p>
            </div>
            <Link 
              to="/buy" 
              className="flex items-center gap-1.5 text-xs font-bold text-amber-500 hover:text-amber-400 transition-colors cursor-pointer group"
            >
              <span>Explore All Sales</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredProperties.map(property => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. COMPANY STATISTICS */}
      <section className="bg-[#08080a] text-zinc-100 py-16 relative overflow-hidden border-y border-zinc-900">
        <div className="absolute inset-0 bg-amber-500/5 blur-3xl rounded-full translate-y-1/2 animate-pulse" />
        
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            
            <div className="space-y-2">
              <div className="inline-flex p-2.5 bg-zinc-900/60 border border-zinc-850 rounded-2xl mb-1 text-amber-500">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white font-display">₹35,000 Cr+</h3>
              <p className="text-2xs font-bold uppercase text-zinc-500 tracking-wider">Properties Sold</p>
            </div>

            <div className="space-y-2">
              <div className="inline-flex p-2.5 bg-zinc-900/60 border border-zinc-850 rounded-2xl mb-1 text-amber-400">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white font-display">12,000+</h3>
              <p className="text-2xs font-bold uppercase text-zinc-500 tracking-wider">Happy Families</p>
            </div>

            <div className="space-y-2">
              <div className="inline-flex p-2.5 bg-zinc-900/60 border border-zinc-850 rounded-2xl mb-1 text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white font-display">99.8%</h3>
              <p className="text-2xs font-bold uppercase text-zinc-500 tracking-wider">Success Rate</p>
            </div>

            <div className="space-y-2">
              <div className="inline-flex p-2.5 bg-zinc-900/60 border border-zinc-850 rounded-2xl mb-1 text-rose-400">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white font-display">25+</h3>
              <p className="text-2xs font-bold uppercase text-zinc-500 tracking-wider">Industry Awards</p>
            </div>

          </div>
        </div>
      </section>

      {/* 5. POPULAR CITIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-2xs font-extrabold uppercase text-amber-500 tracking-wider">LOCATIONS PREFERENCE</span>
          <h2 className="text-2xl font-black text-white tracking-tight sm:text-3xl font-display uppercase">Search By Popular Cities</h2>
          <p className="text-xs text-zinc-400">The highest performing, premium metropolitan avenues for living & commerce.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularCities.map((city, index) => (
            <Link
              key={index}
              to={`/buy?city=${city.name}`}
              className="relative group h-64 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer border border-zinc-900"
            >
              <img
                src={city.img}
                alt={city.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-black/30 to-transparent opacity-90" />
              <div className="absolute bottom-5 left-5 text-left">
                <h3 className="text-lg font-bold text-white tracking-tight font-display">{city.name}</h3>
                <p className="text-[11px] text-zinc-400 mt-0.5">{city.count}</p>
              </div>
              <div className="absolute top-5 right-5 h-8 w-8 rounded-full bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm border border-zinc-800">
                <ChevronRight className="w-4 h-4" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. LATEST PROPERTIES */}
      <section className="bg-[#0a0a0c]/40 py-16 border-y border-zinc-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10 gap-4">
            <div className="space-y-2">
              <span className="text-2xs font-extrabold uppercase text-amber-500 tracking-wider">FRESH LISTINGS</span>
              <h2 className="text-2xl font-black text-white tracking-tight sm:text-3xl font-display uppercase">Latest Market Debuts</h2>
              <p className="text-xs text-zinc-400">Unveiling our newest property agreements across prestigious locations.</p>
            </div>
            <Link 
              to="/rent" 
              className="flex items-center gap-1.5 text-xs font-bold text-amber-500 hover:text-amber-400 transition-colors cursor-pointer group"
            >
              <span>Explore All Rentals</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {latestProperties.map(property => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE US */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-2xs font-extrabold uppercase text-amber-500 tracking-wider">OUR DISTINCTIVE STANDARD</span>
          <h2 className="text-2xl font-black text-white tracking-tight sm:text-3xl font-display uppercase">Why Families Choose EstateHub</h2>
          <p className="text-xs text-zinc-400">Ensuring confidence, absolute security, and white-glove financial brokerage.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          
          <div className="p-8 bg-zinc-950/40 border border-zinc-850 rounded-3xl space-y-4 hover:shadow-xl hover:shadow-amber-500/5 transition-all">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-zinc-100 tracking-tight font-display">Full Financial Protections</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              We vet every property contract, zoning code, and structural survey. Rest easy knowing your transaction is fully protected and secured.
            </p>
          </div>

          <div className="p-8 bg-zinc-950/40 border border-zinc-850 rounded-3xl space-y-4 hover:shadow-xl hover:shadow-amber-500/5 transition-all">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-zinc-100 tracking-tight font-display">Luxury Off-Market Listings</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Gain exclusive VIP access to premium villas, design-stage penthouses, and rare plots not indexed on general aggregate websites.
            </p>
          </div>

          <div className="p-8 bg-zinc-950/40 border border-zinc-850 rounded-3xl space-y-4 hover:shadow-xl hover:shadow-amber-500/5 transition-all">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-zinc-100 tracking-tight font-display">24/7 Dedicated Concierge</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Our professional agents stand ready around the clock to organize visits, answer inquiries, and draft contracts at your convenience.
            </p>
          </div>

        </div>
      </section>

      {/* 8. CUSTOMER TESTIMONIALS */}
      <section className="bg-[#0a0a0c]/40 py-16 border-y border-zinc-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <span className="text-2xs font-extrabold uppercase text-amber-500 tracking-wider">CLIENTS VOICES</span>
            <h2 className="text-2xl font-black text-white tracking-tight sm:text-3xl font-display uppercase">What Our Partners Say</h2>
            <p className="text-xs text-zinc-400">Uncensored testimonials from homeowners and businesses built with EstateHub.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            {initialTestimonials.map(t => (
              <div 
                key={t.id}
                className="p-6 bg-zinc-950/40 border border-zinc-850 rounded-3xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Rating Stars */}
                  <div className="flex text-amber-400 gap-1 mb-4">
                    {[...Array(t.rating)].map((_, i) => (
                      <Sparkles key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed italic mb-6">
                    "{t.comment}"
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-zinc-900">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-zinc-100">{t.name}</h4>
                    <span className="text-[10px] text-zinc-500">{t.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 9. NEWSLETTER BANNER SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-tr from-zinc-950 via-zinc-900 to-zinc-950 px-6 py-12 sm:px-12 sm:py-16 text-center text-white shadow-2xl border border-zinc-850">
          
          {/* Subtle backgrounds */}
          <div className="absolute inset-0 bg-grid-white/[0.03] bg-[size:32px]" />
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-amber-500/5 rounded-full blur-2xl" />
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-amber-600/5 rounded-full blur-2xl" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <span className="text-[10px] uppercase font-extrabold tracking-widest text-amber-500">ESTATEHUB VIP MEMBERSHIP</span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight font-display uppercase">
              Get Notified of Private, VIP Off-Market Properties
            </h2>
            <p className="text-xs text-zinc-400 max-w-lg mx-auto leading-relaxed">
              Join 15,000+ investors receiving our weekly private list of properties, zoning permits, and interest rate insights. No spam, ever.
            </p>

            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto pt-2">
              <input
                type="email"
                required
                placeholder="Enter your professional email"
                value={newsEmail}
                onChange={(e) => setNewsEmail(e.target.value)}
                className="w-full rounded-2xl bg-zinc-900 border border-zinc-800 px-4 py-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
              />
              <button
                type="submit"
                className="rounded-2xl bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs px-6 py-3 transition-all active:scale-95 shadow-lg shadow-amber-500/10 shrink-0 cursor-pointer"
              >
                Subscribe VIP
              </button>
            </form>

            <div className="flex flex-wrap gap-4 justify-center text-[10px] text-zinc-500 pt-2">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-amber-500" /> Weekly Curated Reports</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-amber-500" /> No Promotional Spam</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-amber-500" /> Instant Unsubscribe Link</span>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
};

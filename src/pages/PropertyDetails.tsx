import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PropertyCard } from '../components/PropertyCard';
import { 
  Bed, 
  Bath, 
  Maximize, 
  Car, 
  MapPin, 
  Heart, 
  Share2, 
  Phone, 
  MessageSquare, 
  Calendar, 
  Sparkles, 
  Compass, 
  CheckCircle, 
  ArrowLeft,
  X,
  Mail,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const PropertyDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    properties, 
    agents, 
    isSaved, 
    toggleSaveProperty, 
    addBooking, 
    addInquiry, 
    addNotification 
  } = useApp();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Booking form states
  const [bookingDate, setBookingDate] = useState('');
  const [bookingSlot, setBookingSlot] = useState('10:00 AM - 11:00 AM');

  // Contact form states
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientMessage, setClientMessage] = useState('I am interested in this property and would like to schedule a callback.');

  // Find target property
  const property = properties.find((p) => p.id === id);

  // Auto-scroll to top on mount or property change
  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveImageIndex(0);
  }, [id]);

  if (!property) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-gray-900">Listing Not Found</h2>
        <p className="text-xs text-gray-500 mt-2">The property listing code could not be resolved.</p>
        <Link to="/buy" className="mt-6 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white">
          Back to Listings
        </Link>
      </div>
    );
  }

  const agent = agents.find((a) => a.id === property.agentId) || agents[0];
  const saved = isSaved(property.id);

  // Filter similar properties (exclude current property)
  const similarProperties = properties
    .filter((p) => p.type === property.type && p.id !== property.id)
    .slice(0, 3);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    addNotification('Link Copied', 'Property link copied to your clipboard!', 'info');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !clientEmail || !clientPhone) return;

    addInquiry(
      property.id,
      clientName,
      clientEmail,
      clientPhone,
      clientMessage
    );

    addNotification(
      'Inquiry Submitted',
      `Your query for "${property.title}" has been successfully dispatched to ${agent.name}.`,
      'success'
    );

    // Reset Form
    setClientName('');
    setClientEmail('');
    setClientPhone('');
    setClientMessage('I am interested in this property and would like to schedule a callback.');
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDate) return;

    addBooking(property.id, bookingDate, bookingSlot);
    setShowBookingModal(false);
    setBookingDate('');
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
    <div className="bg-[#050505] text-zinc-100 min-h-screen py-10 text-left">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Back Link & Quick Actions */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>

          <div className="flex gap-2">
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-zinc-500" />
              <span>{copiedLink ? 'Copied!' : 'Share'}</span>
            </button>
            <button
              onClick={() => toggleSaveProperty(property.id)}
              className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all cursor-pointer"
            >
              <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-rose-500 text-rose-500' : 'text-zinc-500'}`} />
              <span>{saved ? 'Saved' : 'Save Listing'}</span>
            </button>
          </div>
        </div>

        {/* Property Identity Title & Address Header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="rounded-full px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-black">
                For {property.purpose === 'Buy' ? 'Sale' : 'Rent'}
              </span>
              <span className="rounded-full bg-zinc-800 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-300">
                {property.type}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-none font-display uppercase">{property.title}</h1>
            <div className="flex items-center gap-1.5 text-zinc-400 mt-2">
              <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-xs font-semibold">{property.address}, {property.city}, {property.state}</span>
            </div>
          </div>

          <div className="md:text-right">
            <span className="text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest block">Contract Value</span>
            <span className="text-2xl sm:text-3xl font-black text-amber-500 tracking-tight block mt-1">
              {formatPrice(property.price, property.purpose)}
            </span>
          </div>
        </div>

        {/* Main Columns Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* LEFT SIDE: GALLERY, SPECS, DESCRIPTION, MAP */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Image Gallery Showcase */}
            <div className="space-y-3">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-zinc-950 shadow-sm border border-zinc-900">
                <img
                  src={property.images[activeImageIndex]}
                  alt={property.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Thumbnails Row */}
              {property.images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {property.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative aspect-[4/3] w-24 overflow-hidden rounded-xl border-2 transition-all cursor-pointer shrink-0 ${
                        activeImageIndex === idx ? 'border-amber-500 scale-[0.98]' : 'border-transparent opacity-50 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick specifications grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 bg-zinc-950/40 border border-zinc-850 rounded-3xl shadow-sm">
              
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-zinc-900 rounded-2xl text-amber-500">
                  <Bed className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Bedrooms</span>
                  <span className="text-sm font-extrabold text-white">{property.bedrooms || '-'} Rooms</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-zinc-900 rounded-2xl text-amber-500">
                  <Bath className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Bathrooms</span>
                  <span className="text-sm font-extrabold text-white">{property.bathrooms || '-'} Baths</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-zinc-900 rounded-2xl text-amber-500">
                  <Maximize className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Floor Area</span>
                  <span className="text-sm font-extrabold text-white">{property.area} Sq.Ft</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-zinc-900 rounded-2xl text-amber-500">
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Parking</span>
                  <span className="text-sm font-extrabold text-white">{property.parking ? 'Private Space' : 'None'}</span>
                </div>
              </div>

            </div>

            {/* Full written descriptions */}
            <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-white uppercase tracking-wider font-display">Property Overview</h2>
              <p className="text-xs text-zinc-300 leading-relaxed font-semibold">
                {property.description}
              </p>
              <p className="text-xs text-zinc-400 leading-relaxed font-normal">
                {property.longDescription}
              </p>

              {/* Extra technical specifications block */}
              <div className="border-t border-zinc-900 pt-5 mt-6 grid grid-cols-2 gap-x-6 gap-y-3 text-xs">
                <div className="flex justify-between py-1 border-b border-zinc-900/40">
                  <span className="text-zinc-500">Year Built</span>
                  <span className="font-semibold text-zinc-200">{property.yearBuilt}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-zinc-900/40">
                  <span className="text-zinc-500">Furnishing Status</span>
                  <span className="font-semibold text-zinc-200">{property.furnished}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-zinc-900/40">
                  <span className="text-zinc-500">HOA Monthly Fees</span>
                  <span className="font-semibold text-zinc-200">₹{(property.hoaFees || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-zinc-900/40">
                  <span className="text-zinc-500">Zoning Status</span>
                  <span className="font-semibold text-zinc-200">Residential R-1</span>
                </div>
              </div>
            </div>

            {/* Amenities Grid */}
            <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <h2 className="text-base font-bold text-white uppercase tracking-wider font-display">Exclusive Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {property.amenities.map((amenity, index) => (
                  <div key={index} className="flex items-center gap-2.5 p-3 rounded-2xl bg-zinc-900/60 border border-zinc-850">
                    <CheckCircle className="w-4 h-4 text-amber-500 shrink-0" />
                    <span className="text-xs font-semibold text-zinc-300">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom Google Maps Styled Interactive Placeholder */}
            <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white uppercase tracking-wider font-display">Property Location Map</h2>
                <span className="text-[10px] text-zinc-500 font-bold flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5 text-zinc-500" />
                  Coordinates: 25.7617° N, 80.1918° W
                </span>
              </div>

              <div className="relative h-64 w-full overflow-hidden rounded-2xl bg-[#121214] border border-zinc-900 shadow-inner flex items-center justify-center">
                
                {/* Simulated Map Visual Vector Elements */}
                <div className="absolute inset-0 bg-[#141416]">
                  {/* Grid Lines imitating Streets */}
                  <div className="absolute inset-0 border-y border-zinc-800/40 border-dashed" style={{ backgroundSize: '40px 40px', backgroundImage: 'linear-gradient(0deg, transparent 24%, rgba(255, 255, 255, 0.03) 25%, rgba(255, 255, 255, 0.03) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, 0.03) 75%, rgba(255, 255, 255, 0.03) 76%, transparent 77%), linear-gradient(90deg, transparent 24%, rgba(255, 255, 255, 0.03) 25%, rgba(255, 255, 255, 0.03) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, 0.03) 75%, rgba(255, 255, 255, 0.03) 76%, transparent 77%)' }} />
                  {/* Diagonal Parkway line */}
                  <div className="absolute top-0 bottom-0 left-1/3 w-6 bg-amber-500/10 border-x border-amber-500/20 transform -rotate-12" />
                  {/* Water feature */}
                  <div className="absolute top-1/2 bottom-0 right-0 left-1/2 bg-blue-950/40 rounded-tl-full border-t border-l border-blue-900/40" />
                </div>

                {/* Simulated Marker Overlay */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-500 text-black font-black shadow-xl animate-bounce">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div className="mt-2 rounded-xl bg-black/90 text-zinc-200 px-3 py-1.5 text-3xs font-bold uppercase tracking-wider backdrop-blur-sm shadow-md border border-zinc-800">
                    {property.address}
                  </div>
                </div>

                {/* Simulated Map Controls */}
                <div className="absolute bottom-3 right-3 flex flex-col gap-1 z-10">
                  <button type="button" className="h-8 w-8 rounded-lg bg-zinc-900 shadow-md text-zinc-200 font-bold text-sm flex items-center justify-center hover:bg-zinc-850 border border-zinc-800 cursor-pointer">+</button>
                  <button type="button" className="h-8 w-8 rounded-lg bg-zinc-900 shadow-md text-zinc-200 font-bold text-sm flex items-center justify-center hover:bg-zinc-850 border border-zinc-800 cursor-pointer">-</button>
                </div>
                
                <div className="absolute top-3 left-3 z-10">
                  <span className="rounded-full bg-zinc-900/95 text-[9px] font-bold text-zinc-300 px-3 py-1 shadow-md border border-zinc-800 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    GPS Signal Strong
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT SIDE: AGENT BIO & CONTACT ACTIONS CARD */}
          <div className="space-y-8 lg:sticky lg:top-24">
            
            {/* Main Action CTAs Panel */}
            <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">Instant Scheduling</h3>
              
              <button
                onClick={() => setShowBookingModal(true)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs py-3.5 transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Book In-Person Visit</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href="https://wa.me/15551234567"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 font-bold text-2xs py-2.5 transition-all cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>WhatsApp Agent</span>
                </a>
                <a
                  href="tel:+15551234567"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-350 font-bold text-2xs py-2.5 transition-all cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Call Office</span>
                </a>
              </div>
            </div>

            {/* Agent profile widget */}
            <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm space-y-5">
              <div className="flex items-center gap-4">
                <img
                  src={agent.photo}
                  alt={agent.name}
                  className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-zinc-800"
                />
                <div>
                  <h4 className="text-sm font-bold text-white">{agent.name}</h4>
                  <span className="text-3xs font-extrabold text-amber-500 uppercase tracking-widest block">{agent.role}</span>
                  <div className="flex items-center gap-1 text-xs text-amber-500 font-bold mt-1">
                    <Sparkles className="w-3 h-3 fill-amber-500 text-amber-500" />
                    <span>{agent.rating} Rating</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-900 grid grid-cols-2 gap-2 text-center text-xs">
                <div className="p-2 bg-zinc-900/60 border border-zinc-850 rounded-xl">
                  <span className="text-[10px] text-zinc-500 block">Deals Closed</span>
                  <span className="font-extrabold text-zinc-200">{agent.salesCount}+ Sales</span>
                </div>
                <div className="p-2 bg-zinc-900/60 border border-zinc-850 rounded-xl">
                  <span className="text-[10px] text-zinc-500 block">Experience</span>
                  <span className="font-extrabold text-zinc-200">8+ Years</span>
                </div>
              </div>

              {/* Direct message contact agent form */}
              <form onSubmit={handleContactSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <input
                    type="text"
                    required
                    placeholder="Your Full Name"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <input
                    type="email"
                    required
                    placeholder="Your Email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <input
                    type="tel"
                    required
                    placeholder="Your Phone Number"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <textarea
                    rows={3}
                    placeholder="Your message regarding this property"
                    value={clientMessage}
                    onChange={(e) => setClientMessage(e.target.value)}
                    className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-150 font-bold text-2xs transition-colors border border-zinc-750 cursor-pointer"
                >
                  Submit Inquiry
                </button>
              </form>
            </div>

          </div>

        </div>

        {/* Similar properties row */}
        {similarProperties.length > 0 && (
          <div className="border-t border-zinc-900 pt-16 mt-16 text-left">
            <div className="mb-8">
              <span className="text-2xs font-extrabold uppercase text-amber-500 tracking-widest">RECOMMENDATIONS</span>
              <h2 className="text-xl font-black text-white tracking-tight sm:text-2xl mt-1 font-display uppercase">Similar Luxury Listings</h2>
              <p className="text-xs text-zinc-400 mt-1">Properties of similar class, style, and architectural categories.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {similarProperties.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          </div>
        )}

      </div>

      {/* VISIT BOOKING MODAL */}
      <AnimatePresence>
        {showBookingModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md overflow-hidden rounded-3xl bg-zinc-950 p-6 shadow-2xl border border-zinc-900 text-left"
            >
              <button
                onClick={() => setShowBookingModal(false)}
                className="absolute top-4 right-4 p-1 rounded-full text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-base font-black text-white uppercase tracking-wider mb-2 font-display">Book a Tour</h3>
              <p className="text-2xs text-zinc-400 leading-normal mb-5">
                Select your preferred calendar date and hour slot. We will prepare brochures and greet you on site.
              </p>

              <form onSubmit={handleConfirmBooking} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Select Date</label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-250 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Select Time Frame</label>
                  <select
                    value={bookingSlot}
                    onChange={(e) => setBookingSlot(e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-xs font-semibold text-zinc-250 focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option className="bg-zinc-950 text-zinc-300" value="09:00 AM - 10:00 AM">09:00 AM - 10:00 AM</option>
                    <option className="bg-zinc-950 text-zinc-300" value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
                    <option className="bg-zinc-950 text-zinc-300" value="11:00 AM - 12:00 PM">11:00 AM - 12:00 PM</option>
                    <option className="bg-zinc-950 text-zinc-300" value="01:00 PM - 02:00 PM">01:00 PM - 02:00 PM</option>
                    <option className="bg-zinc-950 text-zinc-300" value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM</option>
                    <option className="bg-zinc-950 text-zinc-300" value="03:00 PM - 04:00 PM">03:00 PM - 04:00 PM</option>
                    <option className="bg-zinc-950 text-zinc-300" value="04:00 PM - 05:00 PM">04:00 PM - 05:00 PM</option>
                  </select>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowBookingModal(false)}
                    className="flex-1 rounded-xl border border-zinc-800 py-2.5 text-xs font-bold text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-amber-500 hover:bg-amber-600 py-2.5 text-xs font-bold text-black transition-colors cursor-pointer"
                  >
                    Confirm Booking
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

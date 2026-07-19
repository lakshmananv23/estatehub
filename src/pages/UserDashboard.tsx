import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PropertyCard } from '../components/PropertyCard';
import { 
  User, 
  Heart, 
  Calendar, 
  Bell, 
  Clock, 
  MapPin, 
  CheckCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const UserDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { 
    userRole,
    userProfile, 
    updateUserProfile, 
    properties, 
    savedPropertyIds, 
    bookings, 
    notifications, 
    markNotificationRead 
  } = useApp();

  useEffect(() => {
    if (userRole === 'agent') {
      navigate('/agent/dashboard', { replace: true });
    } else if (userRole === 'admin') {
      navigate('/admin-dashboard', { replace: true });
    }
  }, [userRole, navigate]);

  const [activeTab, setActiveTab] = useState<'profile' | 'saved' | 'bookings' | 'notifications'>('profile');

  // Local state for profile form editing
  const [name, setName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [phone, setPhone] = useState(userProfile.phone);
  const [address, setAddress] = useState(userProfile.address);
  const [avatar, setAvatar] = useState(userProfile.avatar);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ name, email, phone, address, avatar });
  };

  // Find saved properties
  const savedProperties = properties.filter((p) => savedPropertyIds.includes(p.id));

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950/50 border border-emerald-900/30 px-2.5 py-1 text-2xs font-bold text-emerald-400">Confirmed</span>;
      case 'Completed':
        return <span className="inline-flex items-center gap-1 rounded-full bg-blue-950/50 border border-blue-900/30 px-2.5 py-1 text-2xs font-bold text-blue-400">Completed</span>;
      case 'Cancelled':
        return <span className="inline-flex items-center gap-1 rounded-full bg-rose-950/50 border border-rose-900/30 px-2.5 py-1 text-2xs font-bold text-rose-400">Cancelled</span>;
      default:
        return <span className="inline-flex items-center gap-1 rounded-full bg-amber-950/50 border border-amber-900/30 px-2.5 py-1 text-2xs font-bold text-amber-400">Pending Approval</span>;
    }
  };

  if (userRole === 'agent' || userRole === 'admin') {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center text-zinc-100">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-semibold text-zinc-400 font-mono tracking-wider">REDIRECTING TO SECURE OPERATIONS PORTAL...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#050505] text-zinc-100 min-h-screen py-10 text-left">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="pb-6 mb-8 border-b border-zinc-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-2xs font-extrabold uppercase text-amber-500 tracking-wider">CLIENT INTERFACE</span>
            <h1 className="text-2xl font-black text-white tracking-tight sm:text-3xl mt-1 font-display uppercase">User Dashboard</h1>
            <p className="text-xs text-zinc-400 mt-1 font-normal">Welcome back, {userProfile.name}. Track saved homes and view visit dates.</p>
          </div>
          
          <div className="flex items-center gap-3 bg-zinc-950/40 border border-zinc-850 rounded-2xl p-3 shadow-sm max-w-xs">
            <img src={userProfile.avatar} alt="Profile" className="w-10 h-10 rounded-full object-cover shrink-0" />
            <div>
              <p className="text-xs font-bold text-white leading-tight">{userProfile.name}</p>
              <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                <CheckCircle className="w-3 h-3" />
                Sovereign Member Verified
              </span>
            </div>
          </div>
        </div>

        {/* Sidebar layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          
          {/* Left Navigation Menu */}
          <nav className="lg:col-span-1 bg-zinc-950/40 border border-zinc-850 rounded-3xl p-4 shadow-sm space-y-1">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'profile' 
                  ? 'bg-amber-500 text-black shadow-md shadow-amber-500/10' 
                  : 'text-zinc-400 hover:bg-zinc-900'
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Edit Profile</span>
            </button>

            <button
              onClick={() => setActiveTab('saved')}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'saved' 
                  ? 'bg-amber-500 text-black shadow-md shadow-amber-500/10' 
                  : 'text-zinc-400 hover:bg-zinc-900'
              }`}
            >
              <Heart className="w-4 h-4 shrink-0" />
              <span>Bookmarked Listings ({savedProperties.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('bookings')}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'bookings' 
                  ? 'bg-amber-500 text-black shadow-md shadow-amber-500/10' 
                  : 'text-zinc-400 hover:bg-zinc-900'
              }`}
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>My Tour Bookings ({bookings.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('notifications')}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'notifications' 
                  ? 'bg-amber-500 text-black shadow-md shadow-amber-500/10' 
                  : 'text-zinc-400 hover:bg-zinc-900'
              }`}
            >
              <Bell className="w-4 h-4 shrink-0" />
              <span>Alert Board ({notifications.filter(n => !n.read).length})</span>
            </button>
          </nav>

          {/* Right Main Interface */}
          <main className="lg:col-span-3">
            <AnimatePresence mode="wait">
              
              {/* TAB 1: EDIT PROFILE */}
              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6"
                >
                  <div className="border-b border-zinc-900 pb-4">
                    <h3 className="text-base font-bold text-white uppercase tracking-wider font-display">Account Specifications</h3>
                    <p className="text-2xs text-zinc-400 mt-1 font-normal">Specify personal indices for callbacks, deeds formulation, and tours dispatch.</p>
                  </div>

                  <form onSubmit={handleProfileSave} className="space-y-4">
                    
                    {/* Avatar picker simulation */}
                    <div className="flex flex-col sm:flex-row items-center gap-4 py-2 border-b border-zinc-900 mb-4">
                      <img src={avatar} alt="Selected Avatar" className="w-16 h-16 rounded-full object-cover border-2 border-amber-500" />
                      <div className="space-y-1 text-center sm:text-left">
                        <label className="text-xs font-bold text-zinc-300">Profile Image Link</label>
                        <input
                          type="text"
                          value={avatar}
                          onChange={(e) => setAvatar(e.target.value)}
                          className="w-full max-w-md rounded-xl border border-zinc-850 bg-zinc-900 px-3 py-1.5 text-xs focus:outline-none text-zinc-200"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Full Name</label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-normal"
                        />
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Email Address</label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-normal"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Cell Phone</label>
                        <input
                          type="text"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-normal"
                        />
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Current Address</label>
                        <input
                          type="text"
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-normal"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs px-5 py-2.5 transition-all shadow-md active:scale-95 cursor-pointer"
                    >
                      Save Account Details
                    </button>

                  </form>
                </motion.div>
              )}

              {/* TAB 2: SAVED PROPERTIES */}
              {activeTab === 'saved' && (
                <motion.div
                  key="saved"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="space-y-6"
                >
                  <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm">
                    <h3 className="text-base font-bold text-white uppercase tracking-wider font-display">Bookmarked Properties ({savedProperties.length})</h3>
                    <p className="text-2xs text-zinc-400 mt-1 font-normal">Your saved listing boards. Swipe, inspect details, or remove when no longer interested.</p>
                  </div>

                  {savedProperties.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 px-4 bg-zinc-950/40 border border-zinc-850 rounded-3xl text-center">
                      <Heart className="w-10 h-10 text-zinc-500 mb-2" />
                      <h4 className="text-xs font-bold text-zinc-300">No bookmarks saved yet</h4>
                      <p className="text-2xs text-zinc-500 mt-1 font-normal">Navigate to listings and click the heart icon to save.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {savedProperties.map((p) => (
                        <div key={p.id} className="relative">
                          <PropertyCard property={p} />
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* TAB 3: BOOKINGS HISTORY */}
              {activeTab === 'bookings' && (
                <motion.div
                  key="bookings"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="space-y-6"
                >
                  <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm">
                    <h3 className="text-base font-bold text-white uppercase tracking-wider font-display">Scheduled Physical Tours ({bookings.length})</h3>
                    <p className="text-2xs text-zinc-400 mt-1 font-normal">Calendar dates pre-scheduled for architectural tours and broker consultations.</p>
                  </div>

                  {bookings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 px-4 bg-zinc-950/40 border border-zinc-850 rounded-3xl text-center">
                      <Calendar className="w-10 h-10 text-zinc-500 mb-2" />
                      <h4 className="text-xs font-bold text-zinc-300">No scheduled tours</h4>
                      <p className="text-2xs text-zinc-500 mt-1 font-normal">Go to any listing details page to request an in-person tour appointment.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {bookings.map((booking) => (
                        <div 
                          key={booking.id}
                          className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="space-y-1 text-left">
                            <span className="text-3xs font-extrabold text-amber-500 uppercase tracking-widest block">TOUR CODE: {booking.id.toUpperCase()}</span>
                            <h4 className="text-sm font-bold text-white leading-tight">
                              <Link to={`/properties/${booking.propertyId}`} className="hover:underline">{booking.propertyName}</Link>
                            </h4>
                            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                              <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                              <span>{booking.propertyAddress}</span>
                            </div>
                            <div className="text-2xs text-zinc-400 mt-1">
                              Assigned Broker: <span className="font-semibold text-zinc-300">{booking.agentName}</span>
                            </div>
                          </div>

                          <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 border-zinc-900 pt-3 md:pt-0 gap-2">
                            <div className="text-left md:text-right">
                              <div className="text-xs font-extrabold text-white flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-amber-500" />
                                <span>{booking.bookingDate}</span>
                              </div>
                              <span className="text-[10px] text-zinc-400 block mt-0.5">{booking.timeSlot}</span>
                            </div>
                            <div>
                              {getStatusBadge(booking.status)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* TAB 4: ALERTS BOARD */}
              {activeTab === 'notifications' && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="space-y-6"
                >
                  <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm">
                    <h3 className="text-base font-bold text-white uppercase tracking-wider font-display">Alerts & System Logs</h3>
                    <p className="text-2xs text-zinc-400 mt-1 font-normal">Security notifications, appointment status modifications, and newsletter acknowledgements.</p>
                  </div>

                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 px-4 bg-zinc-950/40 border border-zinc-850 rounded-3xl text-center">
                      <Bell className="w-10 h-10 text-zinc-500 mb-2" />
                      <h4 className="text-xs font-bold text-zinc-300">All alerts cleared</h4>
                      <p className="text-2xs text-zinc-500 mt-1 font-normal">We will log actions, bookings, or heart saves here.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {notifications.map((n) => (
                        <div 
                          key={n.id}
                          onClick={() => markNotificationRead(n.id)}
                          className={`p-4 border rounded-2xl flex items-start gap-3 text-left transition-colors cursor-pointer ${
                            n.read 
                              ? 'border-zinc-900 bg-zinc-950/10 opacity-60' 
                              : 'border-amber-500/20 bg-amber-500/5'
                          }`}
                        >
                          <CheckCircle className={`w-4 h-4 mt-0.5 shrink-0 ${
                            n.type === 'success' ? 'text-emerald-400' :
                            n.type === 'alert' ? 'text-rose-400' : 'text-amber-500'
                          }`} />
                          <div className="flex-1">
                            <h4 className="text-xs font-bold text-white">{n.title}</h4>
                            <p className="text-2xs text-zinc-400 mt-1 leading-normal font-normal">{n.message}</p>
                            <span className="text-[10px] text-zinc-500 font-semibold mt-2 block">{n.date}</span>
                          </div>
                          {!n.read && (
                            <span className="h-2 w-2 rounded-full bg-amber-500 mt-1 shrink-0" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

            </AnimatePresence>
          </main>

        </div>

      </div>
    </div>
  );
};

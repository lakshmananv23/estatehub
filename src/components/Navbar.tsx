import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  Building2, 
  Menu, 
  X, 
  Bell, 
  User, 
  Shield, 
  Briefcase, 
  ChevronDown, 
  LogOut, 
  CheckCircle,
  Inbox
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { 
    userRole, 
    setUserRole, 
    notifications, 
    markNotificationRead, 
    clearNotifications,
    userProfile,
    isLoggedIn,
    logout
  } = useApp();
  
  const [isOpen, setIsOpen] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  
  const location = useLocation();

  const unreadNotifs = notifications.filter(n => !n.read);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Buy Properties', path: '/buy' },
    { name: 'Rent Properties', path: '/rent' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  const getDashboardPath = () => {
    if (userRole === 'admin') return '/admin-dashboard';
    if (userRole === 'agent') return '/agent/dashboard';
    return '/profile';
  };

  const getRoleIcon = (role: string) => {
    switch(role) {
      case 'agent': return <Briefcase className="w-4 h-4 text-emerald-500" />;
      default: return <User className="w-4 h-4 text-amber-500" />;
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-900 bg-black/60 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 shadow-md shadow-amber-500/10 transition-transform group-hover:scale-105">
            <Building2 className="h-5 w-5 text-black" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white font-display uppercase">
            Estate<span className="text-amber-500">Hub</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`text-sm font-medium transition-colors relative py-2 ${
                  isActive ? 'text-amber-500' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {link.name}
                {isActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500 rounded-full"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Operations Area */}
        <div className="hidden md:flex items-center gap-4">

          {/* Notifications Panel */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifDropdown(!showNotifDropdown);
                setShowProfileDropdown(false);
              }}
              className="relative p-2 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifs.length > 0 && (
                <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                </span>
              )}
            </button>

            <AnimatePresence>
              {showNotifDropdown && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowNotifDropdown(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-80 rounded-2xl border border-zinc-800 bg-zinc-950 p-3 shadow-2xl shadow-black z-20"
                  >
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-900">
                      <span className="text-xs font-semibold text-white">Notifications ({unreadNotifs.length})</span>
                      {notifications.length > 0 && (
                        <button 
                          onClick={clearNotifications}
                          className="text-[10px] text-zinc-500 hover:text-zinc-300 hover:underline cursor-pointer"
                        >
                          Clear all
                        </button>
                      )}
                    </div>

                    <div className="max-h-60 overflow-y-auto space-y-2">
                      {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-6 text-center">
                          <Inbox className="w-8 h-8 text-zinc-600 mb-1" />
                          <p className="text-xs text-zinc-500">All caught up!</p>
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id} 
                            onClick={() => markNotificationRead(notif.id)}
                            className={`p-2 rounded-xl text-left cursor-pointer transition-colors ${
                              notif.read ? 'bg-transparent' : 'bg-amber-500/5 hover:bg-amber-500/10'
                            }`}
                          >
                            <div className="flex gap-2">
                              <CheckCircle className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                                notif.type === 'success' ? 'text-emerald-500' :
                                notif.type === 'alert' ? 'text-rose-500' : 'text-amber-500'
                              }`} />
                              <div>
                                <h4 className="text-xs font-semibold text-zinc-200">{notif.title}</h4>
                                <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-2">{notif.message}</p>
                                <span className="text-[9px] text-zinc-500 mt-1 block">{notif.date}</span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* User Profile Area */}
          <div className="relative">
            {isLoggedIn ? (
              <>
                <button
                  onClick={() => {
                    setShowProfileDropdown(!showProfileDropdown);
                    setShowNotifDropdown(false);
                  }}
                  className="flex items-center gap-2 rounded-full border border-zinc-800 p-1.5 hover:shadow-sm transition-all bg-zinc-900/40 cursor-pointer"
                >
                  <img
                    src={userProfile.avatar}
                    alt={userProfile.name}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                  <span className="text-xs font-semibold text-zinc-350 pr-1 max-w-[80px] truncate">{userProfile.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                </button>

                <AnimatePresence>
                  {showProfileDropdown && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowProfileDropdown(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-56 rounded-2xl border border-zinc-800 bg-zinc-950 p-2 shadow-2xl shadow-black z-20"
                      >
                        <div className="px-3 py-2.5 border-b border-zinc-900 text-left">
                          <p className="text-xs font-bold text-white">{userProfile.name}</p>
                          <p className="text-[10px] text-zinc-500 truncate">{userProfile.email}</p>
                        </div>

                        <div className="p-1 space-y-0.5">
                          <Link
                            to={getDashboardPath()}
                            onClick={() => setShowProfileDropdown(false)}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-300 hover:bg-zinc-900 hover:text-white transition-colors"
                          >
                            <Building2 className="w-3.5 h-3.5 text-zinc-500" />
                            Go to Dashboard
                          </Link>
                          
                          <button
                            onClick={() => {
                              logout();
                              setShowProfileDropdown(false);
                              navigate('/auth');
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5 text-rose-500" />
                            Logout
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <Link
                to="/auth"
                className="flex items-center gap-1.5 rounded-xl border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/15 text-amber-500 px-4 py-2 text-xs font-bold transition-all cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                Sign In
              </Link>
            )}
          </div>

        </div>

        {/* Mobile Hamburger Menu Button */}
        <div className="flex items-center gap-3 md:hidden">
          {/* Notifications Button */}
          <button
            onClick={() => {
              setShowNotifDropdown(!showNotifDropdown);
              setIsOpen(false);
            }}
            className="relative p-2 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifs.length > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500"></span>
            )}
          </button>

          <button
            onClick={() => {
              setIsOpen(!isOpen);
              setShowNotifDropdown(false);
            }}
            className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-zinc-900 bg-zinc-950"
          >
            <div className="space-y-1 px-4 py-3 pb-6">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`block rounded-lg px-3 py-2 text-base font-medium transition-colors ${
                    location.pathname === link.path 
                      ? 'bg-amber-500/10 text-amber-500' 
                      : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              <div className="border-t border-zinc-900 my-3 pt-3">
                {isLoggedIn ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between px-3">
                      <div className="flex items-center gap-2">
                        <img
                          src={userProfile.avatar}
                          alt={userProfile.name}
                          className="w-9 h-9 rounded-full object-cover animate-none"
                        />
                        <div className="text-left">
                          <p className="text-xs font-bold text-white">{userProfile.name}</p>
                          <p className="text-[10px] text-zinc-500">Current: <span className="capitalize text-amber-500 font-semibold">{userRole}</span></p>
                        </div>
                      </div>
                      
                      <Link
                        to={getDashboardPath()}
                        onClick={() => setIsOpen(false)}
                        className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-black shadow-sm hover:bg-amber-600"
                      >
                        Dashboard
                      </Link>
                    </div>
                    
                    <button
                      onClick={() => {
                        logout();
                        setIsOpen(false);
                        navigate('/auth');
                      }}
                      className="w-full flex items-center justify-center gap-2 rounded-lg border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-xs font-bold text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5 text-rose-500" />
                      Logout
                    </button>
                  </div>
                ) : (
                  <Link
                    to="/auth"
                    onClick={() => setIsOpen(false)}
                    className="w-full flex items-center justify-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs font-bold text-amber-500 hover:bg-amber-500/10 transition-colors cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5" />
                    Sign In / Register
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notifications Drawer (Mobile Portal view) */}
      <AnimatePresence>
        {showNotifDropdown && (
          <div className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={() => setShowNotifDropdown(false)}>
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="absolute right-0 top-0 bottom-0 w-80 bg-zinc-950 p-4 shadow-xl flex flex-col z-50 h-screen border-l border-zinc-900"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-zinc-900">
                <span className="font-semibold text-white">Notifications ({unreadNotifs.length})</span>
                <button onClick={() => setShowNotifDropdown(false)} className="p-1 rounded-full text-zinc-400 hover:bg-zinc-900">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Inbox className="w-10 h-10 text-zinc-600 mb-2" />
                    <p className="text-xs text-zinc-500">No notifications yet.</p>
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      onClick={() => {
                        markNotificationRead(notif.id);
                        setShowNotifDropdown(false);
                      }}
                      className={`p-3 rounded-xl border border-zinc-900 text-left ${
                        notif.read ? 'bg-transparent' : 'bg-amber-500/5'
                      }`}
                    >
                      <div className="flex gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                        <div>
                          <h4 className="text-xs font-semibold text-zinc-200">{notif.title}</h4>
                          <p className="text-[11px] text-zinc-400 mt-0.5">{notif.message}</p>
                          <span className="text-[9px] text-zinc-500 mt-1 block">{notif.date}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {notifications.length > 0 && (
                <button
                  onClick={() => {
                    clearNotifications();
                    setShowNotifDropdown(false);
                  }}
                  className="w-full py-2 bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 rounded-xl hover:bg-zinc-800 transition-colors"
                >
                  Clear All
                </button>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
};

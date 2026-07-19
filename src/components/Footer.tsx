import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Mail, Phone, MapPin, Send, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { addNotification } = useApp();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    addNotification(
      'Newsletter Subscribed!',
      `Thank you! ${email} has been subscribed to our weekly premium real estate digest.`,
      'success'
    );
    setEmail('');
  };

  return (
    <footer className="bg-[#08080a] text-zinc-300 border-t border-zinc-900">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        
        {/* Top Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-zinc-900">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 shadow-lg shadow-amber-500/20">
                <Building2 className="h-5 w-5 text-black" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight uppercase font-display">
                Estate<span className="text-amber-500">Hub</span>
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Redefining real estate through cutting-edge technology, pristine design, and white-glove brokerage services. Find your dream sanctuary with EstateHub.
            </p>
            <div className="flex gap-3 pt-2">
              <a href="#" className="p-2 rounded-lg bg-zinc-900 hover:bg-amber-500 hover:text-black transition-all text-zinc-400">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-zinc-900 hover:bg-amber-500 hover:text-black transition-all text-zinc-400">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-zinc-900 hover:bg-amber-500 hover:text-black transition-all text-zinc-400">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-zinc-900 hover:bg-amber-500 hover:text-black transition-all text-zinc-400">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white font-display">Popular Cities</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/buy?city=Mumbai" className="text-zinc-400 hover:text-amber-500 transition-colors">Mumbai Coastal Estates</Link>
              </li>
              <li>
                <Link to="/rent?city=Mumbai" className="text-zinc-400 hover:text-amber-500 transition-colors">Worli Luxury Penthouses</Link>
              </li>
              <li>
                <Link to="/buy?city=Bengaluru" className="text-zinc-400 hover:text-amber-500 transition-colors">Bengaluru Tech Hub Villas</Link>
              </li>
              <li>
                <Link to="/buy?city=Lonavala" className="text-zinc-400 hover:text-amber-500 transition-colors">Lonavala Hill Estates</Link>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white font-display">Company</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/about" className="text-zinc-400 hover:text-amber-500 transition-colors">About Our Agency</Link>
              </li>
              <li>
                <Link to="/contact" className="text-zinc-400 hover:text-amber-500 transition-colors">Contact Agents</Link>
              </li>
              <li>
                <Link to="/agent-login" className="text-zinc-400 hover:text-amber-500 transition-colors font-bold text-amber-500/80">Agent Portal</Link>
              </li>
              <li>
                <Link to="/buy" className="text-zinc-400 hover:text-amber-500 transition-colors">Buy Properties</Link>
              </li>
              <li>
                <Link to="/rent" className="text-zinc-400 hover:text-amber-500 transition-colors">Rent Properties</Link>
              </li>
            </ul>
          </div>

          {/* Newsletter subscription */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white font-display">Premium Newsletter</h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Receive handpicked luxury property reports, market analysis, and off-market listings directly in your inbox.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-1.5 mt-2">
              <input
                type="email"
                required
                placeholder="Your premium email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-zinc-900 px-3 py-2 text-xs text-white placeholder-zinc-500 border border-zinc-800 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all"
              />
              <button
                type="submit"
                className="flex items-center justify-center p-2 rounded-xl bg-amber-500 text-black hover:bg-amber-600 hover:shadow-lg hover:shadow-amber-500/20 transition-all shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>

        {/* Bottom Section */}
        <div className="flex flex-col sm:flex-row items-center justify-between pt-8 text-xs text-zinc-500 gap-4">
          <p>© 2026 EstateHub Inc. Designed to support modern real-estate brokerages.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-amber-500 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-amber-500 transition-colors">Terms of Use</a>
            <a href="#" className="hover:text-amber-500 transition-colors">Sitemap</a>
          </div>
        </div>

      </div>
    </footer>
  );
};

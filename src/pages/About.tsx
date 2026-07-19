import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Building, 
  Target, 
  Compass, 
  Award, 
  Heart, 
  Sparkles, 
  Mail, 
  Phone 
} from 'lucide-react';
import { motion } from 'motion/react';

export const About: React.FC = () => {
  const { agents } = useApp();

  return (
    <div className="bg-[#050505] text-zinc-100 min-h-screen py-16 text-left">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Hero visual banner */}
        <div className="relative rounded-3xl overflow-hidden bg-zinc-950 p-8 sm:p-16 text-center text-white shadow-xl border border-zinc-900">
          <div className="absolute inset-0 z-0 opacity-20">
            <img
              src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80"
              alt="Real Estate Offices"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-transparent" />
          
          <div className="relative z-10 max-w-3xl mx-auto space-y-4">
            <span className="text-2xs font-extrabold uppercase text-amber-500 tracking-widest">ESTATEHUB FAMILY</span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-none font-display uppercase">
              Redefining Real Estate <br />
              With Modern Craft
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl mx-auto leading-relaxed font-normal">
              Founded in 2005, EstateHub has guided over 12,000 families and corporate enterprises to buy, rent, and build sustainable luxury environments across America.
            </p>
          </div>
        </div>

        {/* Vision, Mission, & Craft values layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm space-y-3">
            <div className="h-10 w-10 rounded-xl bg-zinc-900 text-amber-500 flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">Our Core Vision</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-normal">
              To build a seamless, secure, and delightfully simple transactional software suite connecting high-end master architects directly with premium buyers.
            </p>
          </div>

          <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm space-y-3">
            <div className="h-10 w-10 rounded-xl bg-zinc-900 text-amber-500 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">Unmatched Integrity</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-normal">
              Every coordinate, square footage report, and title deed on EstateHub is 100% verified by legal partners to prevent zoning surprises or financial leaks.
            </p>
          </div>

          <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm space-y-3">
            <div className="h-10 w-10 rounded-xl bg-zinc-900 text-amber-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">Sovereign Service</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-normal">
              Whether you are listing a studio apartment or evaluating prime Rocky Mountain land, we deliver standardizing white-glove consulting and advocacy.
            </p>
          </div>

        </div>

        {/* Meet our brokers board */}
        <div className="space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-2xs font-extrabold uppercase text-amber-500 tracking-wider">THE BRAIN TRUST</span>
            <h2 className="text-2xl font-black text-white tracking-tight sm:text-3xl font-display uppercase">Meet Our Executive Advisors</h2>
            <p className="text-xs text-zinc-400">Combining decades of local market knowledge, financial literacy, and architectural insights.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {agents.map((agent) => (
              <div 
                key={agent.id}
                className="bg-zinc-950/40 border border-zinc-850 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all text-center flex flex-col"
              >
                <div className="aspect-square w-full bg-zinc-900">
                  <img
                    src={agent.photo}
                    alt={agent.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white">{agent.name}</h3>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-500 mt-1 block">{agent.role}</span>
                    <p className="text-[11px] text-zinc-400 mt-3 font-normal">
                      Over {agent.salesCount} closed high-end residential listings with a client rating of {agent.rating}/5.
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-900 space-y-2 text-2xs text-zinc-400 font-semibold">
                    <div className="flex items-center gap-2 justify-center">
                      <Phone className="w-3.5 h-3.5 text-zinc-500" />
                      <span>{agent.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 justify-center">
                      <Mail className="w-3.5 h-3.5 text-zinc-500" />
                      <span>{agent.email}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

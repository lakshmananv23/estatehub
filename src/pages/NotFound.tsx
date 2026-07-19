import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Home as HomeIcon } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="bg-[#050505] text-zinc-100 min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center space-y-6 bg-zinc-950/40 p-8 rounded-3xl border border-zinc-850 shadow-2xl">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900 text-rose-500 border border-zinc-800 shadow-md">
          <Building2 className="h-7 w-7" />
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight font-display uppercase">404 - Sanctuary Not Found</h1>
        <p className="text-xs text-zinc-400 leading-relaxed max-w-sm mx-auto font-normal">
          We couldn't map the coordinates of the property page you requested. The listing may have been sold, decommissioned, or relocated to a new server directory.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-500 hover:bg-amber-600 px-6 py-3 text-xs font-extrabold text-black shadow-md active:scale-95 transition-all cursor-pointer"
        >
          <HomeIcon className="w-3.5 h-3.5" />
          <span>Return To Homepage</span>
        </Link>
      </div>
    </div>
  );
};

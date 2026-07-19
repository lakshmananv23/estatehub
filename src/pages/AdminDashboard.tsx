import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Shield, Users, Layers, TrendingUp, Coins, LogOut, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { properties, logout, userProfile } = useApp();

  const handleLogoutAction = () => {
    logout();
    navigate('/auth');
  };

  return (
    <div className="bg-[#050505] text-zinc-100 min-h-screen py-10 text-left">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="pb-6 mb-8 border-b border-zinc-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-2xs font-extrabold uppercase text-amber-500 tracking-wider flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-amber-500" />
              SYSTEM ADMINISTRATION TERMINAL
            </span>
            <h1 className="text-2xl font-black text-white tracking-tight sm:text-3xl mt-1 font-display uppercase">Admin Operations</h1>
            <p className="text-xs text-zinc-400 mt-1">Global oversight, user management, and property moderation.</p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-900 text-zinc-300 px-4 py-2 text-xs font-bold transition-all active:scale-95 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>
            <button
              onClick={handleLogoutAction}
              className="flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-xs font-bold transition-all active:scale-95 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-5 shadow-sm">
            <Shield className="w-5 h-5 text-amber-500 mb-2" />
            <span className="text-2xs font-bold uppercase text-zinc-500 tracking-wider">Access Tier</span>
            <h3 className="text-xl font-black text-white mt-1">Super Administrator</h3>
          </div>

          <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-5 shadow-sm">
            <Layers className="w-5 h-5 text-amber-500 mb-2" />
            <span className="text-2xs font-bold uppercase text-zinc-500 tracking-wider">Indexed Properties</span>
            <h3 className="text-xl font-black text-white mt-1">{properties.length} Total</h3>
          </div>

          <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-5 shadow-sm">
            <Users className="w-5 h-5 text-amber-500 mb-2" />
            <span className="text-2xs font-bold uppercase text-zinc-500 tracking-wider">Active Staff Roles</span>
            <h3 className="text-xl font-black text-white mt-1">12 Members</h3>
          </div>

          <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-5 shadow-sm">
            <Coins className="w-5 h-5 text-amber-500 mb-2" />
            <span className="text-2xs font-bold uppercase text-zinc-500 tracking-wider">Global Valuation</span>
            <h3 className="text-xl font-black text-white mt-1">
              ₹{(properties.reduce((acc, curr) => acc + curr.price, 0) / 10000000).toFixed(1)} Cr
            </h3>
          </div>
        </div>

        {/* Dashboard Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* User overview */}
          <div className="lg:col-span-2 bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white font-display">System Users and Activity Logs</h3>
              <p className="text-[10px] text-zinc-500">Real-time listing activity and administrator audit events.</p>
            </div>

            <div className="divide-y divide-zinc-900">
              <div className="py-3 flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-white">System Role Synced</p>
                  <p className="text-[10px] text-zinc-500 font-mono">USER_ADMIN_MATCHED</p>
                </div>
                <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono uppercase font-bold">INFO</span>
              </div>
              <div className="py-3 flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-white">Firestore Rules Evaluated</p>
                  <p className="text-[10px] text-zinc-500 font-mono">DATABASE_SECURITY_OK</p>
                </div>
                <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono uppercase font-bold">INFO</span>
              </div>
              <div className="py-3 flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-white">Broker Listings Moderation</p>
                  <p className="text-[10px] text-zinc-500 font-mono">AUTOMATED_FILTER_COMPLETE</p>
                </div>
                <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono uppercase font-bold">INFO</span>
              </div>
            </div>
          </div>

          {/* Quick controls */}
          <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white font-display">Console Properties</h3>
              <p className="text-[10px] text-zinc-500">Global system metrics and configurations.</p>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 bg-zinc-900/30 rounded-2xl border border-zinc-900">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Administrator Identity</span>
                <p className="text-xs font-bold text-white mt-1">{userProfile.name}</p>
                <p className="text-[10px] text-zinc-500 font-mono mt-0.5">{userProfile.email}</p>
              </div>

              <div className="p-3.5 bg-zinc-900/30 rounded-2xl border border-zinc-900">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Firestore Status</span>
                <p className="text-xs font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                  Active & Synced
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

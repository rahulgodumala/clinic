import React from 'react';
import {
  Ear,
  ShieldCheck,
  User,
  PhoneCall,
  Clock,
  MapPin,
  Search,
  Sparkles,
  LogIn,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/clinic';

interface HeaderProps {
  currentPortal: 'customer' | 'admin';
  onSelectPortal: (portal: 'customer' | 'admin') => void;
  pendingCount: number;
  onOpenTracker: () => void;
  onOpenAuth: (role?: UserRole) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPortal,
  onSelectPortal,
  pendingCount,
  onOpenTracker,
  onOpenAuth,
}) => {
  const { currentUser, signOut } = useAuth();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      {/* Clinic Info Sub-Bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1.5 text-teal-400 font-medium">
              <MapPin className="w-3.5 h-3.5" />
              #42, 1st Cross, Near Central Bus Stand, Shivamogga & Bangalore
            </span>
            <span className="hidden md:flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Mon - Sat: 9:30 AM - 7:30 PM (Sunday by Appointment)
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="tel:+919845012345"
              className="flex items-center gap-1.5 text-slate-200 hover:text-teal-300 transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-teal-400" />
              <span className="font-semibold">+91 98450 12345 / 080-26543210</span>
            </a>
            <span className="text-slate-500 hidden sm:inline">|</span>
            <button
              onClick={onOpenTracker}
              className="text-xs text-amber-300 hover:text-amber-200 font-medium flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Search className="w-3 h-3" />
              Track Booking/Service
            </button>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
        {/* Brand */}
        <div
          onClick={() => onSelectPortal('customer')}
          className="flex items-center gap-3.5 cursor-pointer group select-none"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-600 to-teal-800 text-white flex items-center justify-center shadow-md shadow-teal-700/20 group-hover:scale-105 transition-transform">
            <Ear className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight leading-none group-hover:text-teal-800 transition-colors">
                Shiva Ranjani
              </h1>
              <span className="bg-teal-50 text-teal-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-teal-200/60 hidden sm:inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-teal-600" /> Speech & Hearing
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Speech and Hearing Clinic • Certified Audiological Diagnostics & Rehabilitation
            </p>
          </div>
        </div>

        {/* User Account & Portal Switcher */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          {/* User Account Indicator */}
          {currentUser ? (
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs">
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-white text-[11px] ${
                  currentUser.role === 'admin' ? 'bg-rose-600' : 'bg-teal-700'
                }`}
              >
                {currentUser.name.charAt(0)}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <span className="font-bold text-slate-800 block truncate max-w-[120px]">
                  {currentUser.name}
                </span>
                <span
                  className={`text-[10px] font-semibold ${
                    currentUser.role === 'admin' ? 'text-rose-600 font-bold' : 'text-teal-700'
                  }`}
                >
                  {currentUser.role === 'admin' ? 'Staff Admin' : 'Patient Account'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpenAuth(currentUser.role)}
                title="Switch Account or Login"
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('customer')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100 transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-teal-600" /> Sign In
            </button>
          )}

          {/* Portal Switcher */}
          <div className="bg-slate-100 p-1.5 rounded-xl border border-slate-200/80 flex items-center gap-1 shadow-inner">
            <button
              type="button"
              onClick={() => onSelectPortal('customer')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                currentPortal === 'customer'
                  ? 'bg-white text-teal-900 shadow-sm border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <User className={`w-3.5 h-3.5 ${currentPortal === 'customer' ? 'text-teal-600' : 'text-slate-400'}`} />
              Customer
            </button>

            <button
              type="button"
              onClick={() => onSelectPortal('admin')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-all duration-200 cursor-pointer relative ${
                currentPortal === 'admin'
                  ? 'bg-teal-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <ShieldCheck className={`w-3.5 h-3.5 ${currentPortal === 'admin' ? 'text-teal-200' : 'text-slate-400'}`} />
              Admin
              {pendingCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-amber-500 text-slate-950 text-[10px] font-black rounded-full shadow-xs animate-pulse">
                  {pendingCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

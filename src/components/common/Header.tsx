/**
 * Application Header & Navigation Bar
 * Faithfully matches Stitch design with Lanka Metro brand SVG,
 * network health status pill, and responsive tab navigation.
 */

import React from 'react';
import {
  Compass,
  MapPin,
  Radio,
  Bell,
  Bookmark,
  ShieldCheck,
  Fuel,
  Globe,
  Route as RouteIcon,
} from 'lucide-react';
import { VEHICLE_PROFILES } from '../../data/seedTransitData';

export type ActiveTab = 'plan' | 'routes' | 'stops' | 'live' | 'alerts' | 'favorites' | 'admin';
export type Language = 'en' | 'si' | 'ta';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  selectedVehicleId: string;
  setSelectedVehicleId: (id: string) => void;
  activeAlertCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  language,
  setLanguage,
  selectedVehicleId,
  setSelectedVehicleId,
  activeAlertCount = 3,
}) => {
  return (
    <header className="sticky top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Identity */}
          <div
            className="flex items-center gap-3 cursor-pointer select-none"
            onClick={() => setActiveTab('plan')}
          >
            <svg className="h-10 w-auto" viewBox="0 0 160 48" fill="none">
              <rect x="4" y="6" width="36" height="36" rx="10" fill="#006A4E"/>
              <path d="M14 17C14 14.7909 15.7909 13 18 13H26C28.2091 13 30 14.7909 30 17V30C30 31.6569 28.6569 33 27 33H29C29.5523 33 30 33.4477 30 34V35C30 35.5523 29.5523 36 29 36H27C26.4477 36 26 35.5523 26 35V33H18V35C18 35.5523 17.5523 36 17 36H15C14.4477 36 14 35.5523 14 35V34C14 33.4477 14.4477 33 15 33H17C15.3431 33 14 31.6569 14 30V17Z" fill="white"/>
              <rect x="16.5" y="16.5" width="11" height="6.5" rx="1.5" fill="#006A4E"/>
              <circle cx="18" cy="28.5" r="1.5" fill="#006A4E"/>
              <circle cx="26" cy="28.5" r="1.5" fill="#006A4E"/>
              <rect x="20.5" y="27.5" width="3" height="1.5" rx="0.75" fill="#006A4E"/>
              <path d="M7 39L37 39" stroke="#EAB308" stroke-width="2.5" stroke-linecap="round"/>
              <text x="48" y="24" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif" font-size="15" font-weight="800" letter-spacing="-0.5">LANKA METRO</text>
              <text x="48" y="37" fill="#006A4E" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="700" letter-spacing="1.2">COLOMBO TRANSIT</text>
            </svg>
          </div>

          {/* Main Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            <button
              onClick={() => setActiveTab('plan')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'plan'
                  ? 'bg-[#006a4e] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Plan Journey
            </button>

            <button
              onClick={() => setActiveTab('routes')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'routes'
                  ? 'bg-[#006a4e] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Routes
            </button>

            <button
              onClick={() => setActiveTab('stops')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'stops'
                  ? 'bg-[#006a4e] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Nearby Stops
            </button>

            <button
              onClick={() => setActiveTab('live')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'live'
                  ? 'bg-[#006a4e] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Live Network
            </button>

            <button
              onClick={() => setActiveTab('alerts')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all relative ${
                activeTab === 'alerts'
                  ? 'bg-[#006a4e] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Alerts
              {activeAlertCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                  {activeAlertCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('favorites')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'favorites'
                  ? 'bg-[#006a4e] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Saved
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'admin'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Data Admin
            </button>
          </nav>

          {/* Right Status Pill & Language Controls */}
          <div className="flex items-center gap-3">
            {/* Colombo Network Health Pill */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-xs font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
              </span>
              <span className="font-semibold text-[11px] tracking-wide">
                Colombo Network: Normal Operations
              </span>
            </div>

            {/* Language Switcher */}
            <div className="flex items-center bg-slate-100 rounded-lg p-0.5 text-xs font-semibold text-slate-700">
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-0.5 rounded transition-colors ${
                  language === 'en' ? 'bg-[#006a4e] text-white shadow-xs' : 'hover:text-slate-900'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('si')}
                className={`px-2 py-0.5 rounded transition-colors ${
                  language === 'si' ? 'bg-[#006a4e] text-white shadow-xs' : 'hover:text-slate-900'
                }`}
              >
                SI
              </button>
              <button
                onClick={() => setLanguage('ta')}
                className={`px-2 py-0.5 rounded transition-colors ${
                  language === 'ta' ? 'bg-[#006a4e] text-white shadow-xs' : 'hover:text-slate-900'
                }`}
              >
                TA
              </button>
            </div>

            {/* Fuel Profile Quick Selector */}
            <div className="hidden lg:flex items-center bg-slate-100 rounded-lg p-1 text-xs" title="Fallback vehicle fuel efficiency">
              <Fuel className="w-3.5 h-3.5 text-amber-600 ml-1 mr-1" />
              <select
                value={selectedVehicleId}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
                className="bg-transparent text-slate-700 font-medium focus:outline-none pr-1 cursor-pointer"
              >
                {VEHICLE_PROFILES.map((v) => (
                  <option key={v.id} value={v.id} className="bg-white text-slate-900">
                    {v.name.split(' (')[0]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

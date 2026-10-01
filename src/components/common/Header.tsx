/**
 * Application Header & Navigation Bar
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
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Identity */}
          <div
            className="flex items-center gap-2.5 cursor-pointer group"
            onClick={() => setActiveTab('plan')}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-amber-500 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <span className="text-xl">🚌</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-blue-200 bg-clip-text text-transparent">
                  Lanka Metro
                </span>
                <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                  LMT
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
                Colombo Metropolitan Transit & Journey Planner
              </p>
            </div>
          </div>

          {/* Main Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-800/60 p-1 rounded-xl border border-slate-700/60">
            <button
              onClick={() => setActiveTab('plan')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'plan'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Plan Journey</span>
            </button>

            <button
              onClick={() => setActiveTab('routes')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'routes'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <RouteIcon className="w-4 h-4" />
              <span>Metro Routes</span>
            </button>

            <button
              onClick={() => setActiveTab('stops')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'stops'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>Nearby Stops</span>
            </button>

            <button
              onClick={() => setActiveTab('live')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'live'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>Live Map</span>
            </button>

            <button
              onClick={() => setActiveTab('alerts')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all relative ${
                activeTab === 'alerts'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>Alerts</span>
              {activeAlertCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('favorites')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'favorites'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>Saved</span>
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'admin'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
              title="Transit GIS & Data Verification Dashboard"
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Admin</span>
            </button>
          </nav>

          {/* Quick Settings: Language & Vehicle */}
          <div className="flex items-center gap-2">
            {/* Language Selector */}
            <div className="relative flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700">
              <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-transparent text-xs text-slate-200 font-medium focus:outline-none pr-1 cursor-pointer"
                title="Select Language"
              >
                <option value="en" className="bg-slate-800 text-white">EN</option>
                <option value="si" className="bg-slate-800 text-white">සිංහල</option>
                <option value="ta" className="bg-slate-800 text-white">தமிழ்</option>
              </select>
            </div>

            {/* Vehicle Profile Selector for Driving Fuel Cost Fallback */}
            <div className="hidden lg:flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700" title="Vehicle Fuel Preset for Driving Fallback">
              <Fuel className="w-3.5 h-3.5 text-amber-400 ml-1.5 mr-1" />
              <select
                value={selectedVehicleId}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
                className="bg-transparent text-xs text-slate-200 font-medium focus:outline-none pr-2 cursor-pointer max-w-[140px] truncate"
              >
                {VEHICLE_PROFILES.map((v) => (
                  <option key={v.id} value={v.id} className="bg-slate-800 text-white">
                    {v.name.split(' (')[0]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-slate-800/80 text-[11px]">
          <button
            onClick={() => setActiveTab('plan')}
            className={`flex flex-col items-center gap-1 font-medium ${
              activeTab === 'plan' ? 'text-blue-400' : 'text-slate-400'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Plan</span>
          </button>
          <button
            onClick={() => setActiveTab('routes')}
            className={`flex flex-col items-center gap-1 font-medium ${
              activeTab === 'routes' ? 'text-blue-400' : 'text-slate-400'
            }`}
          >
            <RouteIcon className="w-4 h-4" />
            <span>Routes</span>
          </button>
          <button
            onClick={() => setActiveTab('stops')}
            className={`flex flex-col items-center gap-1 font-medium ${
              activeTab === 'stops' ? 'text-blue-400' : 'text-slate-400'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Nearby</span>
          </button>
          <button
            onClick={() => setActiveTab('live')}
            className={`flex flex-col items-center gap-1 font-medium ${
              activeTab === 'live' ? 'text-emerald-400' : 'text-slate-400'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>Live</span>
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`flex flex-col items-center gap-1 font-medium relative ${
              activeTab === 'alerts' ? 'text-blue-400' : 'text-slate-400'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Alerts</span>
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center gap-1 font-medium ${
              activeTab === 'admin' ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Admin</span>
          </button>
        </div>
      </div>
    </header>
  );
};

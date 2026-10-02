/**
 * Application Header & Navigation Bar
 * Production design with Lanka Metro brand SVG, real-time health indicator,
 * multi-lingual navigation, and System Diagnostics modal.
 */

import React, { useState } from 'react';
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
  Activity,
  X,
  Menu,
  CheckCircle2,
  Database,
  ExternalLink,
  ChevronRight,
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
  isMobileMenuOpen?: boolean;
  setIsMobileMenuOpen?: (open: boolean) => void;
  onOpenReportModal?: () => void;
}

const NAV_LABELS: Record<Language, Record<string, string>> = {
  en: {
    plan: 'Plan Journey',
    routes: 'Corridors & Lines',
    stops: 'Nearby Stops',
    live: 'Live Fleet',
    alerts: 'Alerts',
    favorites: 'Saved Places',
    normalOps: 'Colombo Network: Normal Operations',
  },
  si: {
    plan: 'ගමන් සැලසුම',
    routes: 'ධාවන මාර්ග',
    stops: 'ළඟම නැවතුම්',
    live: 'සජීවී සිතියම',
    alerts: 'නිවේදන',
    favorites: 'සුරැකි ස්ථාන',
    normalOps: 'කොළඹ ප්‍රවාහන ජාලය: සාමාන්‍ය ධාවනය',
  },
  ta: {
    plan: 'பயணத் திட்டம்',
    routes: 'வழித்தடங்கள்',
    stops: 'நிறுத்தங்கள்',
    live: 'நேரலை பேருந்துகள்',
    alerts: 'அறிவிப்புகள்',
    favorites: 'சேமித்தவை',
    normalOps: 'கொழும்பு போக்குவரத்து: சீரானது',
  },
};

const NAV_DESCRIPTIONS: Record<Language, Record<string, string>> = {
  en: {
    plan: 'Quickest routes, staged fares & driving comparison',
    routes: '7 arterial LMT bus lines & halt sequences',
    stops: 'Find closest stations within walking distance',
    live: 'Real-time GPS vehicle positions & speed',
    alerts: 'Operational notices & service advisories',
    favorites: '1-tap access to Home, Work & Uni places',
    admin: 'Stop GIS verification & GTFS diagnostics',
  },
  si: {
    plan: 'කොළඹ ගමන් මාර්ග සැලසුම්කරු හා ඉන්ධන සංසන්දනය',
    routes: 'ධාවන මාර්ග 7, කාලසටහන් හා නැවතුම් පෙළ',
    stops: 'ඔබ සිටින තැනට ආසන්නතම බස් නැවතුම්',
    live: 'සජීවී බස් ධාවනය, වේගය හා මගී ධාරිතාව',
    alerts: 'මාර්ග බාධා හා සේවා නිවේදන',
    favorites: 'නිතර යන ගමන් හා සුරැකි ස්ථාන',
    admin: 'දත්ත හා සිතියම් පාලක පුවරුව',
  },
  ta: {
    plan: 'கொழும்பு பயணத் திட்டமிடல் மற்றும் எரிபொருள் ஒப்பீடு',
    routes: '7 வழித்தடங்கள், நேர அட்டவணைகள் மற்றும் நிறுத்தங்கள்',
    stops: 'உங்கள் இருப்பிடத்திற்கு அருகிலுள்ள நிறுத்தங்கள்',
    live: 'நேரலை பேருந்து கண்காணிப்பு மற்றும் வேகம்',
    alerts: 'செயல்பாட்டு அறிவிப்புகள் மற்றும் தாமதங்கள்',
    favorites: 'அடிக்கடி செல்லும் இடங்கள் மற்றும் சேமித்தவை',
    admin: 'ஜிஐஎஸ் தரவு நிர்வாகம் மற்றும் சரிபார்ப்பு',
  },
};

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  language,
  setLanguage,
  selectedVehicleId,
  setSelectedVehicleId,
  activeAlertCount = 2,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  onOpenReportModal,
}) => {
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [localMobileOpen, setLocalMobileOpen] = useState(false);

  const mobileOpen = isMobileMenuOpen !== undefined ? isMobileMenuOpen : localMobileOpen;
  const setMobileOpen = setIsMobileMenuOpen || setLocalMobileOpen;

  const labels = NAV_LABELS[language] || NAV_LABELS.en;
  const descriptions = NAV_DESCRIPTIONS[language] || NAV_DESCRIPTIONS.en;

  const handleNavClick = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileOpen(false);
  };

  const featureItems: {
    id: ActiveTab;
    label: string;
    desc: string;
    icon: React.ReactNode;
    color: string;
    badge?: React.ReactNode;
  }[] = [
    {
      id: 'plan',
      label: labels.plan,
      desc: descriptions.plan,
      icon: <Compass className="w-5 h-5 text-emerald-700" />,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      id: 'routes',
      label: labels.routes,
      desc: descriptions.routes,
      icon: <RouteIcon className="w-5 h-5 text-blue-700" />,
      color: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
      id: 'stops',
      label: labels.stops,
      desc: descriptions.stops,
      icon: <MapPin className="w-5 h-5 text-sky-700" />,
      color: 'bg-sky-50 text-sky-700 border-sky-200',
    },
    {
      id: 'live',
      label: labels.live,
      desc: descriptions.live,
      icon: <Radio className="w-5 h-5 text-teal-700" />,
      color: 'bg-teal-50 text-teal-700 border-teal-200',
      badge: (
        <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
          <span>LIVE</span>
        </span>
      ),
    },
    {
      id: 'alerts',
      label: labels.alerts,
      desc: descriptions.alerts,
      icon: <Bell className="w-5 h-5 text-amber-700" />,
      color: 'bg-amber-50 text-amber-700 border-amber-200',
      badge: activeAlertCount > 0 ? (
        <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px] font-black">
          {activeAlertCount}
        </span>
      ) : undefined,
    },
    {
      id: 'favorites',
      label: labels.favorites,
      desc: descriptions.favorites,
      icon: <Bookmark className="w-5 h-5 text-purple-700" />,
      color: 'bg-purple-50 text-purple-700 border-purple-200',
    },
    {
      id: 'admin',
      label: 'GIS Data Admin',
      desc: descriptions.admin,
      icon: <Database className="w-5 h-5 text-indigo-700" />,
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      badge: (
        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-mono">
          GTFS
        </span>
      ),
    },
  ];

  return (
    <>
      <header className="sticky top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Identity */}
            <div
              className="flex items-center gap-3 cursor-pointer select-none"
              onClick={() => handleNavClick('plan')}
            >
              <svg className="h-9 sm:h-10 w-auto shrink-0" viewBox="0 0 160 48" fill="none">
                <rect x="4" y="6" width="36" height="36" rx="10" fill="#006A4E"/>
                <path d="M14 17C14 14.7909 15.7909 13 18 13H26C28.2091 13 30 14.7909 30 17V30C30 31.6569 28.6569 33 27 33H29C29.5523 33 30 33.4477 30 34V35C30 35.5523 29.5523 36 29 36H27C26.4477 36 26 35.5523 26 35V33H18V35C18 35.5523 17.5523 36 17 36H15C14.4477 36 14 35.5523 14 35V34C14 33.4477 14.4477 33 15 33H17C15.3431 33 14 31.6569 14 30V17Z" fill="white"/>
                <rect x="16.5" y="16.5" width="11" height="6.5" rx="1.5" fill="#006A4E"/>
                <circle cx="18" cy="28.5" r="1.5" fill="#006A4E"/>
                <circle cx="26" cy="28.5" r="1.5" fill="#006A4E"/>
                <rect x="20.5" y="27.5" width="3" height="1.5" rx="0.75" fill="#006A4E"/>
                <path d="M7 39L37 39" stroke="#EAB308" strokeWidth="2.5" strokeLinecap="round"/>
                <text x="48" y="24" fill="#0F172A" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="15" fontWeight="800" letterSpacing="-0.5">LANKA METRO</text>
                <text x="48" y="37" fill="#006A4E" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fontWeight="700" letterSpacing="1.2">COLOMBO TRANSIT</text>
              </svg>
            </div>

            {/* Main Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              <button
                onClick={() => handleNavClick('plan')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'plan'
                    ? 'bg-[#006a4e] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {labels.plan}
              </button>

              <button
                onClick={() => handleNavClick('routes')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'routes'
                    ? 'bg-[#006a4e] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {labels.routes}
              </button>

              <button
                onClick={() => handleNavClick('stops')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'stops'
                    ? 'bg-[#006a4e] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {labels.stops}
              </button>

              <button
                onClick={() => handleNavClick('live')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'live'
                    ? 'bg-[#006a4e] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {labels.live}
              </button>

              <button
                onClick={() => handleNavClick('alerts')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all relative ${
                  activeTab === 'alerts'
                    ? 'bg-[#006a4e] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {labels.alerts}
                {activeAlertCount > 0 && (
                  <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black">
                    {activeAlertCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => handleNavClick('favorites')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'favorites'
                    ? 'bg-[#006a4e] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {labels.favorites}
              </button>
            </nav>

            {/* Right Status Pill & Language Controls */}
            <div className="flex items-center gap-2">
              {/* Colombo Network Health Pill (Clickable for Diagnostics) */}
              <button
                onClick={() => setShowDiagnostics(true)}
                className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100/80 text-emerald-800 border border-emerald-200/80 text-xs font-medium transition-colors"
                title="View Network Health & GTFS Data Diagnostics"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
                </span>
                <span className="font-bold text-[11px] tracking-tight">
                  {labels.normalOps}
                </span>
              </button>

              {/* Language Switcher (Visible on desktop & tablet) */}
              <div className="hidden sm:flex items-center bg-slate-100 rounded-xl p-0.5 text-xs font-bold text-slate-700">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-2 py-0.5 rounded-lg transition-colors ${
                    language === 'en' ? 'bg-[#006a4e] text-white shadow-2xs' : 'hover:text-slate-900'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('si')}
                  className={`px-2 py-0.5 rounded-lg transition-colors ${
                    language === 'si' ? 'bg-[#006a4e] text-white shadow-2xs' : 'hover:text-slate-900'
                  }`}
                >
                  සිං
                </button>
                <button
                  onClick={() => setLanguage('ta')}
                  className={`px-2 py-0.5 rounded-lg transition-colors ${
                    language === 'ta' ? 'bg-[#006a4e] text-white shadow-2xs' : 'hover:text-slate-900'
                  }`}
                >
                  தமிழ்
                </button>
              </div>

              {/* Fuel Profile Quick Selector (XL Desktop) */}
              <div className="hidden xl:flex items-center bg-slate-100 rounded-xl p-1 text-xs" title="Fallback vehicle fuel efficiency profile">
                <Fuel className="w-3.5 h-3.5 text-amber-600 ml-1 mr-1" />
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="bg-transparent text-slate-800 font-semibold focus:outline-none pr-1 cursor-pointer"
                >
                  {VEHICLE_PROFILES.map((v) => (
                    <option key={v.id} value={v.id} className="bg-white text-slate-900 font-medium">
                      {v.name.split(' (')[0]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Mobile Hamburger Menu Toggle Button (Visible on screens < lg) */}
              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-all focus:outline-none focus:ring-2 focus:ring-[#006a4e] active:scale-95 flex items-center justify-center relative"
                aria-label={mobileOpen ? 'Close menu' : 'Open feature pages menu'}
              >
                {mobileOpen ? (
                  <X className="w-6 h-6 text-slate-900" />
                ) : (
                  <>
                    <Menu className="w-6 h-6 text-slate-900" />
                    {activeAlertCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white"></span>
                    )}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer for Feature Pages */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          {/* Backdrop Blur Overlay */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setMobileOpen(false)}
          />

          {/* Slide-over Drawer Panel */}
          <div className="fixed inset-y-0 right-0 w-full max-w-xs sm:max-w-sm bg-white shadow-2xl flex flex-col justify-between overflow-y-auto border-l border-slate-200 z-[101] animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#006a4e] flex items-center justify-center text-white text-lg font-bold shadow-xs">
                  🚌
                </div>
                <div>
                  <h2 className="font-extrabold text-slate-900 text-sm tracking-tight leading-tight">
                    Lanka Metro Transit
                  </h2>
                  <p className="text-[11px] text-emerald-800 font-semibold">Greater Colombo Network</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body: Network Status + Feature Pages List */}
            <div className="flex-1 p-4 space-y-4 overflow-y-auto">
              {/* Network Status Card */}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setShowDiagnostics(true);
                }}
                className="w-full p-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100/70 border border-emerald-200/80 flex items-center justify-between text-left transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
                  </span>
                  <div>
                    <span className="font-extrabold text-xs text-emerald-950 block">
                      Colombo Network: Normal
                    </span>
                    <span className="text-[11px] text-emerald-700">102 Stations • 7 Corridors Active</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-emerald-600 shrink-0" />
              </button>

              {/* Feature Pages Navigation Items */}
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 px-1 mb-2">
                  Feature Pages
                </div>
                <div className="space-y-1.5">
                  {featureItems.map((item) => {
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`w-full p-3 rounded-2xl text-left transition-all flex items-center justify-between ${
                          isActive
                            ? 'bg-[#006a4e] text-white shadow-md'
                            : 'bg-white hover:bg-slate-50 border border-slate-100 text-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                              isActive ? 'bg-white/20 border-white/30 text-white' : item.color
                            }`}
                          >
                            {item.icon}
                          </div>
                          <div>
                            <div className={`font-bold text-xs ${isActive ? 'text-white' : 'text-slate-900'}`}>
                              {item.label}
                            </div>
                            <div
                              className={`text-[11px] line-clamp-1 ${
                                isActive ? 'text-emerald-100' : 'text-slate-400'
                              }`}
                            >
                              {item.desc}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {item.badge}
                          <ChevronRight
                            className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Language Switcher in Mobile Drawer */}
              <div className="pt-2 border-t border-slate-100">
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 px-1 mb-2 flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  <span>Language / භාෂාව / மொழி</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      language === 'en'
                        ? 'bg-[#006a4e] text-white shadow-xs'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('si')}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      language === 'si'
                        ? 'bg-[#006a4e] text-white shadow-xs'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    සිංහල
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('ta')}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      language === 'ta'
                        ? 'bg-[#006a4e] text-white shadow-xs'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    தமிழ்
                  </button>
                </div>
              </div>

              {/* Private Fuel Profile in Mobile Drawer */}
              <div className="pt-2 border-t border-slate-100">
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 px-1 mb-2 flex items-center gap-1">
                  <Fuel className="w-3 h-3 text-amber-600" />
                  <span>Driving Fallback Vehicle</span>
                </div>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#006a4e]"
                >
                  {VEHICLE_PROFILES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/70 space-y-2">
              {onOpenReportModal && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenReportModal();
                  }}
                  className="w-full py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>⚠️ Report Transit or Stop Issue</span>
                </button>
              )}
              <div className="text-[10px] text-slate-400 text-center">
                Lanka Metro Transit Network • Oct 2026 Production GTFS
              </div>
            </div>
          </div>
        </div>
      )}

      {/* System Diagnostics & Telemetry Modal */}
      {showDiagnostics && (
        <div className="fixed inset-0 z-[3000] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">
                    System Health & GIS Diagnostics
                  </h3>
                  <p className="text-[11px] text-slate-500">Lanka Metro Transit Telemetry Status</p>
                </div>
              </div>
              <button
                onClick={() => setShowDiagnostics(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-between">
                <div>
                  <span className="font-bold text-emerald-950">GTFS & Schedule Data</span>
                  <div className="text-[11px] text-emerald-700">All 102 Metro Stations Verified & Road-Snapped</div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 font-bold text-[10px]">
                  100% ONLINE
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900">7 Active Metro Corridors</span>
                  <div className="text-[11px] text-slate-500">CM01, CM02, CM03, CM04, CM05, CM06, CM08*</div>
                </div>
                <span className="font-mono text-slate-600 text-xs">Full Geometries Loaded</span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900">CEYPETCO Fuel Tariff Reference</span>
                  <div className="text-[11px] text-slate-500">Petrol 92: Rs. 311/L • Auto Diesel: Rs. 283/L</div>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">Oct 2026</span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900">Live GPS Fleet Telemetry</span>
                  <div className="text-[11px] text-slate-500">Simulated GTFS-RT position feed updating every 5s</div>
                </div>
                <span className="flex items-center gap-1 text-emerald-600 font-bold text-[11px]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  Active
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <button
                onClick={() => {
                  setShowDiagnostics(false);
                  setActiveTab('admin');
                }}
                className="text-slate-600 hover:text-slate-900 font-bold flex items-center gap-1.5 underline"
              >
                <Database className="w-3.5 h-3.5" />
                <span>Open GIS Database Admin Console</span>
              </button>

              <button
                onClick={() => setShowDiagnostics(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

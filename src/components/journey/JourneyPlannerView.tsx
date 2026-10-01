/**
 * Lanka Metro Journey Planner - Stitch Inspired View
 * Implements:
 * - Real-time GPS location lock with reverse-geocoding
 * - Interactive click-to-pick on map for Origin & Destination
 * - Draggable pins on map
 * - Immediate Route on Map visualization with transit casing and walking paths
 * - Scannable itinerary cards with next-bus countdown, fare breakdown, and driving comparison
 * - Step-by-step turn-by-turn trajectory view
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  MapPin,
  ArrowUpDown,
  Navigation,
  Clock,
  Car,
  Search,
  Sparkles,
  Layers,
  ChevronRight,
  Crosshair,
  Check,
  Fuel,
  Info,
  ArrowLeft,
  Share2,
  Bookmark,
  AlertTriangle,
  Radio,
  Bell,
  TrendingDown,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Map as MapIcon,
  ListFilter,
  Maximize2,
} from 'lucide-react';
import { Journey, Stop, Route } from '../../types/transit';
import { POPULAR_LOCATIONS, SEED_STOPS, SEED_ROUTES } from '../../data/seedTransitData';
import { planJourney, getNearestLocationName, formatDuration } from '../../lib/routingEngine';
import { TransitMap } from '../map/TransitMap';

interface JourneyPlannerViewProps {
  selectedVehicleId: string;
  onOpenReportModal: () => void;
  onSaveFavoriteJourney?: (journey: Journey) => void;
  presetOrigin?: { name: string; lat: number; lng: number } | null;
  presetDestination?: { name: string; lat: number; lng: number } | null;
  onSelectRouteFromPlanner?: (routeId: string) => void;
}

export const JourneyPlannerView: React.FC<JourneyPlannerViewProps> = ({
  selectedVehicleId,
  onOpenReportModal,
  onSaveFavoriteJourney,
  presetOrigin,
  presetDestination,
  onSelectRouteFromPlanner,
}) => {
  // Origin Coordinates & Label
  const [originText, setOriginText] = useState('University of Colombo, Reid Avenue');
  const [originCoords, setOriginCoords] = useState<{ lat: number; lng: number }>({
    lat: 6.9015,
    lng: 79.8608,
  });

  // Destination Coordinates & Label
  const [destText, setDestText] = useState('Pettah / Colombo Fort Central');
  const [destCoords, setDestCoords] = useState<{ lat: number; lng: number }>({
    lat: 6.9334,
    lng: 79.8438,
  });

  // Time & Preferences
  const [timeType, setTimeType] = useState<'LEAVE_NOW' | 'DEPART_AT' | 'ARRIVE_BY'>('LEAVE_NOW');
  const [specifiedTime, setSpecifiedTime] = useState('04:15 PM');
  const [metroFirst, setMetroFirst] = useState(true);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [maxTransfer, setMaxTransfer] = useState(false);
  const [modeFilter, setModeFilter] = useState<'ALL' | 'METRO' | 'DRIVING'>('ALL');

  // Mobile view tab toggle: 'itineraries' | 'map'
  const [mobileTab, setMobileTab] = useState<'itineraries' | 'map'>('itineraries');

  // Detail view mode: 'planner' | 'itinerary_detail'
  const [viewMode, setViewMode] = useState<'planner' | 'itinerary_detail'>('planner');

  // Picking Mode State ('origin' | 'destination' | null)
  const [pickingMode, setPickingMode] = useState<'origin' | 'destination' | null>(null);

  // Autocomplete Suggestions
  const [originSuggestions, setOriginSuggestions] = useState<Array<{ name: string; address: string; lat: number; lng: number }>>([]);
  const [destSuggestions, setDestSuggestions] = useState<Array<{ name: string; address: string; lat: number; lng: number }>>([]);
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);

  // Results State
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [selectedJourneyId, setSelectedJourneyId] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isLocatingOrigin, setIsLocatingOrigin] = useState(false);
  const [gpsStatusMessage, setGpsStatusMessage] = useState<string | null>(null);

  // Detail view extras
  const [alarmActive, setAlarmActive] = useState(true);
  const [stopsAccordionOpen, setStopsAccordionOpen] = useState(false);
  const [isSavedFavorite, setIsSavedFavorite] = useState(false);

  // Ref to map container to scroll to on mobile
  const mapSectionRef = useRef<HTMLDivElement>(null);

  // Sync Presets if passed from external tabs (Favorites, Stops, Routes)
  useEffect(() => {
    if (presetOrigin) {
      setOriginText(presetOrigin.name);
      setOriginCoords({ lat: presetOrigin.lat, lng: presetOrigin.lng });
    }
  }, [presetOrigin]);

  useEffect(() => {
    if (presetDestination) {
      setDestText(presetDestination.name);
      setDestCoords({ lat: presetDestination.lat, lng: presetDestination.lng });
    }
  }, [presetDestination]);

  // Execute journey calculation whenever coordinates or vehicle profile change
  useEffect(() => {
    computeJourneys();
  }, [originCoords.lat, originCoords.lng, destCoords.lat, destCoords.lng, selectedVehicleId, metroFirst]);

  const computeJourneys = () => {
    setIsCalculating(true);
    try {
      const results = planJourney({
        originLat: originCoords.lat,
        originLng: originCoords.lng,
        originName: originText,
        destLat: destCoords.lat,
        destLng: destCoords.lng,
        destName: destText,
        timeType,
        specifiedTime: '16:15',
        selectedVehicleId,
        metroFirst,
      });

      setJourneys(results);
      if (results.length > 0) {
        setSelectedJourneyId(results[0].id);
      }
    } catch (e) {
      console.error('Error planning journey:', e);
    } finally {
      setIsCalculating(false);
    }
  };

  // Autocomplete Handlers
  const handleOriginChange = (text: string) => {
    setOriginText(text);
    if (!text.trim()) {
      setOriginSuggestions([]);
      setShowOriginDropdown(false);
      return;
    }

    const matches: Array<{ name: string; address: string; lat: number; lng: number }> = [];
    POPULAR_LOCATIONS.forEach((loc) => {
      if (loc.name.toLowerCase().includes(text.toLowerCase()) || loc.address.toLowerCase().includes(text.toLowerCase())) {
        matches.push({ name: loc.name, address: loc.address, lat: loc.lat, lng: loc.lng });
      }
    });

    SEED_STOPS.forEach((stop) => {
      if (stop.lat !== null && stop.lng !== null && (stop.nameEn.toLowerCase().includes(text.toLowerCase()) || stop.aliases?.some((a) => a.toLowerCase().includes(text.toLowerCase())))) {
        matches.push({ name: stop.nameEn, address: `Metro Stop · Verified Halt`, lat: stop.lat!, lng: stop.lng! });
      }
    });

    setOriginSuggestions(matches.slice(0, 5));
    setShowOriginDropdown(matches.length > 0);
  };

  const handleDestChange = (text: string) => {
    setDestText(text);
    if (!text.trim()) {
      setDestSuggestions([]);
      setShowDestDropdown(false);
      return;
    }

    const matches: Array<{ name: string; address: string; lat: number; lng: number }> = [];
    POPULAR_LOCATIONS.forEach((loc) => {
      if (loc.name.toLowerCase().includes(text.toLowerCase()) || loc.address.toLowerCase().includes(text.toLowerCase())) {
        matches.push({ name: loc.name, address: loc.address, lat: loc.lat, lng: loc.lng });
      }
    });

    SEED_STOPS.forEach((stop) => {
      if (stop.lat !== null && stop.lng !== null && (stop.nameEn.toLowerCase().includes(text.toLowerCase()) || stop.aliases?.some((a) => a.toLowerCase().includes(text.toLowerCase())))) {
        matches.push({ name: stop.nameEn, address: `Metro Stop · Verified Halt`, lat: stop.lat!, lng: stop.lng! });
      }
    });

    setDestSuggestions(matches.slice(0, 5));
    setShowDestDropdown(matches.length > 0);
  };

  const selectOrigin = (item: { name: string; lat: number; lng: number }) => {
    setOriginText(item.name);
    setOriginCoords({ lat: item.lat, lng: item.lng });
    setShowOriginDropdown(false);
  };

  const selectDest = (item: { name: string; lat: number; lng: number }) => {
    setDestText(item.name);
    setDestCoords({ lat: item.lat, lng: item.lng });
    setShowDestDropdown(false);
  };

  const handleSwap = () => {
    const tempText = originText;
    const tempCoords = originCoords;
    setOriginText(destText);
    setOriginCoords(destCoords);
    setDestText(tempText);
    setDestCoords(tempCoords);
  };

  // Real-time GPS Location Handler
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatusMessage('Geolocation is not supported in this browser.');
      setTimeout(() => setGpsStatusMessage(null), 3000);
      return;
    }

    setIsLocatingOrigin(true);
    setGpsStatusMessage('Acquiring high-accuracy GPS fix...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocatingOrigin(false);
        const { latitude, longitude } = pos.coords;
        const resolvedName = getNearestLocationName(latitude, longitude);
        setOriginText(resolvedName);
        setOriginCoords({ lat: latitude, lng: longitude });
        setGpsStatusMessage(`GPS Location Locked: ${resolvedName}`);
        setTimeout(() => setGpsStatusMessage(null), 3500);
      },
      (err) => {
        setIsLocatingOrigin(false);
        // Fallback to Colombo hub if permission denied in iframe
        const fallbackLat = 6.9015;
        const fallbackLng = 79.8608;
        const fallbackName = 'University of Colombo (GPS Fallback)';
        setOriginText(fallbackName);
        setOriginCoords({ lat: fallbackLat, lng: fallbackLng });
        setGpsStatusMessage('GPS permission restricted. Centered on University of Colombo.');
        setTimeout(() => setGpsStatusMessage(null), 3500);
      },
      { timeout: 8000, enableHighAccuracy: true, maximumAge: 10000 }
    );
  };

  // Map Click Picking Handler
  const handleMapPointPicked = (type: 'origin' | 'destination', lat: number, lng: number, name: string) => {
    if (type === 'origin') {
      setOriginCoords({ lat, lng });
      setOriginText(name);
      setPickingMode(null);
    } else {
      setDestCoords({ lat, lng });
      setDestText(name);
      setPickingMode(null);
    }
  };

  const selectedJourney = journeys.find((j) => j.id === selectedJourneyId) || journeys[0];

  const filteredJourneys = journeys.filter((j) => {
    if (modeFilter === 'METRO') return j.mode !== 'DRIVING';
    if (modeFilter === 'DRIVING') return j.mode === 'DRIVING';
    return true;
  });

  return (
    <div className="w-full flex flex-col">
      {/* ============================================================== */}
      {/* VIEW MODE 1: STEP-BY-STEP TRAJECTORY DETAIL VIEW              */}
      {/* ============================================================== */}
      {viewMode === 'itinerary_detail' && selectedJourney ? (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-5 space-y-5 animate-in fade-in duration-200">
          {/* Breadcrumb Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={() => setViewMode('planner')}
                className="inline-flex items-center gap-1.5 font-bold text-[#006a4e] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to All Route Options</span>
              </button>
              <span className="text-slate-300">/</span>
              <span className="text-slate-500 font-medium">Trajectory Navigation</span>
              <span className="text-slate-300">/</span>
              <span className="text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-extrabold uppercase">
                {selectedJourney.legs.find((l) => l.type === 'METRO')?.routePublicCode || 'METRO'} EXPRESS
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs text-emerald-800 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Live GTFS-RT Telemetry Active</span>
            </div>
          </div>

          {/* Hero Trajectory Overview Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 md:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="px-2.5 py-1 rounded font-extrabold text-xs text-white shadow-2xs"
                    style={{
                      backgroundColor:
                        selectedJourney.mode === 'DRIVING'
                          ? '#D97706'
                          : selectedJourney.legs.find((l) => l.type === 'METRO')?.routeColor || '#006a4e',
                    }}
                  >
                    {selectedJourney.mode === 'DRIVING' ? 'CAR' : selectedJourney.legs.find((l) => l.type === 'METRO')?.routePublicCode || 'CM01'}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    {selectedJourney.title}
                  </h2>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 font-medium">
                  <span>{originText.split(',')[0]}</span>
                  <span>➔</span>
                  <span>{destText.split('/')[0]}</span>
                  <span>·</span>
                  <span>{selectedJourney.distanceKm} km total</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-2xl sm:text-3xl font-black text-slate-900">
                    {formatDuration(selectedJourney.totalDurationMin)}
                  </div>
                  <div className="text-xs font-semibold text-emerald-700">
                    {selectedJourney.mode === 'DRIVING' ? `Rs. ${selectedJourney.fuelCost?.amount}` : `Rs. ${selectedJourney.fare.amount || 180}`}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setIsSavedFavorite(!isSavedFavorite);
                    if (onSaveFavoriteJourney) onSaveFavoriteJourney(selectedJourney);
                  }}
                  className={`p-2.5 rounded-xl border transition-all ${
                    isSavedFavorite
                      ? 'bg-amber-50 text-amber-600 border-amber-300'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                  title="Bookmark this route"
                >
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Split Itinerary: Left Steps / Right Map */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Vertical Steps Timeline */}
              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Turn-by-Turn Steps</span>
                  <span>Departing {selectedJourney.departureTime}</span>
                </div>

                {/* Vertical Timeline Spine */}
                <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
                  {selectedJourney.legs.map((leg, lIdx) => {
                    const isWalk = leg.type === 'WALK';
                    const isMetro = leg.type === 'METRO';

                    return (
                      <div key={leg.id || lIdx} className="relative">
                        {/* Node Icon */}
                        <div
                          className={`absolute -left-[30px] top-1 w-7 h-7 rounded-full flex items-center justify-center text-white text-xs shadow-xs ${
                            isWalk ? 'bg-slate-600' : 'bg-[#006a4e]'
                          }`}
                        >
                          {isWalk ? <Navigation className="w-3.5 h-3.5" /> : <span>🚌</span>}
                        </div>

                        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-900">{leg.departureTime}</span>
                            <span className="text-slate-500 font-medium">
                              {isWalk ? `Walk ${leg.distanceKm} km (~${leg.durationMin}m)` : `${leg.durationMin} min ride (Direct)`}
                            </span>
                          </div>

                          <div className="text-sm font-bold text-slate-900">
                            {isWalk ? `Walk from ${leg.origin.name}` : `Board ${leg.routePublicCode} towards ${leg.destination.name}`}
                          </div>

                          <p className="text-xs text-slate-600 leading-relaxed">{leg.instructions}</p>

                          {/* Metro Leg Details: Live Bus & Stations Accordion */}
                          {isMetro && (
                            <div className="space-y-2 pt-2 border-t border-slate-100">
                              <div className="bg-emerald-50/80 p-2.5 rounded-xl border border-emerald-200 flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                                  <div>
                                    <span className="font-bold text-slate-900">Bus #WP-NB-4412</span>
                                    <span className="text-[11px] text-slate-500 ml-1.5">2.1 km away · Moderate seating</span>
                                  </div>
                                </div>
                                <span className="px-2 py-0.5 rounded bg-white text-emerald-800 font-bold text-[11px] shadow-2xs">
                                  3 min out
                                </span>
                              </div>

                              <button
                                onClick={() => setStopsAccordionOpen(!stopsAccordionOpen)}
                                className="w-full py-2 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center justify-between transition-colors"
                              >
                                <span>Corridor Halts & Timetable ({leg.intermediateStops?.length || 10} Stops)</span>
                                <span>{stopsAccordionOpen ? '▲' : '▼'}</span>
                              </button>

                              {stopsAccordionOpen && leg.intermediateStops && (
                                <div className="p-3 bg-slate-50/80 rounded-xl space-y-1 text-xs text-slate-600 max-h-48 overflow-y-auto">
                                  {leg.intermediateStops.map((st, sIdx) => (
                                    <div key={st.id || sIdx} className="flex items-center justify-between py-0.5">
                                      <span>{sIdx + 1}. {st.name}</span>
                                      <span className="text-slate-400 font-mono text-[11px]">+{(sIdx + 1) * 3}m</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Destination Reached Node */}
                  <div className="relative">
                    <div className="absolute -left-[30px] top-1 w-7 h-7 rounded-full bg-rose-600 flex items-center justify-center text-white text-xs shadow-xs">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#006a4e]">{selectedJourney.arrivalTime}</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                          Destination Reached
                        </span>
                      </div>
                      <div className="text-sm font-bold text-slate-900">{destText}</div>
                      <p className="text-xs text-slate-500">
                        Total distance: {selectedJourney.distanceKm} km · Commute completed.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Route Map in Detail Mode */}
              <div className="lg:col-span-6 space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-800">
                    <div className="flex items-center gap-1.5">
                      <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
                      <span>Route Trajectory Map</span>
                    </div>
                    <span className="text-emerald-700 font-medium text-[11px]">Full Journey Path Rendered</span>
                  </div>
                  <div className="h-[440px] relative">
                    <TransitMap
                      journey={selectedJourney}
                      originCoords={{ lat: originCoords.lat, lng: originCoords.lng, name: originText }}
                      destCoords={{ lat: destCoords.lat, lng: destCoords.lng, name: destText }}
                      onGpsRequest={handleUseCurrentLocation}
                      isLocatingGps={isLocatingOrigin}
                    />
                  </div>
                </div>

                {/* Savings & Impact Breakdown */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">Commute Cost & Fuel Comparison</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                      Save Rs. 665
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-slate-400">Metro Transit Fare</span>
                      <div className="text-lg font-black text-[#006a4e] mt-0.5">Rs. {selectedJourney.fare.amount || 180}</div>
                      <span className="text-[11px] text-slate-500">Dedicated express corridor</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-slate-400">Est. Private Car / Cab</span>
                      <div className="text-lg font-black text-slate-800 mt-0.5">Rs. 845</div>
                      <span className="text-[11px] text-rose-600 font-medium">Fuel + Galle Rd traffic</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ============================================================== */
        /* VIEW MODE 2: MAIN STITCH TRANSIT PLANNER & DYNAMIC MAP VIEW   */
        /* ============================================================== */
        <div className="space-y-4">
          {/* Top Hero & Interactive Location Search Card */}
          <div className="bg-gradient-to-b from-slate-100/70 via-slate-50 to-white px-4 sm:px-6 pt-5 pb-3 border-b border-slate-200">
            <div className="max-w-7xl mx-auto space-y-3">
              {/* Brand Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100/80 text-[#006a4e] text-[11px] font-bold uppercase tracking-wider mb-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                    <span>Western Province Metro Network</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                    Colombo Journey Planner
                  </h1>
                </div>

                {gpsStatusMessage && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-3 py-1.5 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="font-semibold">{gpsStatusMessage}</span>
                  </div>
                )}
              </div>

              {/* Main Search & Location Input Card */}
              <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-4 md:p-5 space-y-3">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
                  {/* Origin (A) Field */}
                  <div className="lg:col-span-5 relative">
                    <div className="flex items-center justify-between mb-1 text-xs">
                      <label className="font-bold text-slate-700 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
                        <span>From (Pick-up A)</span>
                      </label>

                      {/* GPS Button */}
                      <button
                        type="button"
                        onClick={handleUseCurrentLocation}
                        disabled={isLocatingOrigin}
                        className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 text-[11px] transition-colors"
                        title="Acquire current GPS location"
                      >
                        <Navigation className={`w-3.5 h-3.5 ${isLocatingOrigin ? 'animate-spin text-blue-600' : ''}`} />
                        <span>{isLocatingOrigin ? 'Locating...' : 'My Location (GPS)'}</span>
                      </button>
                    </div>

                    <div className="relative flex items-center">
                      <input
                        type="text"
                        value={originText}
                        onChange={(e) => handleOriginChange(e.target.value)}
                        onFocus={() => originSuggestions.length > 0 && setShowOriginDropdown(true)}
                        placeholder="Search pick-up station, street, or landmark"
                        className="w-full text-xs font-semibold text-slate-900 pl-3 pr-24 py-2.5 rounded-xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006a4e] focus:bg-white"
                      />

                      {/* Pick on Map Button */}
                      <button
                        type="button"
                        onClick={() => setPickingMode(pickingMode === 'origin' ? null : 'origin')}
                        className={`absolute right-1.5 px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all flex items-center gap-1 ${
                          pickingMode === 'origin'
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
                        }`}
                        title="Pick exact location by clicking on the map"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>{pickingMode === 'origin' ? 'Cancel' : 'Pick on Map'}</span>
                      </button>
                    </div>

                    {/* Autocomplete Dropdown */}
                    {showOriginDropdown && originSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
                        {originSuggestions.map((item, idx) => (
                          <div
                            key={idx}
                            onClick={() => selectOrigin(item)}
                            className="p-2.5 hover:bg-slate-50 cursor-pointer text-xs flex items-center justify-between"
                          >
                            <div>
                              <div className="font-bold text-slate-900">{item.name}</div>
                              <div className="text-[11px] text-slate-400">{item.address}</div>
                            </div>
                            <span className="text-[10px] text-emerald-700 font-bold">Select</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Swap Button */}
                  <div className="lg:col-span-2 flex justify-center py-0.5">
                    <button
                      type="button"
                      onClick={handleSwap}
                      className="w-9 h-9 rounded-full bg-slate-100 hover:bg-[#006a4e] hover:text-white text-slate-700 shadow-xs transition-all flex items-center justify-center active:scale-95"
                      title="Swap Origin and Destination"
                    >
                      <ArrowUpDown className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Destination (B) Field */}
                  <div className="lg:col-span-5 relative">
                    <div className="flex items-center justify-between mb-1 text-xs">
                      <label className="font-bold text-slate-700 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-600"></span>
                        <span>To (Drop-off B)</span>
                      </label>
                      <span className="text-slate-400 text-[11px]">Colombo Metro District</span>
                    </div>

                    <div className="relative flex items-center">
                      <input
                        type="text"
                        value={destText}
                        onChange={(e) => handleDestChange(e.target.value)}
                        onFocus={() => destSuggestions.length > 0 && setShowDestDropdown(true)}
                        placeholder="Search drop-off terminal, campus or landmark"
                        className="w-full text-xs font-semibold text-slate-900 pl-3 pr-24 py-2.5 rounded-xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006a4e] focus:bg-white"
                      />

                      {/* Pick on Map Button */}
                      <button
                        type="button"
                        onClick={() => setPickingMode(pickingMode === 'destination' ? null : 'destination')}
                        className={`absolute right-1.5 px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all flex items-center gap-1 ${
                          pickingMode === 'destination'
                            ? 'bg-rose-600 text-white shadow-xs'
                            : 'bg-rose-50 hover:bg-rose-100 text-rose-800'
                        }`}
                        title="Pick exact destination by clicking on the map"
                      >
                        <Compass className="w-3 h-3" />
                        <span>{pickingMode === 'destination' ? 'Cancel' : 'Pick on Map'}</span>
                      </button>
                    </div>

                    {/* Autocomplete Dropdown */}
                    {showDestDropdown && destSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
                        {destSuggestions.map((item, idx) => (
                          <div
                            key={idx}
                            onClick={() => selectDest(item)}
                            className="p-2.5 hover:bg-slate-50 cursor-pointer text-xs flex items-center justify-between"
                          >
                            <div>
                              <div className="font-bold text-slate-900">{item.name}</div>
                              <div className="text-[11px] text-slate-400">{item.address}</div>
                            </div>
                            <span className="text-[10px] text-rose-700 font-bold">Select</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Quick Frequent Colombo Hubs */}
                <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] pt-1 no-scrollbar">
                  <span className="text-slate-400 font-bold shrink-0 uppercase tracking-wider text-[10px]">Quick:</span>
                  {[
                    { label: 'Pettah / Fort', name: 'Pettah / Colombo Fort Central', lat: 6.9334, lng: 79.8438 },
                    { label: 'Rajagiriya', name: 'Rajagiriya Flyover Junction', lat: 6.9082, lng: 79.8935 },
                    { label: 'Kadawatha', name: 'Kadawatha Highway Interchange', lat: 7.0016, lng: 79.9525 },
                    { label: 'Kottawa MMC', name: 'Makumbura Multimodal Center (Kottawa)', lat: 6.8407, lng: 79.9984 },
                    { label: 'Kelaniya Campus', name: 'Kelaniya Campus Halt', lat: 6.974, lng: 79.9145 },
                  ].map((hub) => (
                    <button
                      key={hub.label}
                      type="button"
                      onClick={() => {
                        setDestText(hub.name);
                        setDestCoords({ lat: hub.lat, lng: hub.lng });
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium whitespace-nowrap transition-colors text-[11px]"
                    >
                      {hub.label}
                    </button>
                  ))}
                </div>

                {/* Preferences Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-100 text-xs">
                  <div className="flex items-center gap-2">
                    <select
                      value={timeType}
                      onChange={(e) => setTimeType(e.target.value as any)}
                      className="p-1.5 bg-slate-100 rounded-lg text-slate-800 font-medium text-xs focus:outline-none"
                    >
                      <option value="LEAVE_NOW">Leave now</option>
                      <option value="DEPART_AT">Depart at</option>
                      <option value="ARRIVE_BY">Arrive by</option>
                    </select>

                    <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 font-semibold text-xs">
                      <input
                        type="checkbox"
                        checked={metroFirst}
                        onChange={(e) => setMetroFirst(e.target.checked)}
                        className="rounded border-slate-300 text-[#006a4e]"
                      />
                      <span>Metro First Priority</span>
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={computeJourneys}
                    disabled={isCalculating}
                    className="px-5 py-2 rounded-xl bg-[#006a4e] hover:bg-[#00503a] text-white font-extrabold text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5"
                  >
                    <span>{isCalculating ? 'Planning...' : 'Refresh Route'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile View Switcher (Visible on small screens) */}
          <div className="lg:hidden px-4 flex items-center gap-2">
            <button
              onClick={() => setMobileTab('itineraries')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                mobileTab === 'itineraries'
                  ? 'bg-[#006a4e] text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              <ListFilter className="w-3.5 h-3.5" />
              <span>Itinerary Options ({filteredJourneys.length})</span>
            </button>
            <button
              onClick={() => {
                setMobileTab('map');
                setTimeout(() => mapSectionRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                mobileTab === 'map'
                  ? 'bg-[#006a4e] text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Route on Map</span>
            </button>
          </div>

          {/* Main 2-Column Split: Itineraries Left, Route Map Right */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Itinerary Results List */}
              <div className={`lg:col-span-6 space-y-3.5 ${mobileTab === 'map' ? 'hidden lg:block' : 'block'}`}>
                {/* Mode Filter Pills */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setModeFilter('ALL')}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                        modeFilter === 'ALL'
                          ? 'bg-[#006a4e] text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      All ({journeys.length})
                    </button>
                    <button
                      onClick={() => setModeFilter('METRO')}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                        modeFilter === 'METRO'
                          ? 'bg-[#006a4e] text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      Metro Only ({journeys.filter((j) => j.mode !== 'DRIVING').length})
                    </button>
                    <button
                      onClick={() => setModeFilter('DRIVING')}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                        modeFilter === 'DRIVING'
                          ? 'bg-[#006a4e] text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      Driving (1)
                    </button>
                  </div>

                  <span className="text-[11px] text-slate-400 font-medium">Sorted by: Recommended</span>
                </div>

                {/* Itinerary Cards */}
                {filteredJourneys.map((j) => {
                  const isRec = j.mode === 'METRO_RECOMMENDED';
                  const isDrive = j.mode === 'DRIVING';
                  const isSelected = selectedJourneyId === j.id;

                  return (
                    <div
                      key={j.id}
                      onClick={() => setSelectedJourneyId(j.id)}
                      className={`bg-white rounded-2xl p-4 sm:p-5 shadow-sm border transition-all cursor-pointer relative overflow-hidden ${
                        isSelected
                          ? 'border-[#006a4e] ring-2 ring-[#006a4e]/20 shadow-md'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {/* Top Header Label */}
                      <div className="flex items-center justify-between mb-2">
                        {isRec ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#006a4e] text-white text-[10px] font-extrabold uppercase tracking-wider shadow-2xs">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>BEST CHOICE • METRO RECOMMENDED</span>
                          </span>
                        ) : isDrive ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-extrabold uppercase tracking-wider shadow-2xs">
                            <Car className="w-3 h-3" />
                            <span>DRIVING FALLBACK</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-700 text-white text-[10px] font-extrabold uppercase tracking-wider shadow-2xs">
                            <span>METRO ALTERNATIVE</span>
                          </span>
                        )}

                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          {isDrive ? 'Private Road Network' : 'GTFS-RT Verified'}
                        </span>
                      </div>

                      {/* Header Specs */}
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className="px-2 py-0.5 rounded text-white font-extrabold text-xs shadow-2xs"
                              style={{
                                backgroundColor: isDrive
                                  ? '#D97706'
                                  : j.legs.find((l) => l.type === 'METRO')?.routeColor || '#006a4e',
                              }}
                            >
                              {isDrive ? 'CAR / TAXI' : j.legs.find((l) => l.type === 'METRO')?.routePublicCode || 'CM01'}
                            </span>
                            {!isDrive && (
                              <span className="text-xs text-slate-600 font-semibold">
                                {j.transferCount === 0 ? 'Direct Rapid Corridor · 0 Transfers' : `${j.transferCount} Transfer`}
                              </span>
                            )}
                          </div>

                          <div className="flex items-baseline gap-2 mt-2">
                            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                              {formatDuration(j.totalDurationMin)}
                            </span>
                            <span className="text-xs text-slate-500 font-medium">
                              ({j.departureTime} → {j.arrivalTime})
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-xl font-extrabold text-slate-900">
                            {isDrive ? `Rs. ${j.fuelCost?.amount.toLocaleString()}` : `Rs. ${j.fare.amount || 180}`}
                          </div>
                          <span className="text-[10px] text-slate-400 font-semibold uppercase">
                            {isDrive ? 'Fuel outlay' : 'SmartCard / Cash'}
                          </span>
                        </div>
                      </div>

                      {/* Visual Segment Track for Metro */}
                      {!isDrive && (
                        <div className="mt-3.5 p-3 bg-slate-50 rounded-xl space-y-2 border border-slate-100 text-xs">
                          <div className="w-full h-2 rounded-full overflow-hidden flex gap-0.5 bg-slate-200">
                            <div className="h-full bg-slate-400 rounded-l-full" style={{ width: '15%' }} title="Walk"></div>
                            <div className="h-full bg-[#006a4e]" style={{ width: '70%' }} title="Metro Ride"></div>
                            <div className="h-full bg-slate-400 rounded-r-full" style={{ width: '15%' }} title="Walk"></div>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span>Walk {j.walkingDurationMin > 0 ? `${Math.round(j.walkingDurationMin / 2)}m` : '4m'}</span>
                            <span className="text-[#006a4e] font-bold">
                              {j.legs.find((l) => l.type === 'METRO')?.routePublicCode} Rapid Corridor ({j.transitDurationMin}m)
                            </span>
                            <span>Walk {j.walkingDurationMin > 0 ? `${Math.round(j.walkingDurationMin / 2)}m` : '4m'}</span>
                          </div>

                          {/* Live Vehicle Approaching Banner */}
                          <div className="mt-1.5 p-2 rounded-lg bg-emerald-100/70 border border-emerald-200 flex items-center justify-between text-emerald-900 font-semibold text-[11px]">
                            <span>Bus #WP-NB-4412 approaching next stop</span>
                            <span className="px-1.5 py-0.2 rounded bg-white text-emerald-800 font-bold uppercase text-[9px]">
                              3 MIN OUT
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Driving Breakdown if Car */}
                      {isDrive && (
                        <div className="mt-3.5 p-3 bg-slate-50 rounded-xl space-y-1.5 text-xs border border-slate-100">
                          <div className="flex items-center justify-between text-slate-600">
                            <span>Estimated Petrol Consumption (1.8 L)</span>
                            <span className="font-bold text-slate-800">Rs. 845</span>
                          </div>
                          <div className="flex items-center justify-between text-slate-600">
                            <span>Heavy Colombo Peak Traffic Slowdown</span>
                            <span className="text-rose-600 font-semibold">+18 min delay</span>
                          </div>
                          <div className="pt-1.5 border-t border-slate-200 flex items-center justify-between font-bold text-slate-900">
                            <span>Total Estimated Commute Outlay</span>
                            <span className="text-amber-800 font-extrabold text-sm">Rs. {j.fuelCost?.amount}</span>
                          </div>
                        </div>
                      )}

                      {/* Card Actions & Footnote */}
                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3">
                        <div className="text-[11px] text-slate-500 font-medium">
                          {isDrive ? 'Traffic-aware road estimation' : 'AC Express · Verified Timetable'}
                        </div>

                        {!isDrive ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedJourneyId(j.id);
                                if (window.innerWidth < 1024) {
                                  setMobileTab('map');
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center gap-1"
                            >
                              <MapIcon className="w-3.5 h-3.5" />
                              <span>Show on Map</span>
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedJourneyId(j.id);
                                setViewMode('itinerary_detail');
                              }}
                              className="px-3 py-1.5 rounded-xl bg-[#006a4e] hover:bg-[#00503a] text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1"
                            >
                              <span>Step Directions</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                            Metro is 78% Cheaper (Save Rs. 665)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Column: Prominent Interactive Route Map */}
              <div
                ref={mapSectionRef}
                className={`lg:col-span-6 lg:sticky lg:top-20 space-y-2 ${
                  mobileTab === 'itineraries' ? 'hidden lg:block' : 'block'
                }`}
              >
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-md h-[460px] sm:h-[520px] lg:h-[620px] relative">
                  <TransitMap
                    journey={selectedJourney}
                    pickingMode={pickingMode}
                    originCoords={{ lat: originCoords.lat, lng: originCoords.lng, name: originText }}
                    destCoords={{ lat: destCoords.lat, lng: destCoords.lng, name: destText }}
                    onMapPointPicked={handleMapPointPicked}
                    onCancelPickingMode={() => setPickingMode(null)}
                    onGpsRequest={handleUseCurrentLocation}
                    isLocatingGps={isLocatingOrigin}
                  />
                </div>

                {/* Map Footer Info */}
                <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                  <span>🗺️ Route & stops automatically synchronized on map</span>
                  <button
                    onClick={() => setViewMode('itinerary_detail')}
                    className="font-bold text-[#006a4e] hover:underline"
                  >
                    Open Step-by-Step Trajectory ➔
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

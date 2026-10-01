/**
 * Journey Planner Main View
 * Primary user interface for Colombo A -> B journey planning.
 * Prioritizes Metro corridors first, with driving alternative comparison.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  MapPin,
  ArrowUpDown,
  Navigation,
  Clock,
  Car,
  Filter,
  Search,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  ChevronRight,
} from 'lucide-react';
import { Journey, Stop } from '../../types/transit';
import { POPULAR_LOCATIONS, SEED_STOPS, SearchLocation } from '../../data/seedTransitData';
import { planJourney, PlanJourneyParams } from '../../lib/routingEngine';
import { JourneyCard } from './JourneyCard';
import { JourneyTimeline } from './JourneyTimeline';
import { TransitMap } from '../map/TransitMap';

interface JourneyPlannerViewProps {
  selectedVehicleId: string;
  onOpenReportModal: () => void;
  onSaveFavoriteJourney?: (journey: Journey) => void;
  presetOrigin?: { name: string; lat: number; lng: number } | null;
  presetDestination?: { name: string; lat: number; lng: number } | null;
}

export const JourneyPlannerView: React.FC<JourneyPlannerViewProps> = ({
  selectedVehicleId,
  onOpenReportModal,
  onSaveFavoriteJourney,
  presetOrigin,
  presetDestination,
}) => {
  // Search Inputs
  const [originText, setOriginText] = useState('University of Colombo');
  const [originCoords, setOriginCoords] = useState<{ lat: number; lng: number }>({
    lat: 6.9015,
    lng: 79.8608,
  });

  const [destText, setDestText] = useState('Kelaniya Campus');
  const [destCoords, setDestCoords] = useState<{ lat: number; lng: number }>({
    lat: 6.974,
    lng: 79.9145,
  });

  // Time & Preferences
  const [timeType, setTimeType] = useState<'LEAVE_NOW' | 'DEPART_AT' | 'ARRIVE_BY'>('LEAVE_NOW');
  const [specifiedTime, setSpecifiedTime] = useState('16:15');
  const [metroFirst, setMetroFirst] = useState(true);
  const [modeFilter, setModeFilter] = useState<'ALL' | 'METRO' | 'DRIVING'>('ALL');

  // Autocomplete suggestions
  const [originSuggestions, setOriginSuggestions] = useState<Array<{ name: string; address: string; lat: number; lng: number }>>([]);
  const [destSuggestions, setDestSuggestions] = useState<Array<{ name: string; address: string; lat: number; lng: number }>>([]);
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);

  // Results State
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [selectedJourneyId, setSelectedJourneyId] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationStep, setCalculationStep] = useState('');
  const [isLocatingOrigin, setIsLocatingOrigin] = useState(false);

  // Sync Presets if passed from outside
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

  // Execute Initial Calculation on Mount
  useEffect(() => {
    handlePlanJourney();
  }, [selectedVehicleId]);

  // Autocomplete Search logic
  const handleOriginChange = (text: string) => {
    setOriginText(text);
    if (!text.trim()) {
      setOriginSuggestions([]);
      setShowOriginDropdown(false);
      return;
    }

    const matches: Array<{ name: string; address: string; lat: number; lng: number }> = [];

    // Check popular Colombo landmarks
    POPULAR_LOCATIONS.forEach((loc) => {
      if (
        loc.name.toLowerCase().includes(text.toLowerCase()) ||
        loc.address.toLowerCase().includes(text.toLowerCase())
      ) {
        matches.push({ name: loc.name, address: loc.address, lat: loc.lat, lng: loc.lng });
      }
    });

    // Check verified stops
    SEED_STOPS.forEach((stop) => {
      if (
        stop.lat !== null &&
        stop.lng !== null &&
        (stop.nameEn.toLowerCase().includes(text.toLowerCase()) ||
          stop.aliases?.some((a) => a.toLowerCase().includes(text.toLowerCase())))
      ) {
        matches.push({
          name: stop.nameEn,
          address: `Metro Halt • ${stop.confidence} confidence`,
          lat: stop.lat!,
          lng: stop.lng!,
        });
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
      if (
        loc.name.toLowerCase().includes(text.toLowerCase()) ||
        loc.address.toLowerCase().includes(text.toLowerCase())
      ) {
        matches.push({ name: loc.name, address: loc.address, lat: loc.lat, lng: loc.lng });
      }
    });

    SEED_STOPS.forEach((stop) => {
      if (
        stop.lat !== null &&
        stop.lng !== null &&
        (stop.nameEn.toLowerCase().includes(text.toLowerCase()) ||
          stop.aliases?.some((a) => a.toLowerCase().includes(text.toLowerCase())))
      ) {
        matches.push({
          name: stop.nameEn,
          address: `Metro Halt • ${stop.confidence} confidence`,
          lat: stop.lat!,
          lng: stop.lng!,
        });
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

  // Swap Origin and Destination
  const handleSwap = () => {
    const tempText = originText;
    const tempCoords = originCoords;
    setOriginText(destText);
    setOriginCoords(destCoords);
    setDestText(tempText);
    setDestCoords(tempCoords);
  };

  // GPS for Origin
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) return;
    setIsLocatingOrigin(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocatingOrigin(false);
        setOriginText('Current GPS Location');
        setOriginCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        setIsLocatingOrigin(false);
      },
      { timeout: 7000 }
    );
  };

  // Main Journey Planning execution with step feedback
  const handlePlanJourney = () => {
    setIsCalculating(true);
    setCalculationStep('Finding candidate Metro bus stops...');

    setTimeout(() => {
      setCalculationStep('Evaluating corridor schedules & transfers...');
      setTimeout(() => {
        setCalculationStep('Generating traffic ETA & fuel comparison...');
        setTimeout(() => {
          const results = planJourney({
            originLat: originCoords.lat,
            originLng: originCoords.lng,
            originName: originText,
            destLat: destCoords.lat,
            destLng: destCoords.lng,
            destName: destText,
            timeType,
            specifiedTime,
            selectedVehicleId,
            metroFirst,
          });

          setJourneys(results);
          if (results.length > 0) {
            setSelectedJourneyId(results[0].id);
          }
          setIsCalculating(false);
        }, 180);
      }, 180);
    }, 180);
  };

  // Quick Preset Journeys
  const loadQuickTrip = (
    fromName: string,
    fromCoords: { lat: number; lng: number },
    toName: string,
    toCoords: { lat: number; lng: number }
  ) => {
    setOriginText(fromName);
    setOriginCoords(fromCoords);
    setDestText(toName);
    setDestCoords(toCoords);

    setTimeout(() => {
      const results = planJourney({
        originLat: fromCoords.lat,
        originLng: fromCoords.lng,
        originName: fromName,
        destLat: toCoords.lat,
        destLng: toCoords.lng,
        destName: toName,
        timeType,
        specifiedTime,
        selectedVehicleId,
        metroFirst,
      });
      setJourneys(results);
      if (results.length > 0) setSelectedJourneyId(results[0].id);
    }, 50);
  };

  const selectedJourney = journeys.find((j) => j.id === selectedJourneyId) || journeys[0];

  const filteredJourneys = journeys.filter((j) => {
    if (modeFilter === 'METRO') return j.mode !== 'DRIVING';
    if (modeFilter === 'DRIVING') return j.mode === 'DRIVING';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 space-y-6">
      {/* Search & Planning Hero Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm">
        <div className="mb-4">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>Where are you going in Colombo?</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Prioritizing Sri Lanka’s new Metro Bus corridors with direct driving alternatives
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-center">
          {/* FROM Input */}
          <div className="lg:col-span-5 relative">
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
              From (Origin)
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-slate-400">
                <MapPin className="w-4 h-4 text-emerald-600" />
              </span>
              <input
                type="text"
                value={originText}
                onChange={(e) => handleOriginChange(e.target.value)}
                onFocus={() => originSuggestions.length > 0 && setShowOriginDropdown(true)}
                placeholder="Enter starting landmark, campus, or halt..."
                className="w-full text-xs font-semibold text-slate-900 pl-10 pr-10 py-3 rounded-2xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/60 focus:bg-white"
              />
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                className="absolute right-2.5 p-1.5 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                title="Detect GPS location"
              >
                <Navigation className={`w-4 h-4 ${isLocatingOrigin ? 'animate-spin text-blue-600' : ''}`} />
              </button>
            </div>

            {/* Origin Autocomplete Dropdown */}
            {showOriginDropdown && originSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
                {originSuggestions.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => selectOrigin(item)}
                    className="p-3 hover:bg-blue-50/80 cursor-pointer text-xs flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{item.name}</div>
                      <div className="text-[11px] text-slate-500">{item.address}</div>
                    </div>
                    <span className="text-[10px] text-blue-600 font-semibold">Select</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Swap Button */}
          <div className="lg:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors shadow-2xs"
              title="Swap From and To"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>

          {/* TO Input */}
          <div className="lg:col-span-6 relative">
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
              To (Destination)
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-slate-400">
                <Compass className="w-4 h-4 text-red-600" />
              </span>
              <input
                type="text"
                value={destText}
                onChange={(e) => handleDestChange(e.target.value)}
                onFocus={() => destSuggestions.length > 0 && setShowDestDropdown(true)}
                placeholder="Search destination landmark, university, station..."
                className="w-full text-xs font-semibold text-slate-900 pl-10 pr-4 py-3 rounded-2xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/60 focus:bg-white"
              />
            </div>

            {/* Destination Autocomplete Dropdown */}
            {showDestDropdown && destSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
                {destSuggestions.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => selectDest(item)}
                    className="p-3 hover:bg-blue-50/80 cursor-pointer text-xs flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{item.name}</div>
                      <div className="text-[11px] text-slate-500">{item.address}</div>
                    </div>
                    <span className="text-[10px] text-blue-600 font-semibold">Select</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Departure Preferences & Action Row */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {/* Time Type Selector */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl text-slate-700 font-semibold">
              <button
                type="button"
                onClick={() => setTimeType('LEAVE_NOW')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  timeType === 'LEAVE_NOW' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                Leave now
              </button>
              <button
                type="button"
                onClick={() => setTimeType('DEPART_AT')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  timeType === 'DEPART_AT' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                Depart at
              </button>
              <button
                type="button"
                onClick={() => setTimeType('ARRIVE_BY')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  timeType === 'ARRIVE_BY' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                Arrive by
              </button>
            </div>

            {/* Time Picker if not leave now */}
            {timeType !== 'LEAVE_NOW' && (
              <input
                type="time"
                value={specifiedTime}
                onChange={(e) => setSpecifiedTime(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            )}

            {/* Metro First Checkbox Toggle */}
            <label className="flex items-center gap-1.5 cursor-pointer ml-1 select-none font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={metroFirst}
                onChange={(e) => setMetroFirst(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
              />
              <span>Metro First ✓</span>
            </label>
          </div>

          {/* Plan Journey Button */}
          <button
            type="button"
            onClick={handlePlanJourney}
            disabled={isCalculating}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md shadow-blue-500/20 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-75"
          >
            <Compass className="w-4 h-4" />
            <span>{isCalculating ? 'Planning...' : 'Plan Journey'}</span>
          </button>
        </div>

        {/* Quick Route Discovery Chips */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto text-[11px]">
          <span className="text-slate-400 font-medium shrink-0 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>Popular:</span>
          </span>

          <button
            onClick={() =>
              loadQuickTrip(
                'University of Colombo',
                { lat: 6.9015, lng: 79.8608 },
                'Kelaniya Campus',
                { lat: 6.974, lng: 79.9145 }
              )
            }
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium whitespace-nowrap transition-colors"
          >
            UoC ➔ Kelaniya Campus
          </button>

          <button
            onClick={() =>
              loadQuickTrip(
                'Makumbura Multimodal Center',
                { lat: 6.8407, lng: 79.9967 },
                'Colombo Fort Station',
                { lat: 6.9334, lng: 79.8438 }
              )
            }
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium whitespace-nowrap transition-colors"
          >
            Makumbura MMC ➔ Colombo Fort
          </button>

          <button
            onClick={() =>
              loadQuickTrip(
                'Pettah Central Bus Stand',
                { lat: 6.9365, lng: 79.8525 },
                'Panadura Base Hospital',
                { lat: 6.7135, lng: 79.9075 }
              )
            }
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium whitespace-nowrap transition-colors"
          >
            Pettah ➔ Panadura
          </button>

          <button
            onClick={() =>
              loadQuickTrip(
                'Sethsiripaya Complex (Battaramulla)',
                { lat: 6.8992, lng: 79.9146 },
                'Ekala Industrial Zone',
                { lat: 7.0985, lng: 79.9142 }
              )
            }
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium whitespace-nowrap transition-colors"
          >
            Battaramulla ➔ Ekala
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isCalculating && (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm text-center space-y-3 animate-pulse">
          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
            <Compass className="w-5 h-5 animate-spin" />
          </div>
          <div className="text-sm font-bold text-slate-800">{calculationStep}</div>
          <p className="text-xs text-slate-400">
            Scanning 7 Metro corridors, stop sequences, and road traffic networks...
          </p>
        </div>
      )}

      {/* Main Results Section */}
      {!isCalculating && journeys.length > 0 && (
        <div className="space-y-4">
          {/* Results Header & Mode Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">
                Recommended Itineraries ({journeys.length} options)
              </h3>
              <p className="text-xs text-slate-500">
                {originText} <span className="text-slate-400">➔</span> {destText}
              </p>
            </div>

            {/* Mode Filters */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-700 self-start sm:self-auto">
              <button
                onClick={() => setModeFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  modeFilter === 'ALL' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600'
                }`}
              >
                All Options ({journeys.length})
              </button>
              <button
                onClick={() => setModeFilter('METRO')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  modeFilter === 'METRO' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600'
                }`}
              >
                Metro Only
              </button>
              <button
                onClick={() => setModeFilter('DRIVING')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  modeFilter === 'DRIVING' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600'
                }`}
              >
                Driving Fallback
              </button>
            </div>
          </div>

          {/* Two-Column Results Grid: Left Cards & Timeline, Right Interactive Map */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Itinerary Cards & Timeline */}
            <div className="lg:col-span-6 space-y-4">
              <div className="space-y-3">
                {filteredJourneys.map((journey) => (
                  <JourneyCard
                    key={journey.id}
                    journey={journey}
                    isSelected={selectedJourney?.id === journey.id}
                    onSelect={() => setSelectedJourneyId(journey.id)}
                  />
                ))}
              </div>

              {/* Vertical Step-by-Step Timeline for Selected Itinerary */}
              {selectedJourney && (
                <div className="mt-4">
                  <JourneyTimeline
                    journey={selectedJourney}
                    onOpenReportModal={onOpenReportModal}
                    onSaveFavorite={() => onSaveFavoriteJourney && onSaveFavoriteJourney(selectedJourney)}
                  />
                </div>
              )}
            </div>

            {/* Right Column: Sticky Interactive Journey Map */}
            <div className="lg:col-span-6">
              <div className="sticky top-20 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm h-[580px] relative">
                <TransitMap journey={selectedJourney} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

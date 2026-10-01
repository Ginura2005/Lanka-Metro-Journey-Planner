/**
 * Vertical Step-by-Step Journey Timeline
 * Citymapper / Transit inspired vertical timeline.
 * Provides clear navigation instructions without requiring map reading.
 */

import React, { useState } from 'react';
import {
  Footprints,
  Clock,
  ChevronDown,
  ChevronUp,
  MapPin,
  Share2,
  Bookmark,
  Flag,
  AlertCircle,
  Car,
  Fuel,
  Info,
  CheckCircle,
} from 'lucide-react';
import { Journey, JourneyLeg } from '../../types/transit';

interface JourneyTimelineProps {
  journey: Journey;
  onOpenReportModal?: () => void;
  onSaveFavorite?: () => void;
}

export const JourneyTimeline: React.FC<JourneyTimelineProps> = ({
  journey,
  onOpenReportModal,
  onSaveFavorite,
}) => {
  const [expandedLegs, setExpandedLegs] = useState<Record<string, boolean>>({});
  const [shareCopied, setShareCopied] = useState(false);

  const toggleLegStops = (legId: string) => {
    setExpandedLegs((prev) => ({ ...prev, [legId]: !prev[legId] }));
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      const summary = `Colombo Journey: ${journey.title} (${journey.departureTime} -> ${journey.arrivalTime}, ${journey.totalDurationMin} min). Planned with Lanka Metro Journey Planner.`;
      navigator.clipboard.writeText(summary);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    }
  };

  const isDriving = journey.mode === 'DRIVING';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      {/* Header Summary */}
      <div className="flex items-start justify-between pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {journey.title}
            </h3>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-700">
              {journey.totalDurationMin} min
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Depart {journey.departureTime} • Arrive {journey.arrivalTime} • {journey.distanceKm} km total
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleShare}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors relative"
            title="Share itinerary"
          >
            <Share2 className="w-4 h-4" />
            {shareCopied && (
              <span className="absolute -bottom-7 right-0 bg-slate-900 text-white text-[10px] px-2 py-0.5 rounded shadow-md whitespace-nowrap">
                Copied!
              </span>
            )}
          </button>
          <button
            onClick={onSaveFavorite}
            className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 transition-colors"
            title="Save to favorites"
          >
            <Bookmark className="w-4 h-4" />
          </button>
          <button
            onClick={onOpenReportModal}
            className="p-2 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-slate-100 transition-colors"
            title="Report data discrepancy or incorrect halt"
          >
            <Flag className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Fare / Fuel Summary Banner */}
      <div className="my-4 p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
        {!isDriving ? (
          <>
            <div>
              <span className="text-slate-500">Estimated Metro Fare: </span>
              <span className="font-bold text-slate-900 text-sm">
                {journey.fare.amount ? `Rs. ${journey.fare.amount} LKR` : 'Tariff unannounced'}
              </span>
              <span className="ml-1 text-[10px] text-amber-700 bg-amber-100/60 px-1.5 py-0.2 rounded font-semibold uppercase">
                {journey.fare.status}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              <span>Verify via LMT-GO QR</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <Fuel className="w-4 h-4 text-amber-600" />
              <div>
                <span className="text-slate-500">Estimated Fuel Expense: </span>
                <span className="font-bold text-slate-900 text-sm">
                  Rs. {journey.fuelCost?.amount.toLocaleString()} LKR
                </span>
                <span className="text-[11px] text-slate-500 ml-1">
                  ({journey.fuelCost?.litres}L @ Rs.{journey.fuelCost?.pricePerLitre}/L)
                </span>
              </div>
            </div>
            <div className="text-[11px] text-slate-500">Excludes parking & highway tolls</div>
          </>
        )}
      </div>

      {/* Vertical Timeline Steps */}
      <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
        {journey.legs.map((leg, index) => {
          const isWalk = leg.type === 'WALK';
          const isMetro = leg.type === 'METRO';
          const isDrive = leg.type === 'DRIVE';
          const isExpanded = !!expandedLegs[leg.id];

          return (
            <div key={leg.id || index} className="relative group">
              {/* Timeline Pin Indicator */}
              <div
                className={`absolute -left-[30px] top-0 w-6 h-6 rounded-full border-2 border-white shadow-xs flex items-center justify-center text-white text-[11px] ${
                  isWalk
                    ? 'bg-slate-500'
                    : isDrive
                    ? 'bg-amber-600'
                    : 'bg-blue-600'
                }`}
                style={isMetro && leg.routeColor ? { backgroundColor: leg.routeColor } : {}}
              >
                {isWalk ? (
                  <Footprints className="w-3 h-3 text-white" />
                ) : isDrive ? (
                  <Car className="w-3 h-3 text-white" />
                ) : (
                  <span>🚌</span>
                )}
              </div>

              {/* Step Header */}
              <div className="flex items-baseline justify-between text-xs">
                <div className="font-semibold text-slate-800">
                  {leg.departureTime} •{' '}
                  <span className="text-slate-500">
                    {isWalk ? 'Walk' : isDrive ? 'Drive' : `Metro Bus ${leg.routePublicCode}`}
                  </span>
                </div>
                <div className="text-slate-500 font-medium">{leg.durationMin} min</div>
              </div>

              {/* Instructions and Details */}
              <div className="mt-1 bg-slate-50 rounded-xl p-3 border border-slate-100">
                <div className="text-sm font-medium text-slate-900">{leg.instructions}</div>

                {/* Metro Leg specific boarding and stops */}
                {isMetro && (
                  <div className="mt-2.5 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span>Board: <strong className="text-slate-900">{leg.origin.name}</strong></span>
                      <span className="text-[11px] text-slate-500">{leg.departureTime}</span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span>Alight: <strong className="text-slate-900">{leg.destination.name}</strong></span>
                      <span className="text-[11px] text-slate-500">{leg.arrivalTime}</span>
                    </div>

                    {/* Intermediate stops toggle */}
                    {leg.intermediateStops && leg.intermediateStops.length > 0 && (
                      <div className="pt-2 border-t border-slate-200/70">
                        <button
                          onClick={() => toggleLegStops(leg.id)}
                          className="flex items-center justify-between w-full text-xs font-semibold text-blue-700 hover:text-blue-800"
                        >
                          <span>
                            {leg.intermediateStops.length} stops along corridor
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>

                        {isExpanded && (
                          <div className="mt-2 pl-3 border-l-2 border-blue-200 space-y-1.5 text-xs text-slate-600 py-1">
                            {leg.intermediateStops.map((st, sIdx) => (
                              <div key={st.id || sIdx} className="flex items-center justify-between py-0.5">
                                <span>{sIdx + 1}. {st.name}</span>
                                {st.lat ? (
                                  <span className="text-[10px] text-emerald-600 font-medium">Verified halt</span>
                                ) : (
                                  <span className="text-[10px] text-amber-600 font-medium">Coordinate unverified</span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Driving Leg Specifics */}
                {isDrive && (
                  <div className="mt-2 text-xs text-slate-600 space-y-1">
                    <div>Origin: {leg.origin.name}</div>
                    <div>Destination: {leg.destination.name}</div>
                    <div className="text-[11px] text-amber-700 font-medium">
                      ⚠️ Expect rush-hour choke points around Borella, Peliyagoda, and Nugegoda junctions.
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Final Destination Arrival */}
        <div className="relative">
          <div className="absolute -left-[30px] top-0 w-6 h-6 rounded-full bg-emerald-600 border-2 border-white shadow-xs flex items-center justify-center text-white text-[11px]">
            <MapPin className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="text-xs font-semibold text-slate-800">
            {journey.arrivalTime} • <span className="text-emerald-700">Arrive at Destination</span>
          </div>
          <div className="text-sm font-bold text-slate-900 mt-0.5">
            {journey.legs[journey.legs.length - 1]?.destination.name}
          </div>
        </div>
      </div>

      {/* Disclaimers & Crowdsourcing notice */}
      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
        <span>Source: Lanka Metro Transit & Official GTFS Reference</span>
        <button
          onClick={onOpenReportModal}
          className="text-blue-600 hover:underline flex items-center gap-1"
        >
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Notice an issue? Report</span>
        </button>
      </div>
    </div>
  );
};

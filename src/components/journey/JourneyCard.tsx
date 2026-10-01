/**
 * Scannable Journey Result Card
 * Displays transit vs driving comparison with clear duration hierarchy,
 * transfer counts, transparent fare status, and fuel estimation.
 */

import React from 'react';
import {
  Clock,
  ArrowRight,
  Footprints,
  Car,
  Fuel,
  Info,
  CheckCircle2,
  Radio,
  Calendar,
  Layers,
} from 'lucide-react';
import { Journey } from '../../types/transit';
import { formatDuration } from '../../lib/routingEngine';

interface JourneyCardProps {
  journey: Journey;
  isSelected: boolean;
  onSelect: () => void;
}

export const JourneyCard: React.FC<JourneyCardProps> = ({
  journey,
  isSelected,
  onSelect,
}) => {
  const isMetroRecommended = journey.mode === 'METRO_RECOMMENDED';
  const isMetroAlternative = journey.mode === 'METRO_ALTERNATIVE';
  const isDriving = journey.mode === 'DRIVING';

  return (
    <div
      onClick={onSelect}
      className={`rounded-2xl p-4 sm:p-5 transition-all cursor-pointer border ${
        isSelected
          ? isMetroRecommended
            ? 'border-blue-600 bg-blue-50/70 shadow-md ring-2 ring-blue-500/20'
            : isDriving
            ? 'border-amber-600 bg-amber-50/70 shadow-md ring-2 ring-amber-500/20'
            : 'border-indigo-600 bg-indigo-50/70 shadow-md ring-2 ring-indigo-500/20'
          : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      {/* Top Header Badge */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          {isMetroRecommended && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-blue-600 text-white shadow-xs">
              <span>🚌</span>
              <span>Metro Recommended</span>
            </span>
          )}
          {isMetroAlternative && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-slate-700 text-white">
              <span>🔄</span>
              <span>Metro Alternative</span>
            </span>
          )}
          {isDriving && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-amber-600 text-white">
              <Car className="w-3 h-3" />
              <span>Driving Fallback</span>
            </span>
          )}

          {/* Transfers Badge */}
          {!isDriving && (
            <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Layers className="w-3 h-3 text-slate-400" />
              {journey.transferCount === 0 ? 'Direct • 0 transfers' : `${journey.transferCount} transfer`}
            </span>
          )}
        </div>

        {/* Data Status Badge */}
        <div className="flex items-center gap-1.5 text-[11px]">
          {journey.dataStatus === 'LIVE' ? (
            <span className="flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
              <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
              <span>Live</span>
            </span>
          ) : (
            <span className="flex items-center gap-1 font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
              <Calendar className="w-3 h-3 text-slate-400" />
              <span>Scheduled</span>
            </span>
          )}
        </div>
      </div>

      {/* Main Timing & Duration Metrics */}
      <div className="flex items-baseline justify-between mb-3">
        <div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {formatDuration(journey.totalDurationMin)}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium mt-0.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{journey.departureTime}</span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
            <span>{journey.arrivalTime}</span>
            <span className="text-slate-400">•</span>
            <span>{journey.distanceKm} km</span>
          </div>
        </div>

        {/* Price / Fuel Cost Display */}
        <div className="text-right">
          {!isDriving ? (
            <div>
              <div className="text-lg sm:text-xl font-bold text-slate-900">
                {journey.fare.amount ? `Rs. ${journey.fare.amount}` : 'Fare unavailable'}
              </div>
              <div className="flex items-center justify-end gap-1 text-[10px]">
                <span
                  className={`font-semibold uppercase tracking-wider ${
                    journey.fare.status === 'VERIFIED'
                      ? 'text-emerald-600'
                      : journey.fare.status === 'ESTIMATED'
                      ? 'text-amber-700 bg-amber-50 px-1 rounded'
                      : 'text-slate-500'
                  }`}
                >
                  {journey.fare.status}
                </span>
                <span title="Fares may vary based on passenger class or operator revision">
                  <Info className="w-3 h-3 text-slate-400" />
                </span>
              </div>
            </div>
          ) : (
            <div>
              <div className="text-lg sm:text-xl font-bold text-amber-700">
                {journey.fuelCost ? `Rs. ${journey.fuelCost.amount.toLocaleString()}` : 'N/A'}
              </div>
              <div className="text-[10px] text-slate-500 font-medium">
                Est. fuel ({journey.fuelCost?.litres}L @ Rs.{journey.fuelCost?.pricePerLitre}/L)
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Visual Journey Leg Strip */}
      <div className="pt-3 border-t border-slate-100 flex items-center gap-2 overflow-x-auto text-xs py-1">
        {!isDriving ? (
          journey.legs.map((leg, index) => (
            <React.Fragment key={leg.id || index}>
              {leg.type === 'WALK' && (
                <div className="flex items-center gap-1 text-slate-600 shrink-0">
                  <Footprints className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-medium">{leg.durationMin}m</span>
                </div>
              )}

              {leg.type === 'METRO' && (
                <div
                  className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-white font-bold shrink-0 shadow-2xs"
                  style={{ backgroundColor: leg.routeColor || '#2563EB' }}
                >
                  <span>🚌</span>
                  <span>{leg.routePublicCode}</span>
                  <span className="text-[11px] font-normal opacity-90">({leg.durationMin}m)</span>
                </div>
              )}

              {index < journey.legs.length - 1 && (
                <ArrowRight className="w-3 h-3 text-slate-300 shrink-0" />
              )}
            </React.Fragment>
          ))
        ) : (
          <div className="flex items-center gap-2 text-slate-700 font-medium">
            <Car className="w-4 h-4 text-amber-600" />
            <span>Direct driving arterial ({journey.distanceKm} km)</span>
            <span className="text-slate-400">•</span>
            <span className="flex items-center gap-1 text-amber-800 text-[11px]">
              <Fuel className="w-3 h-3" />
              {journey.fuelCost?.vehicleType}
            </span>
          </div>
        )}
      </div>

      {/* Freshness & Carbon Footer */}
      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
        <span className="truncate">{journey.dataFreshnessText}</span>
        {journey.carbonSavedKg && (
          <span className="text-emerald-700 font-medium shrink-0 ml-2">
            🌱 Saves ~{journey.carbonSavedKg} kg CO₂ vs car
          </span>
        )}
      </div>
    </div>
  );
};

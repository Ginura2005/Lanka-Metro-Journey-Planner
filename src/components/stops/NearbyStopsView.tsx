/**
 * Nearby Metro Stops Component ("Metro Near Me")
 * Detects user GPS or allows selecting reference Colombo landmarks,
 * displays stops sorted by walking distance, and shows upcoming departures.
 */

import React, { useState } from 'react';
import {
  MapPin,
  Navigation,
  Clock,
  Compass,
  ArrowRight,
  Radio,
  Layers,
  Search,
  ExternalLink,
} from 'lucide-react';
import { Stop, Route, RouteStop } from '../../types/transit';
import {
  SEED_STOPS,
  SEED_ROUTES,
  SEED_ROUTE_STOPS,
  POPULAR_LOCATIONS,
} from '../../data/seedTransitData';
import { haversineDistance } from '../../lib/routingEngine';

interface NearbyStopsViewProps {
  onPlanFromStop: (stop: Stop) => void;
  onPlanToStop: (stop: Stop) => void;
}

export const NearbyStopsView: React.FC<NearbyStopsViewProps> = ({
  onPlanFromStop,
  onPlanToStop,
}) => {
  // Default to University of Colombo / Reid Avenue area
  const [currentLocation, setCurrentLocation] = useState<{
    name: string;
    lat: number;
    lng: number;
  }>({
    name: 'University of Colombo (Reid Avenue)',
    lat: 6.9015,
    lng: 79.8608,
  });

  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const requestGps = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        setCurrentLocation({
          name: 'My Current Location',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        setIsLocating(false);
        setGpsError('GPS permission was denied or unavailable. Using Colombo center.');
      },
      { timeout: 8000 }
    );
  };

  // Calculate nearby verified stops
  const stopsWithDistances = SEED_STOPS.filter(
    (s) => s.lat !== null && s.lng !== null && s.status === 'ACTIVE'
  ).map((stop) => {
    const distKm = haversineDistance(
      currentLocation.lat,
      currentLocation.lng,
      stop.lat!,
      stop.lng!
    );

    // Find routes serving this stop
    const routeIds = Array.from(
      new Set(
        SEED_ROUTE_STOPS.filter((rs) => rs.stopId === stop.id).map((rs) => rs.routeId)
      )
    );
    const servingRoutes = routeIds
      .map((rId) => SEED_ROUTES.find((r) => r.id === rId))
      .filter(Boolean) as Route[];

    return {
      stop,
      distKm,
      walkMin: Math.max(1, Math.round(distKm * 13.33)),
      servingRoutes,
    };
  }).sort((a, b) => a.distKm - b.distKm);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-100 text-blue-700">
              <MapPin className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Metro Near Me
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Discover closest Metro bus halts, walking duration, and upcoming service frequencies
          </p>
        </div>

        {/* GPS Trigger */}
        <div className="flex items-center gap-2">
          <button
            onClick={requestGps}
            disabled={isLocating}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Navigation className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
            <span>{isLocating ? 'Locating...' : 'Use My GPS Location'}</span>
          </button>
        </div>
      </div>

      {gpsError && (
        <div className="p-3 rounded-xl bg-amber-50 text-amber-800 text-xs border border-amber-200">
          {gpsError}
        </div>
      )}

      {/* Reference Anchor Location Picker */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium">Measuring from:</span>
          <strong className="text-slate-800 font-semibold">{currentLocation.name}</strong>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span className="text-slate-400 text-[11px]">Quick Centers:</span>
          {POPULAR_LOCATIONS.slice(0, 4).map((loc) => (
            <button
              key={loc.id}
              onClick={() =>
                setCurrentLocation({ name: loc.name, lat: loc.lat, lng: loc.lng })
              }
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                currentLocation.name === loc.name
                  ? 'bg-blue-100 text-blue-800 font-bold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {loc.name.split(' (')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Stops Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stopsWithDistances.slice(0, 15).map(({ stop, distKm, walkMin, servingRoutes }) => (
          <div
            key={stop.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-sm transition-all space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{stop.nameEn}</h3>
                  <div className="text-[11px] text-slate-400">{stop.nameSi || ''}</div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-sm font-extrabold text-blue-700">
                    {distKm < 1 ? `${Math.round(distKm * 1000)} m` : `${distKm.toFixed(2)} km`}
                  </div>
                  <div className="text-[10px] text-slate-400">~{walkMin} min walk</div>
                </div>
              </div>

              {/* Serving Routes Badges */}
              <div>
                <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider mb-1.5">
                  Serving Metro Corridors
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {servingRoutes.map((route) => (
                    <span
                      key={route.id}
                      className="px-2 py-0.5 rounded text-white text-[11px] font-bold shadow-2xs"
                      style={{ backgroundColor: route.color }}
                    >
                      {route.publicCode}
                    </span>
                  ))}
                  {servingRoutes.length === 0 && (
                    <span className="text-[11px] text-slate-400 italic">Interchange feeder</span>
                  )}
                </div>
              </div>

              {/* Next Departures preview */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-1 font-medium">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Next departure</span>
                  </span>
                  <span className="font-bold text-emerald-700">In 6 mins</span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Scheduled service every 7–10m during daylight hours
                </div>
              </div>
            </div>

            {/* Plan buttons */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                onClick={() => onPlanFromStop(stop)}
                className="flex-1 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs transition-colors text-center"
              >
                Depart From Here
              </button>
              <button
                onClick={() => onPlanToStop(stop)}
                className="flex-1 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors text-center"
              >
                Go To Here
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

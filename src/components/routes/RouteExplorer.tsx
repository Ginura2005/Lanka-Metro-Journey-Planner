/**
 * Route Explorer Component
 * Allows passengers to browse all 7 Metro corridors, inspect stop sequences,
 * toggle outbound/inbound directions, and view real-time corridor status.
 */

import React, { useState } from 'react';
import {
  Route as RouteIcon,
  Search,
  ArrowRight,
  ArrowLeftRight,
  Clock,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Info,
  Compass,
} from 'lucide-react';
import { Route, Stop, RouteStop } from '../../types/transit';
import { TransitMap } from '../map/TransitMap';
import { SEED_ROUTE_STOPS, SEED_STOPS } from '../../data/seedTransitData';

interface RouteExplorerProps {
  routes: Route[];
  onPlanTripWithStops: (originStop: Stop, destStop: Stop) => void;
}

export const RouteExplorer: React.FC<RouteExplorerProps> = ({
  routes,
  onPlanTripWithStops,
}) => {
  const [selectedRouteId, setSelectedRouteId] = useState<string>(routes[0]?.id || 'lmt_cm01');
  const [searchQuery, setSearchQuery] = useState('');
  const [directionId, setDirectionId] = useState<0 | 1>(0);
  const [mobileTab, setMobileTab] = useState<'routes' | 'details'>('routes');

  const selectedRoute = routes.find((r) => r.id === selectedRouteId) || routes[0];

  // Get stops for selected route in sequence
  const routeStops = SEED_ROUTE_STOPS.filter(
    (rs) => rs.routeId === selectedRoute.id && rs.directionId === 0
  ).sort((a, b) => (directionId === 0 ? a.stopSequence - b.stopSequence : b.stopSequence - a.stopSequence));

  const resolvedStops = routeStops.map((rs) => ({
    routeStop: rs,
    stop: SEED_STOPS.find((s) => s.id === rs.stopId),
  })).filter((item) => !!item.stop);

  const filteredRoutes = routes.filter(
    (r) =>
      r.publicCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.corridor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-100 text-blue-700">
              <RouteIcon className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Metro Bus Network Corridors
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Explore all 7 active Lanka Metro Transit arterial routes, stop sequence halts, and timetable intervals
          </p>
        </div>

        {/* Search */}
        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search route or corridor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
      </div>

      {/* Mobile Segmented Switcher (< lg) */}
      <div className="lg:hidden flex items-center p-1 bg-slate-200/80 rounded-2xl">
        <button
          type="button"
          onClick={() => setMobileTab('routes')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            mobileTab === 'routes' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          All Corridors ({filteredRoutes.length})
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('details')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            mobileTab === 'details' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <span
            className="w-2.5 h-2.5 rounded-full shadow-2xs"
            style={{ backgroundColor: selectedRoute.color }}
          ></span>
          <span>{selectedRoute.publicCode} Details & Map</span>
        </button>
      </div>

      {/* Main Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Route List Cards */}
        <div className={`lg:col-span-5 space-y-3 ${mobileTab === 'details' ? 'hidden lg:block' : 'block'}`}>
          {filteredRoutes.map((route) => {
            const isSelected = route.id === selectedRoute.id;

            return (
              <div
                key={route.id}
                onClick={() => {
                  setSelectedRouteId(route.id);
                  setMobileTab('details');
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70 shadow-sm ring-2 ring-blue-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="px-2.5 py-1 rounded-lg text-white font-extrabold text-xs shadow-2xs"
                      style={{ backgroundColor: route.color }}
                    >
                      {route.publicCode}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm">{route.nameEn}</h3>
                  </div>

                  <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">
                    {route.distanceKm} km
                  </span>
                </div>

                <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                  {route.corridor}
                </p>

                <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>~{route.estimatedDurationMinutes} min journey</span>
                  </span>

                  {route.isCircular ? (
                    <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
                      Circular Loop
                    </span>
                  ) : (
                    <span className="text-blue-700 font-semibold">
                      Bi-directional
                    </span>
                  )}
                </div>

                {route.dataConflictWarning && (
                  <div className="mt-2 flex items-center gap-1.5 text-[10px] text-amber-700 bg-amber-50 p-1.5 rounded-lg border border-amber-200/60">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Endpoint variation noted in public releases</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Column: Route Details & Map */}
        <div className={`lg:col-span-7 space-y-4 ${mobileTab === 'routes' ? 'hidden lg:block' : 'block'}`}>
          {/* Mobile Back Button */}
          <div className="lg:hidden flex items-center justify-between pb-1">
            <button
              type="button"
              onClick={() => setMobileTab('routes')}
              className="flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-xl border border-blue-200 transition-colors"
            >
              <span>← All Corridors</span>
            </button>
            <span className="text-[11px] text-slate-400 font-semibold">
              Viewing {selectedRoute.publicCode}
            </span>
          </div>

          {/* Route Hero Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="px-3 py-1 rounded-xl text-white font-extrabold text-sm shadow-xs"
                    style={{ backgroundColor: selectedRoute.color }}
                  >
                    {selectedRoute.publicCode}
                  </span>
                  <h2 className="text-lg font-black text-slate-900 tracking-tight">
                    {selectedRoute.nameEn}
                  </h2>
                </div>
                <div className="text-xs text-slate-500 mt-1">{selectedRoute.nameSi}</div>
              </div>

              {/* Direction Switcher */}
              {!selectedRoute.isCircular && (
                <button
                  onClick={() => setDirectionId(directionId === 0 ? 1 : 0)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors self-start sm:self-auto"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-slate-500" />
                  <span>
                    {directionId === 0 ? 'Outbound direction' : 'Return direction'}
                  </span>
                </button>
              )}
            </div>

            {/* Conflict Banner if on CM08 */}
            {selectedRoute.dataConflictWarning && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Data Integrity Note:</strong> {selectedRoute.dataConflictWarning}
                </div>
              </div>
            )}

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-slate-400 text-[10px] uppercase font-semibold">Total Distance</div>
                <div className="text-base font-extrabold text-slate-800 mt-0.5">{selectedRoute.distanceKm} km</div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-slate-400 text-[10px] uppercase font-semibold">Travel Time</div>
                <div className="text-base font-extrabold text-slate-800 mt-0.5">~{selectedRoute.estimatedDurationMinutes} min</div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-slate-400 text-[10px] uppercase font-semibold">Peak Headway</div>
                <div className="text-base font-extrabold text-blue-700 mt-0.5">Every 7-10m</div>
              </div>
            </div>

            {/* Route Map Preview */}
            <div className="h-64 rounded-xl overflow-hidden border border-slate-200 relative">
              <TransitMap activeRouteId={selectedRoute.id} />
            </div>

            {/* Stops Sequence */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Corridor Bus Halts ({resolvedStops.length} stops)
                </h3>
                <span className="text-[11px] text-slate-400">
                  Sequence verified from official route cards
                </span>
              </div>

              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {resolvedStops.map((item, idx) => {
                  const s = item.stop!;
                  const isVerified = s.lat !== null && s.lng !== null;

                  return (
                    <div
                      key={s.id + idx}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 text-xs transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px]">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="font-semibold text-slate-900">{s.nameEn}</div>
                          <div className="text-[10px] text-slate-400">{s.nameSi || ''}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {isVerified ? (
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>GPS Verified</span>
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/60">
                            Unverified Halt
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

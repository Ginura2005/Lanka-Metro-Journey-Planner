/**
 * Live Metro Tracker View
 * Live network map tracking moving buses along all 7 corridors.
 * Shows fleet details, delays, occupancy, and telemetry freshness.
 */

import React, { useState, useEffect } from 'react';
import {
  Radio,
  RefreshCw,
  Clock,
  Layers,
  Search,
  Filter,
  Users,
  Compass,
} from 'lucide-react';
import { LiveVehicle, Route } from '../../types/transit';
import { TransitMap } from '../map/TransitMap';
import { getCachedLiveVehicles } from '../../lib/realtimeService';

interface LiveTrackerViewProps {
  routes: Route[];
}

export const LiveTrackerView: React.FC<LiveTrackerViewProps> = ({ routes }) => {
  const [liveData, setLiveData] = useState<{ vehicles: LiveVehicle[]; lastUpdatedSeconds: number }>(
    getCachedLiveVehicles()
  );
  const [selectedRouteFilter, setSelectedRouteFilter] = useState<string>('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [mobileTab, setMobileTab] = useState<'map' | 'fleet'>('map');

  // Poll live fleet updates every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveData(getCachedLiveVehicles());
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setLiveData(getCachedLiveVehicles());
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const filteredVehicles = liveData.vehicles.filter(
    (v) => selectedRouteFilter === 'ALL' || v.routeId === selectedRouteFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
              <Radio className="w-5 h-5 animate-pulse" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Live Fleet Telemetry & Transit Map
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time positions of active Lanka Metro Transit buses across Greater Colombo
          </p>
        </div>

        {/* Telemetry Status Bar */}
        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/80 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Live • Updated {liveData.lastUpdatedSeconds}s ago</span>
          </span>

          <button
            onClick={handleManualRefresh}
            className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
            title="Refresh fleet feed"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Corridor Filter Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
        <button
          onClick={() => setSelectedRouteFilter('ALL')}
          className={`px-3 py-1.5 rounded-xl font-bold transition-colors whitespace-nowrap ${
            selectedRouteFilter === 'ALL'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          All Corridors ({liveData.vehicles.length} buses)
        </button>

        {routes.map((r) => (
          <button
            key={r.id}
            onClick={() => setSelectedRouteFilter(r.id)}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              selectedRouteFilter === r.id
                ? 'text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
            style={selectedRouteFilter === r.id ? { backgroundColor: r.color } : {}}
          >
            <span>{r.publicCode}</span>
          </button>
        ))}
      </div>

      {/* Mobile Segmented Switcher (< lg) */}
      <div className="lg:hidden flex items-center p-1 bg-slate-200/80 rounded-2xl">
        <button
          type="button"
          onClick={() => setMobileTab('map')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            mobileTab === 'map' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <span>🗺️ Live Network Map</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('fleet')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            mobileTab === 'fleet' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <span>🚌 Active Buses ({filteredVehicles.length})</span>
        </button>
      </div>

      {/* Main Map + Fleet Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Map View */}
        <div className={`lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs h-[420px] sm:h-[480px] lg:h-[520px] relative ${mobileTab === 'fleet' ? 'hidden lg:block' : 'block'}`}>
          <TransitMap
            showAllRoutes={true}
            showLiveVehicles={true}
            liveVehicles={filteredVehicles}
            activeRouteId={selectedRouteFilter !== 'ALL' ? selectedRouteFilter : undefined}
          />
        </div>

        {/* Right Active Buses Sidebar */}
        <div className={`lg:col-span-4 space-y-3 max-h-[520px] overflow-y-auto pr-1 ${mobileTab === 'map' ? 'hidden lg:block' : 'block'}`}>
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
            Tracking {filteredVehicles.length} Active Metro Vehicles
          </div>

          {filteredVehicles.map((veh) => (
            <div
              key={veh.id}
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-2 hover:shadow-xs transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="px-2 py-0.5 rounded text-white font-extrabold text-xs shadow-2xs"
                    style={{ backgroundColor: veh.routeColor }}
                  >
                    {veh.routeCode}
                  </span>
                  <span className="font-bold text-slate-900 text-xs">{veh.vehicleNumber}</span>
                </div>

                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    veh.delayMinutes <= 0
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                      : 'bg-amber-50 text-amber-700 border border-amber-200/60'
                  }`}
                >
                  {veh.delayMinutes <= 0 ? 'On Time' : `+${veh.delayMinutes}m delay`}
                </span>
              </div>

              <div className="text-xs font-medium text-slate-700">{veh.headsign}</div>

              <div className="text-xs text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Next Halt: <strong className="text-slate-800">{veh.nextStopName}</strong></span>
                <span className="font-mono text-slate-600 font-semibold">{veh.speedKmh} km/h</span>
              </div>

              {/* Occupancy */}
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  <span>
                    {veh.occupancyStatus === 'MANY_SEATS_AVAILABLE'
                      ? 'Many seats free'
                      : veh.occupancyStatus === 'FEW_SEATS_AVAILABLE'
                      ? 'Few seats free'
                      : 'Standing room only'}
                  </span>
                </span>
                <span>Seen {veh.lastSeenSecondsAgo}s ago</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

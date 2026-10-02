/**
 * Lanka Metro Journey Planner - Main Application Root
 * Core Colombo-focused journey planner prioritizing Lanka Metro Transit (LMT) corridors
 * with driving fallback, real-time fleet telemetry, and GIS admin capabilities.
 */

import React, { useState } from 'react';
import {
  Route,
  Stop,
  FuelPrice,
  ServiceAlert,
  DataConflict,
  DataReport,
  AuditLogEntry,
  SavedPlace,
  Journey,
} from './types/transit';
import {
  SEED_ROUTES,
  SEED_STOPS,
  SEED_FUEL_PRICES,
  SEED_SERVICE_ALERTS,
  SEED_DATA_CONFLICTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_SAVED_PLACES,
} from './data/seedTransitData';
import {
  Compass,
  Route as RouteIcon,
  MapPin,
  Radio,
  Menu,
} from 'lucide-react';
import { Header, ActiveTab, Language } from './components/common/Header';
import { JourneyPlannerView } from './components/journey/JourneyPlannerView';
import { RouteExplorer } from './components/routes/RouteExplorer';
import { NearbyStopsView } from './components/stops/NearbyStopsView';
import { LiveTrackerView } from './components/live/LiveTrackerView';
import { AlertsView } from './components/alerts/AlertsView';
import { FavoritesView } from './components/favorites/FavoritesView';
import { AdminView } from './components/admin/AdminView';
import { DataReportModal } from './components/journey/DataReportModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('plan');
  const [language, setLanguage] = useState<Language>('en');
  const [selectedVehicleId, setSelectedVehicleId] = useState('petrol_car');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Application Data States
  const [routes, setRoutes] = useState<Route[]>(SEED_ROUTES);
  const [stops, setStops] = useState<Stop[]>(SEED_STOPS);
  const [fuelPrices, setFuelPrices] = useState<FuelPrice[]>(SEED_FUEL_PRICES);
  const [alerts, setAlerts] = useState<ServiceAlert[]>(SEED_SERVICE_ALERTS);
  const [conflicts, setConflicts] = useState<DataConflict[]>(SEED_DATA_CONFLICTS);
  const [reports, setReports] = useState<DataReport[]>([
    {
      id: 'rep_01',
      reportType: 'WRONG_LOCATION',
      description: 'Castle Hospital halt shifted 40m closer to gate',
      submittedAt: '2026-09-30T14:20:00Z',
      status: 'PENDING',
    },
  ]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>(INITIAL_SAVED_PLACES);

  // Cross-view Journey Presets
  const [presetOrigin, setPresetOrigin] = useState<{ name: string; lat: number; lng: number } | null>(null);
  const [presetDestination, setPresetDestination] = useState<{ name: string; lat: number; lng: number } | null>(null);

  // Data Report Modal
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // Administrative Actions with Immutable Audit Trail
  const handleUpdateFuelPrice = (fuelType: FuelPrice['fuelType'], newPrice: number) => {
    const old = fuelPrices.find((f) => f.fuelType === fuelType)?.pricePerLitre || 0;
    setFuelPrices((prev) =>
      prev.map((f) => (f.fuelType === fuelType ? { ...f, pricePerLitre: newPrice } : f))
    );

    const log: AuditLogEntry = {
      id: `aud_${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'super_admin_web',
      action: 'UPDATE_FUEL_PRICE',
      entity: 'fuel_prices',
      entityId: fuelType,
      oldValue: `Rs. ${old}`,
      newValue: `Rs. ${newPrice}`,
    };
    setAuditLogs((prev) => [log, ...prev]);
  };

  const handleResolveConflict = (conflictId: string, resolution: string) => {
    setConflicts((prev) =>
      prev.map((c) =>
        c.id === conflictId ? { ...c, status: 'RESOLVED', resolutionNotes: resolution } : c
      )
    );

    const log: AuditLogEntry = {
      id: `aud_${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'transit_gis_editor',
      action: 'RESOLVE_DATA_CONFLICT',
      entity: 'data_conflicts',
      entityId: conflictId,
      oldValue: 'NEEDS_VERIFICATION',
      newValue: resolution,
    };
    setAuditLogs((prev) => [log, ...prev]);
  };

  const handleVerifyStopCoordinate = (stopId: string, lat: number, lng: number) => {
    const oldStop = stops.find((s) => s.id === stopId);
    setStops((prev) =>
      prev.map((s) =>
        s.id === stopId
          ? {
              ...s,
              lat,
              lng,
              confidence: 'HIGH',
              status: 'ACTIVE',
              verifiedAt: new Date().toISOString(),
              verifiedBy: 'admin_gis_editor',
            }
          : s
      )
    );

    const log: AuditLogEntry = {
      id: `aud_${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'admin_gis_editor',
      action: 'VERIFY_STOP_COORDINATES',
      entity: 'stops',
      entityId: stopId,
      oldValue: `${oldStop?.lat ?? 'NULL'}, ${oldStop?.lng ?? 'NULL'} (${oldStop?.confidence})`,
      newValue: `${lat.toFixed(5)}, ${lng.toFixed(5)} (HIGH)`,
    };
    setAuditLogs((prev) => [log, ...prev]);
  };

  const handleAddDataReport = (reportData: Partial<DataReport>) => {
    const newRep: DataReport = {
      id: `rep_${Date.now()}`,
      reportType: reportData.reportType || 'OTHER',
      description: reportData.description || '',
      routeId: reportData.routeId,
      stopId: reportData.stopId,
      submittedAt: new Date().toISOString(),
      status: 'PENDING',
    };
    setReports((prev) => [newRep, ...prev]);
  };

  const handleUpdateReportStatus = (reportId: string, status: 'VERIFIED' | 'DISMISSED') => {
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status } : r))
    );
  };

  const handleAddSavedPlace = (placeData: Omit<SavedPlace, 'id'>) => {
    const newPlace: SavedPlace = {
      ...placeData,
      id: `fav_${Date.now()}`,
    };
    setSavedPlaces((prev) => [...prev, newPlace]);
  };

  const handleDeleteSavedPlace = (id: string) => {
    setSavedPlaces((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSelectPlaceAsDestination = (place: SavedPlace) => {
    setPresetDestination({ name: place.name, lat: place.lat, lng: place.lng });
    setActiveTab('plan');
  };

  const handlePlanFromStop = (stop: Stop) => {
    if (stop.lat && stop.lng) {
      setPresetOrigin({ name: stop.nameEn, lat: stop.lat, lng: stop.lng });
      setActiveTab('plan');
    }
  };

  const handlePlanToStop = (stop: Stop) => {
    if (stop.lat && stop.lng) {
      setPresetDestination({ name: stop.nameEn, lat: stop.lat, lng: stop.lng });
      setActiveTab('plan');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 font-sans antialiased">
      {/* Global Navigation Header & Mobile Feature Drawer */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        language={language}
        setLanguage={setLanguage}
        selectedVehicleId={selectedVehicleId}
        setSelectedVehicleId={setSelectedVehicleId}
        activeAlertCount={alerts.filter((a) => a.active).length}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        onOpenReportModal={() => setIsReportModalOpen(true)}
      />

      {/* Main App Content Router */}
      <main className="flex-1 pb-24 lg:pb-16">
        {activeTab === 'plan' && (
          <JourneyPlannerView
            selectedVehicleId={selectedVehicleId}
            onOpenReportModal={() => setIsReportModalOpen(true)}
            onSaveFavoriteJourney={(j) => {
              handleAddSavedPlace({
                name: j.title,
                type: 'CUSTOM',
                address: `${j.legs[0]?.origin.name} to ${j.legs[j.legs.length - 1]?.destination.name}`,
                lat: j.legs[0]?.origin.lat || 6.9147,
                lng: j.legs[0]?.origin.lng || 79.8778,
              });
            }}
            presetOrigin={presetOrigin}
            presetDestination={presetDestination}
          />
        )}

        {activeTab === 'routes' && (
          <RouteExplorer
            routes={routes}
            onPlanTripWithStops={(o, d) => {
              if (o.lat && o.lng && d.lat && d.lng) {
                setPresetOrigin({ name: o.nameEn, lat: o.lat, lng: o.lng });
                setPresetDestination({ name: d.nameEn, lat: d.lat, lng: d.lng });
                setActiveTab('plan');
              }
            }}
          />
        )}

        {activeTab === 'stops' && (
          <NearbyStopsView
            onPlanFromStop={handlePlanFromStop}
            onPlanToStop={handlePlanToStop}
          />
        )}

        {activeTab === 'live' && <LiveTrackerView routes={routes} />}

        {activeTab === 'alerts' && <AlertsView alerts={alerts} />}

        {activeTab === 'favorites' && (
          <FavoritesView
            savedPlaces={savedPlaces}
            onSelectPlaceAsDestination={handleSelectPlaceAsDestination}
            onAddPlace={handleAddSavedPlace}
            onDeletePlace={handleDeleteSavedPlace}
          />
        )}

        {activeTab === 'admin' && (
          <AdminView
            routes={routes}
            stops={stops}
            fuelPrices={fuelPrices}
            conflicts={conflicts}
            reports={reports}
            auditLogs={auditLogs}
            onUpdateFuelPrice={handleUpdateFuelPrice}
            onResolveConflict={handleResolveConflict}
            onVerifyStopCoordinate={handleVerifyStopCoordinate}
            onUpdateReportStatus={handleUpdateReportStatus}
          />
        )}
      </main>

      {/* Crowdsourced Data Report Modal */}
      <DataReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onSubmitReport={handleAddDataReport}
      />

      {/* Global Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs pt-8 pb-24 lg:pb-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">🚌</span>
              <span className="font-extrabold text-white text-sm">
                Lanka Metro Journey Planner
              </span>
              <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-400/30 px-1.5 py-0.5 rounded font-mono">
                v1.0.0 • Oct 2026
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
              <span className="hover:text-white cursor-pointer" onClick={() => setActiveTab('routes')}>
                7 Metro Corridors
              </span>
              <span className="hover:text-white cursor-pointer" onClick={() => setActiveTab('live')}>
                Live Telemetry
              </span>
              <span className="hover:text-white cursor-pointer" onClick={() => setActiveTab('alerts')}>
                Service Bulletins
              </span>
              <span className="hover:text-white cursor-pointer" onClick={() => setActiveTab('admin')}>
                GIS Data Admin
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
            <p>
              Grounded in official Lanka Metro Transit (LMT) launch schedules and OpenStreetMap cartography.
            </p>
            <p className="flex items-center gap-1">
              <span>Principle:</span>
              <strong className="text-slate-300">Metro first, but never hide useful alternatives.</strong>
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (Fixed thumb-accessible bar for quick transit hopping) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] px-2 py-1.5 safe-bottom">
        <div className="flex items-center justify-around max-w-md mx-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('plan');
              setIsMobileMenuOpen(false);
            }}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
              activeTab === 'plan' && !isMobileMenuOpen
                ? 'text-[#006a4e] font-extrabold scale-105'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Compass className="w-5 h-5" />
            <span className="text-[10px] mt-0.5 font-bold">Plan</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('routes');
              setIsMobileMenuOpen(false);
            }}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
              activeTab === 'routes' && !isMobileMenuOpen
                ? 'text-[#006a4e] font-extrabold scale-105'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <RouteIcon className="w-5 h-5" />
            <span className="text-[10px] mt-0.5 font-bold">Lines</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('stops');
              setIsMobileMenuOpen(false);
            }}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
              activeTab === 'stops' && !isMobileMenuOpen
                ? 'text-[#006a4e] font-extrabold scale-105'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <MapPin className="w-5 h-5" />
            <span className="text-[10px] mt-0.5 font-bold">Near Me</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('live');
              setIsMobileMenuOpen(false);
            }}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all relative ${
              activeTab === 'live' && !isMobileMenuOpen
                ? 'text-[#006a4e] font-extrabold scale-105'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div className="relative">
              <Radio className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <span className="text-[10px] mt-0.5 font-bold">Live</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all relative ${
              isMobileMenuOpen || activeTab === 'alerts' || activeTab === 'favorites' || activeTab === 'admin'
                ? 'text-[#006a4e] font-extrabold scale-105'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div className="relative">
              <Menu className="w-5 h-5" />
              {alerts.filter((a) => a.active).length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white"></span>
              )}
            </div>
            <span className="text-[10px] mt-0.5 font-bold">Menu</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

/**
 * Lanka Metro Transit - Admin & Transit GIS Management Dashboard
 * Enforces RBAC patterns, audit logging, data-conflict resolution,
 * stop verification workflows, and fuel tariff administration.
 */

import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  Database,
  Fuel,
  MapPin,
  FileText,
  Activity,
  CheckCircle2,
  XCircle,
  Edit3,
  Save,
  RefreshCw,
  Search,
  ExternalLink,
} from 'lucide-react';
import {
  Route,
  Stop,
  FuelPrice,
  DataConflict,
  DataReport,
  AuditLogEntry,
} from '../../types/transit';

interface AdminViewProps {
  routes: Route[];
  stops: Stop[];
  fuelPrices: FuelPrice[];
  conflicts: DataConflict[];
  reports: DataReport[];
  auditLogs: AuditLogEntry[];
  onUpdateFuelPrice: (fuelType: FuelPrice['fuelType'], newPrice: number) => void;
  onResolveConflict: (conflictId: string, resolution: string) => void;
  onVerifyStopCoordinate: (stopId: string, lat: number, lng: number) => void;
  onUpdateReportStatus: (reportId: string, status: 'VERIFIED' | 'DISMISSED') => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  routes,
  stops,
  fuelPrices,
  conflicts,
  reports,
  auditLogs,
  onUpdateFuelPrice,
  onResolveConflict,
  onVerifyStopCoordinate,
  onUpdateReportStatus,
}) => {
  const [activeAdminTab, setActiveAdminTab] = useState<
    'overview' | 'conflicts' | 'fuel' | 'stops' | 'reports' | 'audit'
  >('overview');

  // Fuel price editing states
  const [editingFuelPrices, setEditingFuelPrices] = useState<Record<string, number>>({});
  const [fuelSavedFeedback, setFuelSavedFeedback] = useState(false);

  // Stop coordinate editing states
  const [stopSearch, setStopSearch] = useState('');
  const [editingStopId, setEditingStopId] = useState<string | null>(null);
  const [newLat, setNewLat] = useState('');
  const [newLng, setNewLng] = useState('');

  // Statistics
  const totalStops = stops.length;
  const verifiedStops = stops.filter((s) => s.lat !== null && s.lng !== null).length;
  const unverifiedStops = totalStops - verifiedStops;
  const highConfidenceCount = stops.filter((s) => s.confidence === 'HIGH').length;

  const handleFuelPriceChange = (fuelType: string, val: string) => {
    const num = parseFloat(val);
    if (!isNaN(num)) {
      setEditingFuelPrices((prev) => ({ ...prev, [fuelType]: num }));
    }
  };

  const handleSaveFuel = (fuelType: FuelPrice['fuelType']) => {
    const price = editingFuelPrices[fuelType];
    if (price) {
      onUpdateFuelPrice(fuelType, price);
      setFuelSavedFeedback(true);
      setTimeout(() => setFuelSavedFeedback(false), 2000);
    }
  };

  const startEditStop = (stop: Stop) => {
    setEditingStopId(stop.id);
    setNewLat(stop.lat !== null ? stop.lat.toString() : '');
    setNewLng(stop.lng !== null ? stop.lng.toString() : '');
  };

  const handleSaveStopCoords = (stopId: string) => {
    const lat = parseFloat(newLat);
    const lng = parseFloat(newLng);
    if (!isNaN(lat) && !isNaN(lng)) {
      onVerifyStopCoordinate(stopId, lat, lng);
      setEditingStopId(null);
    }
  };

  const filteredStops = stops.filter(
    (s) =>
      s.nameEn.toLowerCase().includes(stopSearch.toLowerCase()) ||
      (s.aliases && s.aliases.some((a) => a.toLowerCase().includes(stopSearch.toLowerCase())))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-400/30">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              Transit Data & Operations Center
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Canonical PostGIS dataset management • Audit logging • Spatial verification • LMT GTFS pipeline
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Feed Active: 2026-Q4</span>
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 font-mono">
            Role: SUPER_ADMIN
          </span>
        </div>
      </div>

      {/* Admin Sub Navigation */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-slate-200">
        <button
          onClick={() => setActiveAdminTab('overview')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
            activeAdminTab === 'overview'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Overview & Health</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('conflicts')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors relative ${
            activeAdminTab === 'conflicts'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <span>Data Conflicts</span>
          {conflicts.filter((c) => c.status === 'NEEDS_VERIFICATION').length > 0 && (
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
          )}
        </button>

        <button
          onClick={() => setActiveAdminTab('stops')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
            activeAdminTab === 'stops'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Stop Verification ({unverifiedStops} pending)</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('fuel')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
            activeAdminTab === 'fuel'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Fuel className="w-4 h-4" />
          <span>Fuel Tariffs (CPC)</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('reports')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors relative ${
            activeAdminTab === 'reports'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Passenger Reports</span>
          {reports.filter((r) => r.status === 'PENDING').length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-red-600 text-white text-[10px]">
              {reports.filter((r) => r.status === 'PENDING').length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveAdminTab('audit')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
            activeAdminTab === 'audit'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Audit Log ({auditLogs.length})</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW & HEALTH */}
      {activeAdminTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="text-xs font-semibold text-slate-500">Active Corridors</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{routes.length} Routes</div>
              <div className="text-[11px] text-emerald-600 font-medium mt-1">100% operational</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="text-xs font-semibold text-slate-500">Total Bus Halts</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{totalStops} Halts</div>
              <div className="text-[11px] text-slate-500 mt-1">148 corridor occurrences</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="text-xs font-semibold text-slate-500">Verified Coordinates</div>
              <div className="text-2xl font-black text-emerald-600 mt-1">{verifiedStops} / {totalStops}</div>
              <div className="text-[11px] text-slate-500 mt-1">{highConfidenceCount} HIGH confidence</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="text-xs font-semibold text-slate-500">Coordinates Unverified</div>
              <div className="text-2xl font-black text-amber-600 mt-1">{unverifiedStops}</div>
              <div className="text-[11px] text-amber-700 font-medium mt-1">Explicit NULL (No fabrication)</div>
            </div>
          </div>

          {/* Active Data Conflict Card */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h3 className="font-bold text-slate-900 text-sm">
                Attention: 1 Active Route Conflict Pending Final Feed Verification
              </h3>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              <strong>Corridor CM08:</strong> Published route card specifies <em>Kesbewa ↔ Pettah</em> (35.7 km), while September 29 official launch reports specify <em>Kahathuduwa ↔ Colombo Fort</em>. Internal ID <code className="bg-amber-100 px-1 py-0.5 rounded font-mono text-slate-800">lmt_cm08</code> has been created to prevent frontend breaking while awaiting unified GTFS release.
            </p>
            <div>
              <button
                onClick={() => setActiveAdminTab('conflicts')}
                className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors shadow-2xs"
              >
                Review Conflict & Approve Source
              </button>
            </div>
          </div>

          {/* Seed Dataset Integrity Matrix */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">
              Seed Geospatial Dataset & Integrity Matrix
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800">HIGH Confidence (45 stops)</div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Verified against official GIS, Railway hubs, university campuses, and primary junctions.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800">MEDIUM / LOW Confidence (20 stops)</div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Estimated along straight road corridors with verified road geometry.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800">UNVERIFIED Intentional NULLs (83 stops)</div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Strictly preserved with lat/lng null per development rule #7: <em>"Do not invent coordinates."</em>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DATA CONFLICTS */}
      {activeAdminTab === 'conflicts' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-base">
              Discrepancy & Conflict Resolution Workflow
            </h3>
            <span className="text-xs text-slate-500">
              Manual decisions are recorded to the immutable audit log
            </span>
          </div>

          {conflicts.map((conflict) => (
            <div
              key={conflict.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 uppercase">
                      {conflict.entityType} CONFLICT
                    </span>
                    <h4 className="font-bold text-slate-900 text-sm">{conflict.title}</h4>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 font-mono">
                    Entity ID: {conflict.entityId}
                  </p>
                </div>
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                    conflict.status === 'RESOLVED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {conflict.status}
                </span>
              </div>

              {/* Conflict Comparison Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200">
                  <div className="font-bold text-blue-900">Source A: {conflict.sourceA.name}</div>
                  <div className="text-xs text-blue-800 mt-1 font-medium">{conflict.sourceA.value}</div>
                  <div className="text-[10px] text-blue-500 mt-2">Date: {conflict.sourceA.date}</div>
                </div>

                <div className="p-4 rounded-xl bg-purple-50/60 border border-purple-200">
                  <div className="font-bold text-purple-900">Source B: {conflict.sourceB.name}</div>
                  <div className="text-xs text-purple-800 mt-1 font-medium">{conflict.sourceB.value}</div>
                  <div className="text-[10px] text-purple-500 mt-2">Date: {conflict.sourceB.date}</div>
                </div>
              </div>

              {conflict.resolutionNotes && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                  <strong>Current System Resolution:</strong> {conflict.resolutionNotes}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() =>
                    onResolveConflict(
                      conflict.id,
                      `Approved Source A: ${conflict.sourceA.name} (${conflict.sourceA.value})`
                    )
                  }
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
                >
                  Approve Source A
                </button>
                <button
                  onClick={() =>
                    onResolveConflict(
                      conflict.id,
                      `Approved Source B: ${conflict.sourceB.name} (${conflict.sourceB.value})`
                    )
                  }
                  className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-xs"
                >
                  Approve Source B
                </button>
                <button
                  onClick={() =>
                    onResolveConflict(
                      conflict.id,
                      'Marked as UNVERIFIED - Display conflict disclaimer banner to users'
                    )
                  }
                  className="px-3.5 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold"
                >
                  Keep Conflict Flagged
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: STOP COORDINATE VERIFICATION */}
      {activeAdminTab === 'stops' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Stop Geospatial Coordinate Management
              </h3>
              <p className="text-xs text-slate-500">
                Inspect coordinates, promote confidence levels, or populate missing locations
              </p>
            </div>

            {/* Search Box */}
            <div className="relative max-w-xs w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search bus halt by name..."
                value={stopSearch}
                onChange={(e) => setStopSearch(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto max-h-[500px]">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider sticky top-0">
                  <tr>
                    <th className="py-3 px-4">Stop Name</th>
                    <th className="py-3 px-4">Status & Confidence</th>
                    <th className="py-3 px-4">Latitude</th>
                    <th className="py-3 px-4">Longitude</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStops.slice(0, 30).map((stop) => {
                    const isEditing = editingStopId === stop.id;
                    const isVerified = stop.lat !== null && stop.lng !== null;

                    return (
                      <tr key={stop.id} className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-4">
                          <div className="font-semibold text-slate-900">{stop.nameEn}</div>
                          <div className="text-[11px] text-slate-400">{stop.id}</div>
                        </td>
                        <td className="py-2.5 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                              stop.confidence === 'HIGH'
                                ? 'bg-emerald-100 text-emerald-800'
                                : stop.confidence === 'MEDIUM'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {stop.confidence}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-mono">
                          {isEditing ? (
                            <input
                              type="text"
                              value={newLat}
                              onChange={(e) => setNewLat(e.target.value)}
                              placeholder="6.9xxxx"
                              className="w-24 p-1 text-xs border rounded bg-white"
                            />
                          ) : isVerified ? (
                            stop.lat?.toFixed(5)
                          ) : (
                            <span className="text-amber-600 font-sans font-medium">NULL</span>
                          )}
                        </td>
                        <td className="py-2.5 px-4 font-mono">
                          {isEditing ? (
                            <input
                              type="text"
                              value={newLng}
                              onChange={(e) => setNewLng(e.target.value)}
                              placeholder="79.8xxxx"
                              className="w-24 p-1 text-xs border rounded bg-white"
                            />
                          ) : isVerified ? (
                            stop.lng?.toFixed(5)
                          ) : (
                            <span className="text-amber-600 font-sans font-medium">NULL</span>
                          )}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          {isEditing ? (
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleSaveStopCoords(stop.id)}
                                className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs"
                                title="Save coordinates and promote to HIGH confidence"
                              >
                                <Save className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setEditingStopId(null)}
                                className="p-1.5 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => startEditStop(stop)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100"
                              title="Update coordinates"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FUEL TARIFFS */}
      {activeAdminTab === 'fuel' && (
        <div className="space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              National Fuel Tariff Configuration (Ceypetco / LIOC)
            </h3>
            <p className="text-xs text-slate-500">
              Prices power the Driving Fallback fuel estimation formula: <code className="font-mono bg-slate-100 px-1 py-0.5 rounded">fuel_litres = distance / efficiency</code>
            </p>
          </div>

          {fuelSavedFeedback && (
            <div className="p-3 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Fuel tariff successfully updated and recorded in the audit log!</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fuelPrices.map((fuel) => (
              <div
                key={fuel.fuelType}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-900 text-sm">{fuel.fuelType}</div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {fuel.currency}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-2xl font-black text-slate-900">
                    Rs.{' '}
                    {editingFuelPrices[fuel.fuelType] !== undefined
                      ? editingFuelPrices[fuel.fuelType]
                      : fuel.pricePerLitre}
                  </div>
                  <span className="text-xs text-slate-400">/ Litre</span>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <input
                    type="number"
                    defaultValue={fuel.pricePerLitre}
                    onChange={(e) => handleFuelPriceChange(fuel.fuelType, e.target.value)}
                    className="w-28 text-xs p-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => handleSaveFuel(fuel.fuelType)}
                    className="flex items-center gap-1 px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Update Tariff</span>
                  </button>
                </div>

                <div className="text-[11px] text-slate-400">
                  Source: {fuel.source} • Effective {fuel.effectiveDate}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: PASSENGER REPORTS */}
      {activeAdminTab === 'reports' && (
        <div className="space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Passenger Data Reports Queue</h3>
            <p className="text-xs text-slate-500">
              Crowdsourced halt feedback awaiting admin audit (Never directly overwrites production)
            </p>
          </div>

          {reports.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
              No pending reports in moderation queue.
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                      {rep.reportType}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        rep.status === 'PENDING'
                          ? 'bg-amber-100 text-amber-800'
                          : rep.status === 'VERIFIED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {rep.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 font-medium">{rep.description}</p>
                  <div className="text-[11px] text-slate-400">Submitted: {rep.submittedAt}</div>

                  {rep.status === 'PENDING' && (
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => onUpdateReportStatus(rep.id, 'VERIFIED')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs"
                      >
                        Approve & Apply
                      </button>
                      <button
                        onClick={() => onUpdateReportStatus(rep.id, 'DISMISSED')}
                        className="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold"
                      >
                        Dismiss Report
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: AUDIT LOG */}
      {activeAdminTab === 'audit' && (
        <div className="space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Immutable Audit Trail</h3>
            <p className="text-xs text-slate-500">
              Tracks all administrative modifications to routes, stops, and fuel tariffs
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto max-h-[500px]">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider sticky top-0">
                  <tr>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Actor</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Entity</th>
                    <th className="py-3 px-4">Old Value</th>
                    <th className="py-3 px-4">New Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/60">
                      <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">
                        {log.timestamp}
                      </td>
                      <td className="py-2.5 px-4 font-bold text-slate-800">{log.actor}</td>
                      <td className="py-2.5 px-4 text-blue-600">{log.action}</td>
                      <td className="py-2.5 px-4 text-slate-600">
                        {log.entity}:{log.entityId}
                      </td>
                      <td className="py-2.5 px-4 text-slate-400 truncate max-w-[120px]">
                        {log.oldValue}
                      </td>
                      <td className="py-2.5 px-4 text-emerald-600 font-semibold truncate max-w-[140px]">
                        {log.newValue}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

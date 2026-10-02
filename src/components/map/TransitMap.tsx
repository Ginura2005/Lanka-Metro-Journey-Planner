/**
 * Lanka Metro Transit Map Component
 * Built with Leaflet, customized for Colombo transit geography.
 * Supports interactive map-click picking for Origin & Drop-off,
 * draggable pins, GPS tracking, road-snapped corridor overlays,
 * and basemap switcher (Standard, Light, Dark Commuter, Satellite).
 */

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Journey, Route, Stop, LiveVehicle } from '../../types/transit';
import { SEED_ROUTES, SEED_STOPS, SEED_ROUTE_STOPS } from '../../data/seedTransitData';
import { CORRIDOR_GEOMETRIES } from '../../data/corridorGeometries';
import { getNearestLocationName, formatDuration } from '../../lib/routingEngine';
import {
  Navigation,
  MapPin,
  Compass,
  X,
  Crosshair,
  Maximize2,
  Minimize2,
  Layers,
  Check,
  Eye,
  Sun,
  Moon,
} from 'lucide-react';

export type BasemapTheme = 'osm' | 'positron' | 'dark' | 'satellite';

const BASEMAP_URLS: Record<BasemapTheme, { url: string; attribution: string }> = {
  osm: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors',
  },
  positron: {
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '© CARTO, © OpenStreetMap contributors',
  },
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '© CARTO, © OpenStreetMap contributors',
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '© Esri, Maxar, Earthstar Geographics',
  },
};

interface TransitMapProps {
  journey?: Journey | null;
  activeRouteId?: string | null;
  selectedStopId?: string | null;
  showAllRoutes?: boolean;
  showLiveVehicles?: boolean;
  liveVehicles?: LiveVehicle[];
  pickingMode?: 'origin' | 'destination' | null;
  originCoords?: { lat: number; lng: number; name: string } | null;
  destCoords?: { lat: number; lng: number; name: string } | null;
  onMapPointPicked?: (type: 'origin' | 'destination', lat: number, lng: number, name: string) => void;
  onCancelPickingMode?: () => void;
  onGpsRequest?: () => void;
  isLocatingGps?: boolean;
  onSelectStop?: (stop: Stop) => void;
  onSelectRoute?: (routeId: string) => void;
  className?: string;
}

export const TransitMap: React.FC<TransitMapProps> = ({
  journey,
  activeRouteId,
  selectedStopId,
  showAllRoutes = false,
  showLiveVehicles = false,
  liveVehicles = [],
  pickingMode = null,
  originCoords,
  destCoords,
  onMapPointPicked,
  onCancelPickingMode,
  onGpsRequest,
  isLocatingGps = false,
  onSelectStop,
  onSelectRoute,
  className = 'h-full w-full',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [networkOverlayActive, setNetworkOverlayActive] = useState(showAllRoutes);
  const [currentBasemap, setCurrentBasemap] = useState<BasemapTheme>('positron');
  const [showLayerMenu, setShowLayerMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const pickModeRef = useRef<'origin' | 'destination' | null>(pickingMode);
  pickModeRef.current = pickingMode;

  const onMapPointPickedRef = useRef(onMapPointPicked);
  onMapPointPickedRef.current = onMapPointPicked;

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Center on Greater Colombo urban hub
    const map = L.map(mapContainerRef.current, {
      center: [6.9147, 79.875],
      zoom: 12,
      zoomControl: false,
      attributionControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const initialBasemap = BASEMAP_URLS['positron'];
    const tileLayer = L.tileLayer(initialBasemap.url, {
      maxZoom: 19,
      attribution: initialBasemap.attribution,
    }).addTo(map);
    tileLayerRef.current = tileLayer;

    L.control
      .attribution({
        position: 'bottomright',
        prefix: '<span class="text-[10px] text-slate-400">Lanka Metro Transit GIS</span>',
      })
      .addTo(map);

    // Interactive map click for location picking
    map.on('click', (e: L.LeafletMouseEvent) => {
      const mode = pickModeRef.current;
      if (mode && onMapPointPickedRef.current) {
        const { lat, lng } = e.latlng;
        const name = getNearestLocationName(lat, lng);
        onMapPointPickedRef.current(mode, lat, lng, name);
      }
    });

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = layerGroup;

    const t1 = setTimeout(() => map.invalidateSize(), 150);
    const t2 = setTimeout(() => map.invalidateSize(), 500);

    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', handleResize);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Basemap Layer
  const handleChangeBasemap = (theme: BasemapTheme) => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const info = BASEMAP_URLS[theme];
    const newLayer = L.tileLayer(info.url, {
      maxZoom: 19,
      attribution: info.attribution,
    }).addTo(map);

    tileLayerRef.current = newLayer;
    setCurrentBasemap(theme);
    setShowLayerMenu(false);
  };

  // Cursor style during picking mode
  useEffect(() => {
    const container = mapContainerRef.current;
    if (container) {
      container.style.cursor = pickingMode ? 'crosshair' : '';
    }
  }, [pickingMode]);

  // Main Render Layer Effect
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    const bounds = L.latLngBounds([]);

    // 1. RENDER COMPLETE ACTIVE JOURNEY ROUTE
    if (journey) {
      journey.legs.forEach((leg) => {
        // WALKING LEG
        if (leg.type === 'WALK' && leg.pathCoordinates && leg.pathCoordinates.length > 0) {
          const walkPoly = L.polyline(leg.pathCoordinates, {
            color: '#0284c7',
            weight: 4,
            dashArray: '5, 8',
            opacity: 0.95,
            lineCap: 'round',
          }).addTo(layerGroup);

          walkPoly.bindTooltip(
            `<div class="font-sans text-[11px] font-semibold text-slate-800">🚶 ${leg.instructions} (${leg.durationMin}m)</div>`,
            { sticky: true }
          );

          leg.pathCoordinates.forEach((c) => bounds.extend(c));
        }

        // METRO TRANSIT LEG
        if (leg.type === 'METRO' && leg.pathCoordinates && leg.pathCoordinates.length > 0) {
          const routeColor = leg.routeColor || '#059669';

          // Outer high-contrast casing (white)
          L.polyline(leg.pathCoordinates, {
            color: '#FFFFFF',
            weight: 9,
            opacity: 0.95,
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(layerGroup);

          // Inner vibrant route polyline
          const transitPoly = L.polyline(leg.pathCoordinates, {
            color: routeColor,
            weight: 5.5,
            opacity: 1,
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(layerGroup);

          transitPoly.bindTooltip(
            `<div class="font-sans p-1">
              <div class="font-black text-xs text-slate-900 flex items-center gap-1.5">
                <span class="px-1.5 py-0.5 rounded text-[10px] text-white font-extrabold" style="background:${routeColor}">
                  ${leg.routePublicCode}
                </span>
                <span>Metro Express</span>
              </div>
              <div class="text-[11px] text-slate-600 mt-1">${leg.instructions}</div>
              <div class="text-[10px] text-emerald-700 font-bold mt-0.5">⏱ ${leg.durationMin} min ride • ${leg.distanceKm} km</div>
            </div>`,
            { sticky: true }
          );

          leg.pathCoordinates.forEach((c) => bounds.extend(c));

          // Boarding Station Badge
          if (leg.origin.lat && leg.origin.lng) {
            const boardIcon = L.divIcon({
              className: 'custom-board-icon',
              html: `
                <div style="background-color:${routeColor}; width:30px; height:30px; border-radius:50%; border:3px solid white; box-shadow:0 3px 10px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; color:white; font-size:13px; font-weight:bold;">
                  🚏
                </div>
              `,
              iconSize: [30, 30],
              iconAnchor: [15, 15],
            });

            const boardMarker = L.marker([leg.origin.lat, leg.origin.lng], { icon: boardIcon }).addTo(layerGroup);
            boardMarker.bindPopup(`
              <div class="p-1 font-sans">
                <div class="text-[10px] font-black uppercase tracking-wider text-emerald-700">Board Here</div>
                <div class="font-bold text-xs text-slate-900 mt-0.5">${leg.origin.name}</div>
                <div class="text-[11px] text-slate-600 mt-1">Board <span class="font-extrabold text-slate-900">${leg.routePublicCode}</span> towards ${leg.destination.name}</div>
                <div class="text-[10px] text-slate-500 mt-0.5 font-mono">Departs ~${leg.departureTime}</div>
              </div>
            `);
          }

          // Alighting Station Badge
          if (leg.destination.lat && leg.destination.lng) {
            const alightIcon = L.divIcon({
              className: 'custom-alight-icon',
              html: `
                <div style="background-color:#0f172a; width:28px; height:28px; border-radius:50%; border:3px solid white; box-shadow:0 3px 8px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; color:white; font-size:12px;">
                  🏁
                </div>
              `,
              iconSize: [28, 28],
              iconAnchor: [14, 14],
            });

            const alightMarker = L.marker([leg.destination.lat, leg.destination.lng], { icon: alightIcon }).addTo(layerGroup);
            alightMarker.bindPopup(`
              <div class="p-1 font-sans">
                <div class="text-[10px] font-black uppercase tracking-wider text-slate-600">Alight Station</div>
                <div class="font-bold text-xs text-slate-900 mt-0.5">${leg.destination.name}</div>
                <div class="text-[11px] text-slate-600 mt-1">Exit Metro · ETA ~${leg.arrivalTime}</div>
              </div>
            `);
          }

          // Intermediate Stops
          if (leg.intermediateStops && leg.intermediateStops.length > 0) {
            leg.intermediateStops.forEach((st, idx) => {
              if (st.lat && st.lng) {
                const stopMarker = L.circleMarker([st.lat, st.lng], {
                  radius: 4.5,
                  fillColor: '#FFFFFF',
                  color: routeColor,
                  weight: 2.5,
                  fillOpacity: 1,
                }).addTo(layerGroup);

                stopMarker.bindTooltip(`${idx + 1}. ${st.name}`, { sticky: true });
                bounds.extend([st.lat, st.lng]);
              }
            });
          }
        }

        // DRIVING LEG
        if (leg.type === 'DRIVE' && leg.pathCoordinates && leg.pathCoordinates.length > 0) {
          L.polyline(leg.pathCoordinates, {
            color: '#FFFFFF',
            weight: 9,
            opacity: 0.95,
          }).addTo(layerGroup);

          const drivePoly = L.polyline(leg.pathCoordinates, {
            color: '#D97706', // Amber gold
            weight: 5.5,
            opacity: 0.95,
          }).addTo(layerGroup);

          drivePoly.bindTooltip(`🚗 Arterial Driving Route (${leg.distanceKm} km • ${leg.durationMin}m)`, { sticky: true });
          leg.pathCoordinates.forEach((c) => bounds.extend(c));
        }
      });
    }

    // 2. RENDER DRAGGABLE ORIGIN PIN (A) & DESTINATION PIN (B)
    const effectiveOrigin = originCoords || (journey?.legs[0]?.origin ? {
      lat: journey.legs[0].origin.lat || 6.9015,
      lng: journey.legs[0].origin.lng || 79.8608,
      name: journey.legs[0].origin.name,
    } : null);

    const effectiveDest = destCoords || (journey?.legs[journey.legs.length - 1]?.destination ? {
      lat: journey.legs[journey.legs.length - 1].destination.lat || 6.9334,
      lng: journey.legs[journey.legs.length - 1].destination.lng || 79.8438,
      name: journey.legs[journey.legs.length - 1].destination.name,
    } : null);

    // Draggable Pick-up Pin (A)
    if (effectiveOrigin?.lat && effectiveOrigin.lng) {
      const startIcon = L.divIcon({
        className: 'custom-pin-start',
        html: `
          <div style="position:relative; display:flex; align-items:center; justify-content:center;">
            <div style="background-color:#059669; width:34px; height:34px; border-radius:50%; border:3px solid white; box-shadow:0 4px 14px rgba(5,150,105,0.45); display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:900; cursor:grab; position:relative; z-index:2;">
              A
              <div style="position:absolute; bottom:-7px; left:12px; width:0; height:0; border-left:5px solid transparent; border-right:5px solid transparent; border-top:7px solid #059669;"></div>
            </div>
          </div>
        `,
        iconSize: [34, 40],
        iconAnchor: [17, 38],
      });

      const startMarker = L.marker([effectiveOrigin.lat, effectiveOrigin.lng], {
        icon: startIcon,
        draggable: true,
        title: 'Pick-up point (A) - Drag to reposition',
      }).addTo(layerGroup);

      startMarker.bindPopup(`
        <div class="p-1 font-sans">
          <div class="text-[10px] font-black uppercase tracking-wider text-emerald-700">Pick-up Location (A)</div>
          <div class="font-bold text-xs text-slate-900 mt-0.5">${effectiveOrigin.name}</div>
          <div class="text-[10px] text-slate-500 mt-1 font-mono">${effectiveOrigin.lat.toFixed(4)}, ${effectiveOrigin.lng.toFixed(4)}</div>
          <div class="text-[10px] text-emerald-700 font-semibold mt-1">💡 Drag pin to reposition anywhere</div>
        </div>
      `);

      startMarker.on('dragend', (e) => {
        const { lat, lng } = e.target.getLatLng();
        const name = getNearestLocationName(lat, lng);
        if (onMapPointPickedRef.current) {
          onMapPointPickedRef.current('origin', lat, lng, name);
        }
      });

      bounds.extend([effectiveOrigin.lat, effectiveOrigin.lng]);
    }

    // Draggable Drop-off Pin (B)
    if (effectiveDest?.lat && effectiveDest.lng) {
      const endIcon = L.divIcon({
        className: 'custom-pin-end',
        html: `
          <div style="position:relative; display:flex; align-items:center; justify-content:center;">
            <div style="background-color:#E11D48; width:34px; height:34px; border-radius:50%; border:3px solid white; box-shadow:0 4px 14px rgba(225,29,72,0.45); display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:900; cursor:grab; position:relative; z-index:2;">
              B
              <div style="position:absolute; bottom:-7px; left:12px; width:0; height:0; border-left:5px solid transparent; border-right:5px solid transparent; border-top:7px solid #E11D48;"></div>
            </div>
          </div>
        `,
        iconSize: [34, 40],
        iconAnchor: [17, 38],
      });

      const endMarker = L.marker([effectiveDest.lat, effectiveDest.lng], {
        icon: endIcon,
        draggable: true,
        title: 'Drop-off point (B) - Drag to reposition',
      }).addTo(layerGroup);

      endMarker.bindPopup(`
        <div class="p-1 font-sans">
          <div class="text-[10px] font-black uppercase tracking-wider text-rose-700">Drop-off Location (B)</div>
          <div class="font-bold text-xs text-slate-900 mt-0.5">${effectiveDest.name}</div>
          <div class="text-[10px] text-slate-500 mt-1 font-mono">${effectiveDest.lat.toFixed(4)}, ${effectiveDest.lng.toFixed(4)}</div>
          <div class="text-[10px] text-rose-700 font-semibold mt-1">💡 Drag pin to reposition anywhere</div>
        </div>
      `);

      endMarker.on('dragend', (e) => {
        const { lat, lng } = e.target.getLatLng();
        const name = getNearestLocationName(lat, lng);
        if (onMapPointPickedRef.current) {
          onMapPointPickedRef.current('destination', lat, lng, name);
        }
      });

      bounds.extend([effectiveDest.lat, effectiveDest.lng]);
    }

    // 3. RENDER ALL CORRIDORS VIA ROAD-SNAPPED GEOMETRIES
    const showCorridors = activeRouteId || networkOverlayActive;
    if (showCorridors) {
      const routesToDraw = activeRouteId
        ? SEED_ROUTES.filter((r) => r.id === activeRouteId)
        : SEED_ROUTES;

      routesToDraw.forEach((route) => {
        const geom = CORRIDOR_GEOMETRIES[route.id];
        const waypoints = geom ? geom.roadWaypoints : [];

        if (waypoints.length > 1) {
          // Outer white casing
          L.polyline(waypoints, {
            color: '#FFFFFF',
            weight: activeRouteId === route.id ? 8 : 5,
            opacity: 0.9,
          }).addTo(layerGroup);

          // Corridor road polyline
          const poly = L.polyline(waypoints, {
            color: route.color,
            weight: activeRouteId === route.id ? 5.5 : 3.5,
            opacity: activeRouteId && activeRouteId !== route.id ? 0.35 : 0.85,
          }).addTo(layerGroup);

          poly.bindTooltip(`Metro ${route.publicCode}: ${route.nameEn}`, {
            sticky: true,
            className: 'text-xs font-bold',
          });

          poly.on('click', () => {
            if (onSelectRoute) onSelectRoute(route.id);
          });

          waypoints.forEach((pt) => bounds.extend(pt));
        }

        // Render station dots for this corridor
        const rStops = SEED_ROUTE_STOPS.filter(
          (rs) => rs.routeId === route.id && rs.directionId === 0
        );

        rStops.forEach((rs) => {
          const st = SEED_STOPS.find((s) => s.id === rs.stopId);
          if (st && st.lat !== null && st.lng !== null) {
            const isSelected = selectedStopId === st.id;
            const stopMarker = L.circleMarker([st.lat, st.lng], {
              radius: isSelected ? 8 : 4.5,
              fillColor: isSelected ? '#F59E0B' : '#FFFFFF',
              color: route.color,
              weight: isSelected ? 3 : 2,
              fillOpacity: 1,
            }).addTo(layerGroup);

            stopMarker.bindPopup(`
              <div class="p-1 min-w-[180px] font-sans">
                <div class="font-extrabold text-slate-900 text-xs">${st.nameEn}</div>
                <div class="text-[10px] text-slate-500">${st.nameSi || ''}</div>
                <div class="mt-1 flex items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded text-[10px] font-black text-white" style="background-color: ${route.color}">
                    ${route.publicCode}
                  </span>
                  <span class="text-[10px] text-slate-500 font-semibold">${st.locationType}</span>
                </div>
                <div class="mt-2 flex items-center gap-1.5 pt-1.5 border-t border-slate-100">
                  <button id="quick-origin-${st.id}" class="px-2 py-0.5 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-bold">
                    Pick-up (A)
                  </button>
                  <button id="quick-dest-${st.id}" class="px-2 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 text-[10px] font-bold">
                    Drop-off (B)
                  </button>
                </div>
              </div>
            `);

            stopMarker.on('popupopen', () => {
              const oBtn = document.getElementById(`quick-origin-${st.id}`);
              const dBtn = document.getElementById(`quick-dest-${st.id}`);
              if (oBtn && onMapPointPickedRef.current) {
                oBtn.onclick = () => onMapPointPickedRef.current!('origin', st.lat!, st.lng!, st.nameEn);
              }
              if (dBtn && onMapPointPickedRef.current) {
                dBtn.onclick = () => onMapPointPickedRef.current!('destination', st.lat!, st.lng!, st.nameEn);
              }
            });

            stopMarker.on('click', () => {
              if (onSelectStop) onSelectStop(st);
            });
          }
        });
      });
    }

    // 4. RENDER LIVE VEHICLES FLEET
    if (showLiveVehicles && liveVehicles.length > 0) {
      liveVehicles.forEach((veh) => {
        if (!veh.currentLat || !veh.currentLng) return;

        const busIcon = L.divIcon({
          className: 'custom-bus-marker',
          html: `
            <div style="background-color:${veh.routeColor}; width:30px; height:30px; border-radius:50%; border:2.5px solid white; box-shadow:0 3px 8px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; color:white; font-size:13px; position:relative;">
              🚌
              <div style="position:absolute; bottom:-2px; right:-2px; background:#10B981; width:8px; height:8px; border-radius:50%; border:1.5px solid white;"></div>
            </div>
          `,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });

        const vMarker = L.marker([veh.currentLat, veh.currentLng], { icon: busIcon }).addTo(layerGroup);
        vMarker.bindPopup(`
          <div class="p-1 min-w-[170px] font-sans">
            <div class="flex items-center gap-1.5 font-extrabold text-slate-800 text-xs">
              <span class="px-1.5 py-0.5 rounded text-[10px] text-white" style="background-color:${veh.routeColor}">
                ${veh.routeCode}
              </span>
              <span>${veh.vehicleNumber}</span>
            </div>
            <div class="text-[11px] text-slate-600 mt-1">${veh.headsign}</div>
            <div class="text-[11px] text-slate-500 mt-0.5">Next Halt: <strong class="text-slate-800">${veh.nextStopName}</strong></div>
            <div class="text-[11px] text-slate-500">Speed: ${veh.speedKmh} km/h • ${veh.delayMinutes <= 0 ? '<span class="text-emerald-600 font-bold">On time</span>' : `<span class="text-amber-600 font-bold">+${veh.delayMinutes}m delay</span>`}</div>
          </div>
        `);
      });
    }

    // AUTO-FIT BOUNDS IF NOT PICKING
    if (bounds.isValid() && !pickingMode) {
      map.fitBounds(bounds, {
        padding: [45, 45],
        maxZoom: 15,
        animate: true,
      });
    }
  }, [
    journey,
    activeRouteId,
    selectedStopId,
    networkOverlayActive,
    showLiveVehicles,
    liveVehicles,
    originCoords?.lat,
    originCoords?.lng,
    destCoords?.lat,
    destCoords?.lng,
    pickingMode,
  ]);

  const handleResetToRoute = () => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (journey && journey.legs.length > 0) {
      const b = L.latLngBounds([]);
      journey.legs.forEach((l) => {
        if (l.pathCoordinates) l.pathCoordinates.forEach((c) => b.extend(c));
      });
      if (b.isValid()) {
        map.fitBounds(b, { padding: [45, 45], maxZoom: 15, animate: true });
        return;
      }
    }

    map.setView([6.9147, 79.875], 12);
  };

  return (
    <div className={`relative ${className} ${isFullscreen ? 'fixed inset-0 z-[2000] bg-white' : ''}`}>
      {/* Interactive Map Canvas */}
      <div ref={mapContainerRef} className="h-full w-full" />

      {/* Floating Picking Banner */}
      {pickingMode && (
        <div className="absolute top-3 left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 sm:max-w-md z-[1000] animate-in fade-in slide-in-from-top-3 duration-200">
          <div className="bg-slate-900/95 text-white backdrop-blur-md px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <span className={`w-3.5 h-3.5 rounded-full animate-ping ${pickingMode === 'origin' ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
              <div>
                <div className="font-extrabold text-sm">
                  {pickingMode === 'origin' ? 'Select Pick-up Point (A)' : 'Select Drop-off Point (B)'}
                </div>
                <div className="text-[11px] text-slate-300">Click anywhere on the map to place location pin</div>
              </div>
            </div>
            {onCancelPickingMode && (
              <button
                onClick={onCancelPickingMode}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Done</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Floating Route Summary Overlay */}
      {journey && (
        <div className="absolute top-3 left-3 z-[990] max-w-[calc(100%-4rem)] sm:max-w-sm pointer-events-auto">
          <div className="bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl shadow-lg border border-slate-200/90 text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="px-2 py-0.5 rounded font-black text-[11px] text-white shadow-2xs"
                  style={{
                    backgroundColor:
                      journey.mode === 'DRIVING'
                        ? '#D97706'
                        : journey.legs.find((l) => l.type === 'METRO')?.routeColor || '#006a4e',
                  }}
                >
                  {journey.mode === 'DRIVING' ? 'CAR' : journey.legs.find((l) => l.type === 'METRO')?.routePublicCode || 'METRO'}
                </span>
                <span className="font-black text-slate-900 text-sm">
                  {formatDuration(journey.totalDurationMin)}
                </span>
                <span className="text-slate-400 text-[11px]">
                  ({journey.departureTime} → {journey.arrivalTime})
                </span>
              </div>
              <span className="font-black text-slate-900 text-xs">
                {journey.mode === 'DRIVING' ? `Rs. ${journey.fuelCost?.amount}` : `Rs. ${journey.fare.amount || 180}`}
              </span>
            </div>

            {/* Micro Route Flow */}
            <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-medium overflow-x-auto no-scrollbar">
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                <span>Pin A</span>
              </span>
              <span className="text-slate-300">➔</span>
              {journey.mode !== 'DRIVING' && (
                <>
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0 text-[10px]">
                    Walk {journey.walkingDurationMin}m
                  </span>
                  <span className="text-slate-300">➔</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold shrink-0 text-[10px]">
                    🚌 {journey.legs.find((l) => l.type === 'METRO')?.routePublicCode || 'Metro'} ({journey.transitDurationMin}m)
                  </span>
                  <span className="text-slate-300">➔</span>
                </>
              )}
              <span className="inline-flex items-center gap-1 text-rose-700 font-bold shrink-0">
                <span className="w-2 h-2 rounded-full bg-rose-600"></span>
                <span>Pin B</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Bar (Right side) */}
      <div className="absolute top-3 right-3 z-[990] flex flex-col gap-2">
        {/* GPS Current Location Button */}
        {onGpsRequest && (
          <button
            onClick={onGpsRequest}
            disabled={isLocatingGps}
            className={`p-2.5 rounded-xl shadow-md backdrop-blur-xs border transition-all active:scale-95 flex items-center justify-center ${
              isLocatingGps
                ? 'bg-blue-600 text-white border-blue-500 animate-pulse'
                : 'bg-white/95 hover:bg-white text-slate-700 hover:text-blue-600 border-slate-200'
            }`}
            title="Locate me using GPS"
          >
            <Navigation className={`w-4 h-4 ${isLocatingGps ? 'animate-spin' : ''}`} />
          </button>
        )}

        {/* Pick Origin Pin on Map */}
        <button
          onClick={() =>
            onMapPointPickedRef.current &&
            onMapPointPickedRef.current('origin', 6.9015, 79.8608, 'Select Pick-up (A)')
          }
          className={`p-2.5 rounded-xl shadow-md backdrop-blur-xs border transition-all active:scale-95 flex items-center justify-center ${
            pickingMode === 'origin'
              ? 'bg-emerald-600 text-white border-emerald-500 ring-2 ring-emerald-400/40'
              : 'bg-white/95 hover:bg-white text-emerald-700 border-slate-200'
          }`}
          title="Pick Pick-up point (A) on map"
        >
          <MapPin className="w-4 h-4" />
        </button>

        {/* Pick Destination Pin on Map */}
        <button
          onClick={() =>
            onMapPointPickedRef.current &&
            onMapPointPickedRef.current('destination', 6.9334, 79.8438, 'Select Drop-off (B)')
          }
          className={`p-2.5 rounded-xl shadow-md backdrop-blur-xs border transition-all active:scale-95 flex items-center justify-center ${
            pickingMode === 'destination'
              ? 'bg-rose-600 text-white border-rose-500 ring-2 ring-rose-400/40'
              : 'bg-white/95 hover:bg-white text-rose-700 border-slate-200'
          }`}
          title="Pick Drop-off point (B) on map"
        >
          <Compass className="w-4 h-4" />
        </button>

        {/* Reset / Fit Route Viewport */}
        <button
          onClick={handleResetToRoute}
          className="p-2.5 rounded-xl bg-white/95 hover:bg-white text-slate-700 hover:text-slate-900 shadow-md backdrop-blur-xs border border-slate-200 transition-all active:scale-95 flex items-center justify-center"
          title="Fit full route in viewport"
        >
          <Crosshair className="w-4 h-4" />
        </button>

        {/* Toggle 7 Metro Corridors Network Overlay */}
        <button
          onClick={() => setNetworkOverlayActive(!networkOverlayActive)}
          className={`p-2.5 rounded-xl shadow-md backdrop-blur-xs border transition-all active:scale-95 flex items-center justify-center ${
            networkOverlayActive
              ? 'bg-slate-900 text-white border-slate-800'
              : 'bg-white/95 hover:bg-white text-slate-600 border-slate-200'
          }`}
          title="Toggle 7 Metro Corridors Network Overlay"
        >
          <Layers className="w-4 h-4" />
        </button>

        {/* Basemap Switcher Menu Button */}
        <div className="relative">
          <button
            onClick={() => setShowLayerMenu(!showLayerMenu)}
            className="p-2.5 rounded-xl bg-white/95 hover:bg-white text-slate-700 hover:text-slate-900 shadow-md backdrop-blur-xs border border-slate-200 transition-all active:scale-95 flex items-center justify-center"
            title="Switch Map Style"
          >
            {currentBasemap === 'dark' ? <Moon className="w-4 h-4 text-indigo-600" /> : <Sun className="w-4 h-4 text-amber-500" />}
          </button>

          {showLayerMenu && (
            <div className="absolute right-0 top-11 z-[1010] bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-200 p-2 w-44 space-y-1 text-xs animate-in fade-in slide-in-from-top-2">
              <div className="text-[10px] font-bold text-slate-400 px-2 py-1 uppercase tracking-wider">
                Map Basemap
              </div>
              <button
                onClick={() => handleChangeBasemap('positron')}
                className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between ${
                  currentBasemap === 'positron' ? 'bg-emerald-50 text-emerald-800 font-bold' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span>Clean Transit</span>
                {currentBasemap === 'positron' && <Check className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => handleChangeBasemap('osm')}
                className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between ${
                  currentBasemap === 'osm' ? 'bg-emerald-50 text-emerald-800 font-bold' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span>Standard Road</span>
                {currentBasemap === 'osm' && <Check className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => handleChangeBasemap('dark')}
                className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between ${
                  currentBasemap === 'dark' ? 'bg-emerald-50 text-emerald-800 font-bold' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span>Dark Commuter</span>
                {currentBasemap === 'dark' && <Check className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => handleChangeBasemap('satellite')}
                className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between ${
                  currentBasemap === 'satellite' ? 'bg-emerald-50 text-emerald-800 font-bold' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span>Satellite Aerial</span>
                {currentBasemap === 'satellite' && <Check className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}
        </div>

        {/* Fullscreen Map Toggle */}
        <button
          onClick={() => {
            setIsFullscreen(!isFullscreen);
            setTimeout(() => mapInstanceRef.current?.invalidateSize(), 200);
          }}
          className="p-2.5 rounded-xl bg-white/95 hover:bg-white text-slate-700 hover:text-slate-900 shadow-md backdrop-blur-xs border border-slate-200 transition-all active:scale-95 flex items-center justify-center"
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Map'}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Dragging hint at bottom-left */}
      <div className="absolute bottom-2 left-2 z-[990] bg-slate-900/85 text-white backdrop-blur-xs px-3 py-1.5 rounded-xl shadow-xs text-[11px] pointer-events-none hidden sm:flex items-center gap-1.5">
        <span>📍 Drag Pin A or Pin B anywhere on map to reposition route</span>
      </div>
    </div>
  );
};
